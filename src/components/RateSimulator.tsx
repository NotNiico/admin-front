import { useEffect, useMemo, useState } from "react";
import {
  Box,
  FormControl,
  LinearProgress,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import {
  quoteSpaceRate,
  type QuoteDto,
  type SpaceRateDto,
} from "../services/coworkingRatesEndpoints";
import { formatDuration } from "../utils/businessHours";
import { formatPesos, nextOpenSlot, simulatorDurations } from "../utils/coworkingRates";

const toServerTime = (d: Date) => d.toISOString().slice(0, 19);

export default function RateSimulator({ space }: { space: SpaceRateDto }) {
  const durations = simulatorDurations(space);
  const [minutes, setMinutes] = useState(durations[0] ?? space.minDurationMinutes);
  const [quote, setQuote] = useState<QuoteDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const slot = useMemo(
    () => nextOpenSlot(space.businessHours, minutes),
    [space.businessHours, minutes],
  );

  useEffect(() => {
    if (!slot) return;
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setFailed(false);
      try {
        const q = await quoteSpaceRate(space.spaceId, toServerTime(slot.start), toServerTime(slot.end));
        if (!ignore) setQuote(q);
      } catch {
        if (!ignore) {
          setQuote(null);
          setFailed(true);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [slot, space.spaceId]);

  const error = !slot
    ? "Ningún día abre lo suficiente para esa duración."
    : failed
      ? "No se pudo cotizar."
      : null;

  const fullDayLeft =
    quote?.dailyCapApplied &&
    quote.fullDayMinutes !== null &&
    quote.minutes < quote.fullDayMinutes;

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="sectionLabel" sx={{ display: "block", mb: 1.5 }}>
        Simulador
      </Typography>
      <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="body2" color="text.secondary">
            Si un cliente reserva
          </Typography>
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <Select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {durations.map((m) => (
                <MenuItem key={m} value={m}>
                  {formatDuration(m)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary">
            paga
          </Typography>
        </Box>

        {loading && <LinearProgress sx={{ mt: 2 }} />}

        {!loading && error && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {!loading && !error && quote && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h5" component="p">
              {formatPesos(quote.total)}
            </Typography>
            <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              {quote.dailyCapApplied
                ? `${formatDuration(quote.minutes)} a ${formatPesos(quote.hourlyPrice)}/hora serían ` +
                  `${formatPesos(quote.hourlySubtotal)}; aplica el precio por día.`
                : `${formatDuration(quote.minutes)} a ${formatPesos(quote.hourlyPrice)}/hora.`}
            </Typography>
            {fullDayLeft && (
              <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                Por el mismo precio se lleva el día completo ({formatDuration(quote.fullDayMinutes!)}).
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
