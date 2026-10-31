import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useSearchParams } from "react-router-dom";
import DateRangeFilter from "./DateRangeFilter";
import StatCard from "./StatCard";
import TableState from "./TableState";
import TableProgressBar from "./TableProgressBar";
import { MIN_PROGRESS_MS } from "../hooks/useFilteredTable";
import type { FeedbackSeverity } from "../hooks/useSnackbar";
import {
  getPlatformEarnings,
  payOutNow,
  type PlatformEarningsDto,
  type PlatformOrganizationEarningsDto,
} from "../services/adminEndpoints";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { DEFAULT_TIME_ZONE } from "../utils/timeZones";
import {
  currentMonthRange,
  decodePeriod,
  encodePeriod,
  formatAmount,
  formatPercent,
  periodQuery,
  sameRange,
  type DayRange,
} from "../utils/earnings";

const PERIOD_PARAM = "periodo";

const COLUMNS = [
  { label: "Organización" },
  { label: "Comisión", align: "right" as const },
  { label: "Cobros", align: "right" as const },
  { label: "Reembolsos", align: "right" as const },
  { label: "Comisión neta", align: "right" as const },
  { label: "Comisión acumulada", align: "right" as const },
  { label: "Disponible", align: "right" as const },
  { label: "Liquidación", align: "right" as const },
];

interface PlatformCommissionsProps {
  onFeedback: (message: string, severity: FeedbackSeverity) => void;
}

export default function PlatformCommissions({ onFeedback }: PlatformCommissionsProps) {
  const [params, setParams] = useSearchParams();
  const periodKey = params.get(PERIOD_PARAM) ?? "";
  const period = decodePeriod(periodKey, DEFAULT_TIME_ZONE);

  const [data, setData] = useState<PlatformEarningsDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const range = decodePeriod(periodKey, DEFAULT_TIME_ZONE);
        const result = await getPlatformEarnings(periodQuery(range, DEFAULT_TIME_ZONE));
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setData(result);
        setFailed(false);
      } catch {
        if (!ignore) {
          setFailed(true);
          onFeedback("Error al cargar las comisiones", "error");
        }
      } finally {
        if (!ignore) setFetching(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [periodKey, reloadKey, onFeedback]);

  const changePeriod = (range: DayRange) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (sameRange(range, currentMonthRange(DEFAULT_TIME_ZONE))) next.delete(PERIOD_PARAM);
        else next.set(PERIOD_PARAM, encodePeriod(range));
        return next;
      },
      { replace: true },
    );

  const confirmModal = useConfirmModal(onFeedback);

  const askPayOut = (org: PlatformOrganizationEarningsDto) =>
    confirmModal.open({
      title: "Liquidar ahora",
      description: `Se van a transferir ${formatAmount(org.available)} a la cuenta de ${org.organizationName}, con la comisión ya descontada. Lo que todavía se puede reembolsar queda para la próxima liquidación. Los administradores reciben un email con el detalle.`,
      confirmLabel: "Liquidar",
      confirmColor: "primary",
      onConfirm: async () => {
        await payOutNow(org.organizationId);
        reload();
      },
      successMessage: `Liquidación de ${formatAmount(org.available)} registrada`,
      errorMessage: "No se pudo liquidar",
    });

  const loading = data === null && !failed;
  const refreshing = fetching && data !== null;

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
          <DateRangeFilter value={period} onChange={changePeriod} timeZone={DEFAULT_TIME_ZONE} />
          <Button
            variant="outlined"
            onClick={reload}
            loading={refreshing}
            startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
          >
            Recargar
          </Button>
        </Stack>
      </Paper>

      {data && (
        <Grid container spacing={2} sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Comisiones netas del período"
              value={formatAmount(data.commission)}
              help="Comisiones cobradas en el período, descontadas las devueltas por reembolsos."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Cobros procesados"
              value={formatAmount(data.charged)}
              help="Total cobrado a los clientes en el período, antes de descontar reembolsos."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Reembolsos realizados"
              value={formatAmount(data.refunded)}
              help="Dinero devuelto a los clientes durante el período."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Comisiones netas acumuladas"
              value={formatAmount(data.commissionAllTime)}
              help="Total histórico de comisiones, descontadas las devueltas por reembolsos."
            />
          </Grid>
        </Grid>
      )}

      <TableContainer
        component={Paper}
        sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell key={col.label} align={col.align}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            <TableProgressBar columns={COLUMNS.length} active={refreshing} />
            <TableState
              loading={loading}
              isEmpty={(data?.organizations.length ?? 0) === 0}
              columns={COLUMNS.length}
              emptyMessage="Ninguna organización tiene coworking habilitado ni movimientos."
              skeletonRows={4}
            >
              {data?.organizations.map((org) => (
                <TableRow key={org.organizationId}>
                  <TableCell>
                    <Typography variant="body2">{org.organizationName}</Typography>
                    {!org.coworkingPublicEnabled && (
                      <Typography variant="metaText" color="text.secondary">
                        Coworking deshabilitado
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatPercent(org.effectiveCommissionPercent)}
                    {org.commissionPercent === null && (
                      <Typography variant="metaText" color="text.secondary" sx={{ display: "block" }}>
                        por defecto
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">{formatAmount(org.charged)}</TableCell>
                  <TableCell align="right">{formatAmount(org.refunded)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatAmount(org.commission)}
                  </TableCell>
                  <TableCell align="right">{formatAmount(org.commissionAllTime)}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatAmount(org.available)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {!org.hasPayoutAccount ? (
                      <Typography variant="metaText" color="text.secondary">
                        Sin cuenta cargada
                      </Typography>
                    ) : org.available > 0 ? (
                      <Button variant="outlined" size="small" onClick={() => askPayOut(org)}>
                        Liquidar ahora
                      </Button>
                    ) : (
                      <Typography variant="metaText" color="text.secondary">
                        Nada para liquidar
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableState>
          </TableBody>
        </Table>
      </TableContainer>

      {data && (
        <Typography variant="metaText" color="text.secondary">
          Porcentaje por defecto: {formatPercent(data.defaultCommissionPercent)}. Se cambia por organización desde
          "Editar"; cada pago conserva el porcentaje con el que se cobró. "Disponible" es lo que hoy se puede
          liquidar y no depende del período; las liquidaciones automáticas salen el primer día de cada mes.
        </Typography>
      )}
      {confirmModal.Modal}
    </Stack>
  );
}
