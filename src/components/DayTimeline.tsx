import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  ButtonBase,
  Paper,
  Skeleton,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import type { Theme } from "@mui/material/styles";
import type { DayReservation, SpaceRow } from "../services/dashboardEndpoints";


const HOUR_WIDTH = 56;
const LABEL_WIDTH = 148;
const BLOCK_HEIGHT = 34;
const LANE_GAP = 6;
const DEFAULT_START = 8;
const DEFAULT_END = 20;

interface Block {
  id: number;
  user: string;
  pending: boolean;
  approvalId: number | null;
  startH: number;
  endH: number;
  lane: number;
  timeLabel: string;
}

interface RowData {
  key: string;
  name: string;
  isResource: boolean;
  blocks: Block[];
  lanes: number;
  firstStart: number;
}

const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

function buildBoard(
  reservations: DayReservation[],
  spaces: SpaceRow[],
  reference: Date,
) {
  const midnight = new Date(reference);
  midnight.setHours(0, 0, 0, 0);
  const toHours = (iso: string) =>
    (new Date(iso).getTime() - midnight.getTime()) / 3600000;

  const groups = new Map<string, RowData>();

  for (const r of reservations) {
    if (r.status !== "Pending" && r.status !== "Confirmed") continue;

    const startH = Math.max(toHours(r.startTime), 0);
    const endH = Math.min(toHours(r.endTime), 24);
    if (endH <= startH) continue;

    const key = `${r.type}:${r.targetName}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        name: r.targetName,
        isResource: r.type === "Resource",
        blocks: [],
        lanes: 1,
        firstStart: startH,
      });
    }
    const row = groups.get(key)!;
    row.firstStart = Math.min(row.firstStart, startH);
    row.blocks.push({
      id: r.id,
      user: r.userFullName,
      pending: r.status === "Pending",
      approvalId: r.approvalId,
      startH,
      endH,
      lane: 0,
      timeLabel: `${fmtTime(r.startTime)} – ${fmtTime(r.endTime)}`,
    });
  }

  for (const space of spaces) {
    const key = `Space:${space.name}`;
    if (groups.has(key)) continue;
    groups.set(key, {
      key,
      name: space.name,
      isResource: false,
      blocks: [],
      lanes: 1,
      firstStart: Number.POSITIVE_INFINITY,
    });
  }

  const rows = [...groups.values()].sort((a, b) => a.firstStart - b.firstStart);

  for (const row of rows) {
    row.blocks.sort((a, b) => a.startH - b.startH);
    const laneEnds: number[] = [];
    for (const block of row.blocks) {
      let lane = laneEnds.findIndex((end) => end <= block.startH);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(0);
      }
      laneEnds[lane] = block.endH;
      block.lane = lane;
    }
    row.lanes = laneEnds.length;
  }

  let windowStart = DEFAULT_START;
  let windowEnd = DEFAULT_END;
  for (const row of rows) {
    for (const b of row.blocks) {
      windowStart = Math.min(windowStart, Math.floor(b.startH));
      windowEnd = Math.max(windowEnd, Math.ceil(b.endH));
    }
  }

  return { rows, windowStart, windowEnd };
}

function BoardSurface({ children }: { children: React.ReactNode }) {
  return <Paper sx={{ overflow: "hidden" }}>{children}</Paper>;
}

export default function DayTimeline({
  reservations,
  spaces,
  loading,
  isToday = true,
  dayNoun = "de hoy",
  todayScheduled = 0,
  nextReservationStart = null,
  onDecide,
}: {
  reservations: DayReservation[];
  spaces: SpaceRow[];
  loading: boolean;
  isToday?: boolean;
  dayNoun?: string;
  todayScheduled?: number;
  nextReservationStart?: string | null;
  onDecide?: (approvalId: number, user: string, timeLabel: string) => void;
}) {
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(tick);
  }, []);

  const reference = useMemo(
    () => (reservations.length > 0 ? new Date(reservations[0].startTime) : new Date()),
    [reservations],
  );

  const { rows, windowStart, windowEnd } = useMemo(
    () => buildBoard(reservations, spaces, reference),
    [reservations, spaces, reference],
  );

  if (loading) {
    return (
      <BoardSurface>
        <Box sx={{ p: 2 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Box key={i} sx={{ display: "flex", gap: 2, mb: 1.5 }}>
              <Skeleton variant="text" width={120} />
              <Skeleton variant="rounded" height={34} sx={{ flex: 1 }} />
            </Box>
          ))}
        </Box>
      </BoardSurface>
    );
  }

  const hasBlocks = rows.some((row) => row.blocks.length > 0);

  if (!hasBlocks) {
    let headline = `La agenda ${dayNoun} está vacía.`;
    let detail = "Cuando entren reservas las vas a ver acá, acomodadas sobre las horas del día.";

    if (nextReservationStart) {
      const next = new Date(nextReservationStart);
      const day = next.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
      headline = `No hay nada agendado ${dayNoun}.`;
      detail = `La próxima reserva es el ${day} a las ${fmtTime(nextReservationStart)}.`;
    } else if (isToday && todayScheduled > 0) {
      headline = "Las reservas de hoy ya pasaron.";
      detail = "No queda nada por delante en el día.";
    }

    return (
      <BoardSurface>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography>{headline}</Typography>
          <Typography variant="metaText" sx={{ display: "block", mt: 0.5 }}>
            {detail}
          </Typography>
        </Box>
      </BoardSurface>
    );
  }

  const hours = windowEnd - windowStart;
  const trackMinWidth = hours * HOUR_WIDTH;
  const pct = (h: number) => ((h - windowStart) / hours) * 100;

  const nowH = now.getHours() + now.getMinutes() / 60;
  const nowVisible = isToday && nowH >= windowStart && nowH <= windowEnd;
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const hourMarks = Array.from({ length: hours + 1 }, (_, i) => windowStart + i);

  const stickyLabelSx = {
    width: LABEL_WIDTH,
    flexShrink: 0,
    position: "sticky",
    left: 0,
    zIndex: 3,
    bgcolor: "background.paper",
    borderRight: "1px solid",
    borderColor: "divider",
    px: 2,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  } as const;

  const trackSx = {
    flex: 1,
    minWidth: trackMinWidth,
    position: "relative",
  } as const;

  const blockColor = (theme: Theme, pending: boolean) =>
    theme.palette[pending ? "warning" : "success"].main;

  return (
    <BoardSurface>
      <Box sx={{ overflowX: "auto" }}>
        <Box sx={{ minWidth: LABEL_WIDTH + trackMinWidth, position: "relative" }}>
          <Box sx={{ display: "flex" }}>
            <Box sx={{ ...stickyLabelSx, py: 1 }}>
              <Typography variant="metaText" sx={{ color: "text.disabled" }}>
                Hoy, hora por hora
              </Typography>
            </Box>
            <Box sx={{ ...trackSx, height: 32 }}>
              {hourMarks
                .filter((h) => h % 2 === 0)
                .map((h) => (
                  <Typography
                    key={h}
                    variant="metaText"
                    sx={{
                      position: "absolute",
                      left: `${pct(h)}%`,
                      top: 7,
                      transform: "translateX(-50%)",
                      color: "text.disabled",
                    }}
                  >
                    {String(h).padStart(2, "0")}
                  </Typography>
                ))}
            </Box>
          </Box>

          {rows.map((row) => (
            <Box
              key={row.key}
              sx={{ display: "flex", borderTop: "1px solid", borderColor: "divider" }}
            >
              <Box sx={{ ...stickyLabelSx, py: 1 }}>
                <Typography variant="body2" noWrap>
                  {row.name}
                </Typography>
                {row.isResource && (
                  <Typography variant="metaText" sx={{ color: "text.disabled" }}>
                    Recurso
                  </Typography>
                )}
              </Box>

              <Box
                sx={{
                  ...trackSx,
                  height: LANE_GAP + row.lanes * (BLOCK_HEIGHT + LANE_GAP),
                }}
              >
                {hourMarks.slice(1, -1).map((h) => (
                  <Box
                    key={h}
                    sx={{
                      position: "absolute",
                      left: `${pct(h)}%`,
                      top: 0,
                      bottom: 0,
                      borderLeft: "1px solid",
                      borderColor: "divider",
                      opacity: 0.5,
                    }}
                  />
                ))}

                {row.blocks.map((block) => {
                  const geometry = {
                    position: "absolute",
                    left: `${pct(block.startH)}%`,
                    width: `${Math.max(((block.endH - block.startH) / hours) * 100, 1.5)}%`,
                    top: LANE_GAP + block.lane * (BLOCK_HEIGHT + LANE_GAP),
                    height: BLOCK_HEIGHT,
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    overflow: "hidden",
                    zIndex: 1,
                  } as const;

                  const skin = (theme: Theme) => {
                    const tint = blockColor(theme, block.pending);
                    return {
                      bgcolor: alpha(tint, 0.14),
                      border: `1px ${block.pending ? "dashed" : "solid"} ${alpha(tint, 0.5)}`,
                      borderLeft: `3px solid ${tint}`,
                      color: tint,
                    };
                  };

                  const label = (
                    <Typography
                      variant="metaText"
                      noWrap
                      sx={{ px: 1, fontWeight: 600, color: "inherit" }}
                    >
                      {block.user}
                    </Typography>
                  );

                  const tooltip = `${block.user} - ${block.timeLabel}${
                    block.pending ? " (esperando tu decisión)" : ""
                  }`;

                  return block.pending ? (
                    <Tooltip key={block.id} title={`${tooltip}. Click para decidir.`}>
                      <ButtonBase
                        onClick={() =>
                          block.approvalId != null && onDecide
                            ? onDecide(block.approvalId, block.user, block.timeLabel)
                            : navigate("/aprobaciones")
                        }
                        sx={(theme) => ({
                          ...geometry,
                          ...skin(theme),
                          justifyContent: "flex-start",
                          "&:hover": {
                            bgcolor: alpha(blockColor(theme, true), 0.24),
                          },
                        })}
                      >
                        {label}
                      </ButtonBase>
                    </Tooltip>
                  ) : (
                    <Tooltip key={block.id} title={tooltip}>
                      <Box sx={(theme) => ({ ...geometry, ...skin(theme) })}>
                        {label}
                      </Box>
                    </Tooltip>
                  );
                })}
              </Box>
            </Box>
          ))}

          {nowVisible && (
            <Box
              sx={{
                position: "absolute",
                top: 32,
                bottom: 0,
                left: LABEL_WIDTH,
                right: 0,
                pointerEvents: "none",
                zIndex: 2,
              }}
            >
              <Box
                sx={(theme) => ({
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${pct(nowH)}%`,
                  width: "2px",
                  background: theme.palette.brand.gradient,
                })}
              >
                <Typography
                  variant="metaText"
                  sx={(theme) => ({
                    position: "absolute",
                    top: -26,
                    left: "1px",
                    transform: "translateX(-50%)",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    fontWeight: 700,
                    lineHeight: "16px",
                    px: 0.75,
                    py: "2px",
                    borderRadius: "10px",
                    whiteSpace: "nowrap",
                    "@keyframes nowGlow": {
                      "0%, 100%": { boxShadow: `0 0 0 0 ${alpha(theme.palette.primary.main, 0.4)}` },
                      "50%": { boxShadow: `0 0 0 5px ${alpha(theme.palette.primary.main, 0)}` },
                    },
                    animation: "nowGlow 3s ease-in-out infinite",
                    "@media (prefers-reduced-motion: reduce)": {
                      animation: "none",
                    },
                  })}
                >
                  {clock}
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </BoardSurface>
  );
}
