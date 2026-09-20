import { Fragment, useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, Button, Skeleton, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import DayTimeline from "../components/DayTimeline";
import DaySelector from "../components/DaySelector";
import { fromIsoDate, isIsoDate, todayIso } from "../utils/dates";
import { useSnackbar } from "../hooks/useSnackbar";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { approveApproval, rejectApproval } from "../services/approvalEndpoints";
import { getDashboard, type DashboardDto } from "../services/dashboardEndpoints";

function Num({ color, children }: { color?: string; children: ReactNode }) {
  return (
    <Box component="strong" sx={{ fontWeight: 700, color: color ?? "text.primary" }}>
      {children}
    </Box>
  );
}

function joinEs(parts: ReactNode[]): ReactNode[] {
  return parts.flatMap((part, i) => {
    if (i === 0) return [part];
    const sep = i === parts.length - 1 ? " y " : ", ";
    return [sep, part];
  });
}

const dayTitle = (iso: string) => {
  const label = fromIsoDate(iso).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
};

const dayNoun = (iso: string) => {
  if (iso === todayIso()) return "de hoy";
  const label = fromIsoDate(iso).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
  });
  return `del ${label}`;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const dateParam = params.get("date");
  const day = dateParam && isIsoDate(dateParam) ? dateParam : todayIso();

  const setDay = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === todayIso()) next.delete("date");
        else next.set("date", value);
        return next;
      },
      { replace: true },
    );

  const snackbar = useSnackbar();
  const { show } = snackbar;
  const confirmModal = useConfirmModal(show);

  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const dashboard = await getDashboard(day);
        if (!ignore) setData(dashboard);
      } catch {
        if (!ignore) show("Error al cargar el dashboard", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [day, reloadKey, show]);

  const decideOnBoard = (approvalId: number, user: string, timeLabel: string) =>
    confirmModal.open({
      title: "Decidir solicitud",
      description: `${user} pidió reservar de ${timeLabel}. Aprobala, o rechazala con el botón de abajo.`,
      confirmLabel: "Aprobar",
      confirmColor: "primary",
      input: { label: "Comentario (opcional)", multiline: true, rows: 2, maxLength: 300 },
      onConfirm: async (comments) => {
        await approveApproval(approvalId, comments);
        reload();
      },
      successMessage: "Solicitud aprobada",
      errorMessage: "Error al aprobar la solicitud",
      secondaryAction: {
        label: "Rechazar",
        onAction: async (comments) => {
          await rejectApproval(approvalId, comments);
          reload();
        },
        successMessage: "Solicitud rechazada",
        errorMessage: "Error al rechazar la solicitud",
      },
    });

  const today = data?.today;
  const pendingApprovals = data?.pendingApprovals ?? 0;

  const fragments: ReactNode[] = [];
  if (today) {
    if (today.confirmed > 0)
      fragments.push(
        <Fragment key="confirmed">
          <Num color="success.main">{today.confirmed}</Num>
          {today.confirmed === 1 ? " confirmada" : " confirmadas"}
        </Fragment>,
      );
    if (today.pending > 0)
      fragments.push(
        <Fragment key="pending">
          <Num color="warning.main">{today.pending}</Num>
          {today.pending === 1 ? " espera tu decisión" : " esperan tu decisión"}
        </Fragment>,
      );
    if (today.cancelled > 0)
      fragments.push(
        <Fragment key="cancelled">
          <Num>{today.cancelled}</Num>
          {today.cancelled === 1 ? " se canceló" : " se cancelaron"}
        </Fragment>,
      );
    if (today.rejected > 0)
      fragments.push(
        <Fragment key="rejected">
          <Num>{today.rejected}</Num>
          {today.rejected === 1 ? " se rechazó" : " se rechazaron"}
        </Fragment>,
      );
  }

  const nothingStands = !!today && today.total > 0 && today.confirmed + today.pending === 0;
  const isToday = day === todayIso();
  const noun = dayNoun(day);

  return (
    <AdminLayout>
      <PageHeader title="Dashboard">
        <DaySelector value={day} onChange={setDay} />
        <Button
          variant="outlined"
          onClick={reload}
          loading={loading}
          startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
        >
          Recargar
        </Button>
      </PageHeader>

      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <Box sx={{ mb: 4, maxWidth: 720 }}>
          <Typography variant="h2" sx={{ mb: 1 }}>
            {dayTitle(day)}
          </Typography>

          {loading || !today ? (
            <>
              <Skeleton variant="text" width={420} />
              <Skeleton variant="text" width={280} />
            </>
          ) : (
            <>
              <Typography sx={{ mb: 0.5 }}>
                {today.total === 0 ? (
                  `La agenda ${noun} está vacía.`
                ) : nothingStands ? (
                  <>
                    La agenda {noun} quedó sin reservas en pie:{" "}
                    {joinEs(fragments)}.
                  </>
                ) : (
                  <>
                    La agenda {noun} tiene <Num>{today.total}</Num>
                    {today.total === 1 ? " reserva" : " reservas"}
                    {fragments.length > 0 && <>: {joinEs(fragments)}</>}.
                  </>
                )}
              </Typography>
              <Typography variant="metaText" sx={{ display: "block" }}>
                {data.activeUsers === 1
                  ? "1 persona está activa en la organización."
                  : `${data.activeUsers} personas están activas en la organización.`}
              </Typography>

              {pendingApprovals > 0 && (
                <Button
                  variant="soft"
                  color="warning"
                  onClick={() => navigate("/solicitudes")}
                  sx={{ mt: 2 }}
                >
                  Revisar {pendingApprovals}{" "}
                  {pendingApprovals === 1 ? "solicitud pendiente" : "solicitudes pendientes"}
                </Button>
              )}
            </>
          )}
        </Box>

        <DayTimeline
          reservations={data?.todayReservations ?? []}
          loading={loading}
          isToday={isToday}
          dayNoun={noun}
          todayScheduled={(today?.confirmed ?? 0) + (today?.pending ?? 0)}
          nextReservationStart={data?.nextReservationStart ?? null}
          onDecide={decideOnBoard}
        />
      </Box>

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
