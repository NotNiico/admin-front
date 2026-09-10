import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  ButtonBase,
  Paper,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import ViewStreamRoundedIcon from "@mui/icons-material/ViewStreamRounded";
import ViewWeekRoundedIcon from "@mui/icons-material/ViewWeekRounded";
import type { Theme } from "@mui/material/styles";
import type { DayReservation } from "../services/dashboardEndpoints";
import { buildDayBoard, fmtTime, type DayBlock, type DayRow } from "../utils/dayBoard";

const HOUR_WIDTH = 56;
const LABEL_WIDTH = 148;
const BLOCK_HEIGHT = 34;
const LANE_GAP = 6;

const GUTTER_WIDTH = 52;
const COLUMN_MIN_WIDTH = 132;
const COLUMN_HEADER_HEIGHT = 44;
const TARGET_BOARD_HEIGHT = 420;
const MIN_HOUR_HEIGHT = 26;
const MIN_BLOCK_HEIGHT = 18;
const TWO_LINE_BLOCK_HEIGHT = 44;

type BoardLayout = "horizontal" | "vertical";

const EDGE_PAD = 8;

const edgeShift = (index: number, count: number, axis: "X" | "Y", pad = 0) => {
  if (index === 0) return `translate${axis}(${pad}px)`;
  if (index === count - 1) return `translate${axis}(calc(-100% - ${pad}px))`;
  return `translate${axis}(-50%)`;
};

type DecideHandler = (approvalId: number, user: string, timeLabel: string) => void;

const blockTint = (theme: Theme, pending: boolean) =>
  theme.palette[pending ? "warning" : "success"].main;

const blockSkin = (theme: Theme, pending: boolean) => {
  const tint = blockTint(theme, pending);
  return {
    bgcolor: alpha(tint, 0.14),
    border: `1px ${pending ? "dashed" : "solid"} ${alpha(tint, 0.5)}`,
    borderLeft: `3px solid ${tint}`,
    color: tint,
  };
};

function BoardBlock({
  block,
  geometry,
  stacked,
  onDecide,
}: {
  block: DayBlock;
  geometry: Record<string, unknown>;
  stacked: boolean;
  onDecide?: DecideHandler;
}) {
  const navigate = useNavigate();

  const base = {
    ...geometry,
    position: "absolute",
    borderRadius: "6px",
    display: "flex",
    flexDirection: stacked ? "column" : "row",
    alignItems: stacked ? "flex-start" : "center",
    justifyContent: "center",
    overflow: "hidden",
    zIndex: 1,
  } as const;

  const label = (
    <>
      <Typography variant="metaText" noWrap sx={{ px: 1, fontWeight: 600, color: "inherit" }}>
        {block.user}
      </Typography>
      {stacked && (
        <Typography variant="metaText" noWrap sx={{ px: 1, color: "inherit", opacity: 0.8 }}>
          {block.timeLabel}
        </Typography>
      )}
    </>
  );

  const tooltip = `${block.user} - ${block.timeLabel}${
    block.pending ? " (esperando tu decisión)" : ""
  }`;

  if (!block.pending) {
    return (
      <Tooltip title={tooltip}>
        <Box sx={(theme) => ({ ...base, ...blockSkin(theme, false) })}>{label}</Box>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={`${tooltip}. Click para decidir.`}>
      <ButtonBase
        onClick={() =>
          block.approvalId != null && onDecide
            ? onDecide(block.approvalId, block.user, block.timeLabel)
            : navigate("/aprobaciones")
        }
        sx={(theme) => ({
          ...base,
          ...blockSkin(theme, true),
          alignItems: stacked ? "flex-start" : "center",
          justifyContent: stacked ? "center" : "flex-start",
          "&:hover": { bgcolor: alpha(blockTint(theme, true), 0.24) },
        })}
      >
        {label}
      </ButtonBase>
    </Tooltip>
  );
}

function HorizontalBoard({
  rows,
  windowStart,
  windowEnd,
  nowH,
  showNow,
  clock,
  onDecide,
}: {
  rows: DayRow[];
  windowStart: number;
  windowEnd: number;
  nowH: number;
  showNow: boolean;
  clock: string;
  onDecide?: DecideHandler;
}) {
  const hours = windowEnd - windowStart;
  const trackMinWidth = hours * HOUR_WIDTH;
  const pct = (h: number) => ((h - windowStart) / hours) * 100;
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

  const trackSx = { flex: 1, minWidth: trackMinWidth, position: "relative" } as const;

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box sx={{ minWidth: LABEL_WIDTH + trackMinWidth, position: "relative" }}>
        <Box sx={{ display: "flex" }}>
          <Box sx={{ ...stickyLabelSx, py: 1 }}>
            <Typography variant="metaText" sx={{ color: "text.disabled" }}>
              Hora por hora
            </Typography>
          </Box>
          <Box sx={{ ...trackSx, height: 32 }}>
            {hourMarks.map((h, i) => (
              <Typography
                key={h}
                variant="metaText"
                sx={{
                  position: "absolute",
                  left: `${pct(h)}%`,
                  top: 7,
                  transform: edgeShift(i, hourMarks.length, "X", EDGE_PAD),
                  color: "text.disabled",
                }}
              >
                {String(h).padStart(2, "0")}
              </Typography>
            ))}
          </Box>
        </Box>

        {rows.map((row) => (
          <Box key={row.key} sx={{ display: "flex", borderTop: "1px solid", borderColor: "divider" }}>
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

            <Box sx={{ ...trackSx, height: LANE_GAP + row.lanes * (BLOCK_HEIGHT + LANE_GAP) }}>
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

              {row.blocks.map((block) => (
                <BoardBlock
                  key={block.id}
                  block={block}
                  stacked={false}
                  onDecide={onDecide}
                  geometry={{
                    left: `${pct(block.startH)}%`,
                    width: `${Math.max(((block.endH - block.startH) / hours) * 100, 1.5)}%`,
                    top: LANE_GAP + block.lane * (BLOCK_HEIGHT + LANE_GAP),
                    height: BLOCK_HEIGHT,
                  }}
                />
              ))}
            </Box>
          </Box>
        ))}

        {showNow && (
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
              <NowBadge clock={clock} placement="top" />
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function VerticalBoard({
  rows,
  windowStart,
  windowEnd,
  nowH,
  showNow,
  clock,
  onDecide,
}: {
  rows: DayRow[];
  windowStart: number;
  windowEnd: number;
  nowH: number;
  showNow: boolean;
  clock: string;
  onDecide?: DecideHandler;
}) {
  const hours = windowEnd - windowStart;
  const hourHeight = Math.max(MIN_HOUR_HEIGHT, TARGET_BOARD_HEIGHT / hours);
  const boardHeight = hours * hourHeight;
  const offset = (h: number) => (h - windowStart) * hourHeight;
  const hourMarks = Array.from({ length: hours + 1 }, (_, i) => windowStart + i);

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box sx={{ display: "flex", minWidth: GUTTER_WIDTH + rows.length * COLUMN_MIN_WIDTH }}>
        <Box
          sx={{
            width: GUTTER_WIDTH,
            flexShrink: 0,
            position: "sticky",
            left: 0,
            zIndex: 3,
            bgcolor: "background.paper",
            borderRight: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box sx={{ height: COLUMN_HEADER_HEIGHT, borderBottom: "1px solid", borderColor: "divider" }} />
          <Box sx={{ position: "relative", height: boardHeight }}>
            {hourMarks.map((h, i) => (
              <Typography
                key={h}
                variant="metaText"
                sx={{
                  position: "absolute",
                  top: offset(h),
                  right: 8,
                  transform: edgeShift(i, hourMarks.length, "Y"),
                  color: "text.disabled",
                }}
              >
                {String(h).padStart(2, "0")}
              </Typography>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: "flex", flex: 1, position: "relative" }}>
          {rows.map((row) => (
            <Box
              key={row.key}
              sx={{
                flex: 1,
                minWidth: COLUMN_MIN_WIDTH,
                borderRight: "1px solid",
                borderColor: "divider",
                "&:last-of-type": { borderRight: 0 },
              }}
            >
              <Box
                sx={{
                  height: COLUMN_HEADER_HEIGHT,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  px: 1.5,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography variant="body2" noWrap>
                  {row.name}
                </Typography>
                {row.isResource && (
                  <Typography variant="metaText" sx={{ color: "text.disabled" }}>
                    Recurso
                  </Typography>
                )}
              </Box>

              <Box sx={{ position: "relative", height: boardHeight }}>
                {hourMarks.slice(1, -1).map((h) => (
                  <Box
                    key={h}
                    sx={{
                      position: "absolute",
                      top: offset(h),
                      left: 0,
                      right: 0,
                      borderTop: "1px solid",
                      borderColor: "divider",
                      opacity: 0.5,
                    }}
                  />
                ))}

                {row.blocks.map((block) => {
                  const height = Math.max(
                    (block.endH - block.startH) * hourHeight,
                    MIN_BLOCK_HEIGHT,
                  );
                  return (
                    <BoardBlock
                      key={block.id}
                      block={block}
                      stacked={height >= TWO_LINE_BLOCK_HEIGHT}
                      onDecide={onDecide}
                      geometry={{
                        top: offset(block.startH),
                        height,
                        left: `calc(${(block.lane * 100) / row.lanes}% + 4px)`,
                        width: `calc(${100 / row.lanes}% - 8px)`,
                      }}
                    />
                  );
                })}
              </Box>
            </Box>
          ))}

          {showNow && (
            <Box
              sx={(theme) => ({
                position: "absolute",
                left: 0,
                right: 0,
                top: COLUMN_HEADER_HEIGHT + offset(nowH),
                height: "2px",
                background: theme.palette.brand.gradient,
                pointerEvents: "none",
                zIndex: 2,
              })}
            >
              <NowBadge clock={clock} placement="left" />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

function NowBadge({ clock, placement }: { clock: string; placement: "top" | "left" }) {
  return (
    <Typography
      variant="metaText"
      sx={(theme) => ({
        position: "absolute",
        ...(placement === "top"
          ? { top: -26, left: "1px", transform: "translateX(-50%)" }
          : { top: "1px", left: 4, transform: "translateY(-50%)" }),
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
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      })}
    >
      {clock}
    </Typography>
  );
}

function BoardSurface({ children }: { children: React.ReactNode }) {
  return <Paper sx={{ overflow: "hidden" }}>{children}</Paper>;
}

export default function DayTimeline({
  reservations,
  loading,
  isToday = true,
  dayNoun = "de hoy",
  todayScheduled = 0,
  nextReservationStart = null,
  onDecide,
}: {
  reservations: DayReservation[];
  loading: boolean;
  isToday?: boolean;
  dayNoun?: string;
  todayScheduled?: number;
  nextReservationStart?: string | null;
  onDecide?: DecideHandler;
}) {
  const [now, setNow] = useState(() => new Date());
  const [layout, setLayout] = useState<BoardLayout>("horizontal");

  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(tick);
  }, []);

  const reference = useMemo(
    () => (reservations.length > 0 ? new Date(reservations[0].startTime) : new Date()),
    [reservations],
  );

  const { rows, windowStart, windowEnd } = useMemo(
    () => buildDayBoard(reservations, reference),
    [reservations, reference],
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

  if (rows.length === 0) {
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

  const nowH = now.getHours() + now.getMinutes() / 60;
  const showNow = isToday && nowH >= windowStart && nowH <= windowEnd;
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const boardProps = { rows, windowStart, windowEnd, nowH, showNow, clock, onDecide };

  return (
    <BoardSurface>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          borderBottom: "1px solid",
          borderColor: "divider",
          px: 1.5,
          py: 1,
        }}
      >
        <ToggleButtonGroup
          size="small"
          exclusive
          value={layout}
          onChange={(_, value: BoardLayout | null) => value && setLayout(value)}
        >
          <ToggleButton value="horizontal" aria-label="Vista horizontal">
            <Tooltip title="Horizontal: espacios a la izquierda, horas arriba">
              <ViewStreamRoundedIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="vertical" aria-label="Vista vertical">
            <Tooltip title="Vertical: horas a la izquierda, espacios arriba">
              <ViewWeekRoundedIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {layout === "horizontal" ? (
        <HorizontalBoard {...boardProps} />
      ) : (
        <VerticalBoard {...boardProps} />
      )}
    </BoardSurface>
  );
}
