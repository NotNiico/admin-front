import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useSearchParams } from "react-router-dom";
import PlatformCommissions from "../components/PlatformCommissions";
import PlansCatalog from "../components/PlansCatalog";
import SubscriptionsOverview from "../components/SubscriptionsOverview";
import RowActionsMenu from "../components/RowActionsMenu";
import { commissionError, parsePercent } from "../utils/earnings";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import { MIN_PROGRESS_MS } from "../hooks/useFilteredTable";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal, type FormValues } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import {
  getOrganizations,
  createOrganization,
  updateOrganization,
  deactivateOrganization,
  activateOrganization,
  getOrganizationRemoval,
  removeOrganization,
  createOrganizationAdmin,
  type OrganizationDto,
} from "../services/adminEndpoints";
import { DEFAULT_TIME_ZONE, listTimeZones } from "../utils/timeZones";
import {
  geocodingWarning,
  locationFields,
  locationFormValues,
  readLocation,
  validateLocation,
} from "../utils/organizationLocation";
import OrganizationLocationLink from "../components/OrganizationLocationLink";
import { assignPlan, getAllPlans, type PlanDto } from "../services/subscriptionEndpoints";
import { planPriceText, subscriptionLabel, wholePesosError } from "../utils/subscriptions";

const TIME_ZONES = listTimeZones();

const hiddenWithoutCoworking = (values: FormValues) => !values.coworkingPublicEnabled;

const COLUMNS = [
  "Organización",
  "Estado",
  "Plan",
  "Usuarios",
  "Coworking",
  "Ubicación",
  "Check-in",
  "Alta",
  "Acciones",
];

type View = "organizaciones" | "planes" | "suscripciones" | "comisiones";

const VIEWS: View[] = ["organizaciones", "planes", "suscripciones", "comisiones"];

function validateOrganization(values: FormValues): Record<string, string> {
  const errors = validateLocation(values);
  const commission = values.coworkingPublicEnabled ? commissionError(values.commissionPercent) : undefined;
  return commission ? { ...errors, commissionPercent: commission } : errors;
}

export default function SuperAdmin() {
  const { show: showSnackbar, Snackbar } = useSnackbar();
  const [params, setParams] = useSearchParams();
  const requested = params.get("vista") as View | null;
  const view: View = requested && VIEWS.includes(requested) ? requested : "organizaciones";
  const changeView = (next: View) =>
    setParams(next === "organizaciones" ? {} : { vista: next }, { replace: true });

  const [orgs, setOrgs] = useState<OrganizationDto[]>([]);
  const [plans, setPlans] = useState<PlanDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [reloadKey, setReloadKey] = useState(0);
  const [fetching, setFetching] = useState(false);
  const refreshing = fetching && !loading;
  const fetchOrgs = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const [data, catalog] = await Promise.all([getOrganizations(), getAllPlans()]);
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setOrgs(data);
        setPlans(catalog);
      } catch {
        if (!ignore) showSnackbar("Error al cargar las organizaciones", "error");
      } finally {
        if (!ignore) {
          setLoading(false);
          setFetching(false);
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, showSnackbar]);

  const offeredPlans = plans.filter((p) => p.isActive);
  const paidPlans = offeredPlans.filter((p) => p.trialDays === null);
  const planOption = (p: PlanDto) => ({ value: p.id, label: `${p.name} · ${planPriceText(p)}` });

  const orgModal = useFormModal<OrganizationDto>({
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true, maxLength: 150 },
      { type: "text", name: "type", label: "Tipo", required: true, maxLength: 50 },
      {
        type: "select",
        name: "planId",
        label: "Plan",
        required: true,
        options: offeredPlans.map(planOption),
        defaultValue: offeredPlans.find((p) => p.trialDays !== null)?.id ?? offeredPlans[0]?.id,
        hidden: (values) => values.editing === true,
      },
      {
        type: "autocomplete",
        name: "timeZoneId",
        label: "Zona horaria",
        required: true,
        options: TIME_ZONES,
        defaultValue: DEFAULT_TIME_ZONE,
      },
      { type: "checkbox", name: "checkinEnabled", label: "Check-in habilitado (el empleado confirma su asistencia desde la app)" },
      { type: "checkbox", name: "coworkingPublicEnabled", label: "Coworking público habilitado" },
      {
        type: "custom",
        name: "publishingHint",
        defaultValue: "",
        hidden: hiddenWithoutCoworking,
        render: () => (
          <Typography variant="body2" color="text.secondary">
            Para publicar espacios de coworking la organización necesita dirección y ciudad: es lo que la
            web pública muestra en la ficha y en el mapa. Las coordenadas se calculan desde la dirección.
          </Typography>
        ),
      },
      {
        type: "row",
        label: "Vacío usa el porcentaje por defecto. Un cambio solo afecta a los pagos que entren después.",
        hidden: hiddenWithoutCoworking,
        fields: [{ type: "text", name: "commissionPercent", label: "Comisión de Optimeet (%)", maxLength: 6 }],
      },
      ...locationFields(hiddenWithoutCoworking),
    ],
    createTitle: "Nueva organización",
    editTitle: "Editar organización",
    validate: validateOrganization,
    onSubmit: async (values, mode, original) => {
      const input = {
        name: String(values.name),
        type: String(values.type),
        timeZoneId: String(values.timeZoneId) || DEFAULT_TIME_ZONE,
        coworkingPublicEnabled: Boolean(values.coworkingPublicEnabled),
        checkinEnabled: Boolean(values.checkinEnabled),
        commissionPercent: values.coworkingPublicEnabled
          ? parsePercent(values.commissionPercent)
          : (original?.commissionPercent ?? null),
        ...readLocation(values, original),
      };
      const saved =
        mode === "create"
          ? await createOrganization({ ...input, planId: Number(values.planId) })
          : await updateOrganization(original!.id, input);
      fetchOrgs();
      return geocodingWarning(saved);
    },
    onFeedback: showSnackbar,
    successMessages: {
      create: "Organización creada. Podés crear el primer administrador desde la tabla.",
      edit: "Organización actualizada correctamente",
    },
    errorMessages: {
      create: "Error al crear la organización",
      edit: "Error al actualizar la organización",
    },
  });

  const adminModal = useFormModal<OrganizationDto>({
    fields: [
      { type: "text", name: "fullName", label: "Nombre completo", required: true, maxLength: 100 },
      { type: "text", name: "email", label: "Email", required: true },
    ],
    createTitle: "Crear primer administrador",
    editTitle: "Crear primer administrador",
    onSubmit: async (values, _, original) => {
      if (!original) return;
      await createOrganizationAdmin(original.id, String(values.fullName), String(values.email));
    },
    onFeedback: showSnackbar,
    successMessages: { create: "Administrador creado. Se envió el email con la contraseña temporal." },
    errorMessages: { create: "Error al crear el administrador. El email puede ya estar registrado." },
  });

  const planModal = useFormModal<OrganizationDto>({
    fields: [
      {
        type: "select",
        name: "planId",
        label: "Plan",
        required: true,
        options: paidPlans.map(planOption),
        defaultValue: paidPlans[0]?.id,
      },
      { type: "checkbox", name: "isComplimentary", label: "Cortesía (sin cargo)" },
      {
        type: "text",
        name: "customMonthlyPrice",
        label: "Precio especial por mes ($)",
        helperText: "Vacío usa el precio del plan.",
        hidden: (values) => values.isComplimentary === true,
      },
    ],
    createTitle: "Cambiar plan",
    editTitle: "Cambiar plan",
    validate: (values): Record<string, string> => {
      const error = values.isComplimentary ? undefined : wholePesosError(values.customMonthlyPrice, false);
      return error ? { customMonthlyPrice: error } : {};
    },
    onSubmit: async (values, _mode, original) => {
      if (!original) return;
      const custom = String(values.customMonthlyPrice).trim();
      await assignPlan(original.id, {
        planId: Number(values.planId),
        isComplimentary: Boolean(values.isComplimentary),
        customMonthlyPrice: values.isComplimentary || custom === "" ? null : Number(custom),
      });
      fetchOrgs();
    },
    onFeedback: showSnackbar,
    successMessages: { edit: "Plan actualizado" },
    errorMessages: { edit: "Error al cambiar el plan" },
  });

  const openPlanModal = (org: OrganizationDto) => {
    const current = org.subscription;
    const currentIsPaid = paidPlans.some((p) => p.id === current?.planId);
    planModal.open(
      {
        planId: currentIsPaid ? current!.planId : (paidPlans[0]?.id ?? ""),
        isComplimentary: current?.isComplimentary ?? false,
        customMonthlyPrice: current?.customMonthlyPrice === null || !current ? "" : String(current.customMonthlyPrice),
      },
      org,
    );
  };

  const confirmModal = useConfirmModal(showSnackbar);

  const handleDeactivate = (org: OrganizationDto) => {
    confirmModal.open({
      title: "Desactivar organización",
      description: `¿Seguro que querés dar de baja a "${org.name}"? Esta acción desactiva la organización y sus accesos.`,
      confirmLabel: "Desactivar",
      confirmColor: "error",
      onConfirm: async () => {
        await deactivateOrganization(org.id);
        fetchOrgs();
      },
      successMessage: "Organización desactivada correctamente",
      errorMessage: "Error al desactivar la organización",
    });
  };

  const handleActivate = (org: OrganizationDto) => {
    confirmModal.open({
      title: "Reactivar organización",
      description: `¿Seguro que querés reactivar a "${org.name}"? Su suscripción sigue cancelada hasta que se le asigne un plan.`,
      confirmLabel: "Reactivar",
      confirmColor: "primary",
      onConfirm: async () => {
        await activateOrganization(org.id);
        fetchOrgs();
      },
      successMessage: "Organización reactivada correctamente",
      errorMessage: "Error al reactivar la organización",
    });
  };

  const handleRemove = async (org: OrganizationDto) => {
    let removal;
    try {
      removal = await getOrganizationRemoval(org.id);
    } catch {
      showSnackbar("Error al consultar si la organización se puede eliminar", "error");
      return;
    }

    const onConfirm = async () => {
      await removeOrganization(org.id);
      fetchOrgs();
    };

    if (removal.canDelete) {
      confirmModal.open({
        title: "Eliminar organización",
        description: `¿Seguro que querés eliminar a "${org.name}"? Se borran sus usuarios, espacios, recursos, reservas y su suscripción. Esta acción no se puede deshacer.`,
        confirmLabel: "Eliminar",
        onConfirm,
        successMessage: "Organización eliminada correctamente",
        errorMessage: "Error al eliminar la organización",
      });
      return;
    }

    confirmModal.open({
      title: "La organización no se puede eliminar",
      description: `"${org.name}" tiene ${removal.blockers.join(" y ")}, y esos registros no se pueden borrar. En su lugar se quita del panel: deja de aparecer en esta lista, sus usuarios pierden el acceso y sus registros se conservan. Esta acción no se puede deshacer desde el panel.`,
      confirmLabel: "Quitar del panel",
      onConfirm,
      successMessage: "Organización quitada del panel",
      errorMessage: "Error al quitar la organización del panel",
    });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Organizaciones"
        subtitle="Gestioná las organizaciones del sistema y la comisión de Optimeet"
        action={
          view === "organizaciones"
            ? { label: "+ Nueva organización", onClick: () => orgModal.open() }
            : undefined
        }
      >
        {view === "organizaciones" && (
          <Button
            variant="brand"
            onClick={fetchOrgs}
            loading={loading}
            startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
          >
            Recargar
          </Button>
        )}
      </PageHeader>
      <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, pt: 2 }}>
        <Tabs value={view} onChange={(_, next: View) => changeView(next)} aria-label="Sección">
          <Tab value="organizaciones" label="Organizaciones" />
          <Tab value="planes" label="Planes" />
          <Tab value="suscripciones" label="Suscripciones" />
          <Tab value="comisiones" label="Comisiones" />
        </Tabs>
      </Box>
      {view === "comisiones" ? (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <PlatformCommissions onFeedback={showSnackbar} />
        </Box>
      ) : view === "suscripciones" ? (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <SubscriptionsOverview onFeedback={showSnackbar} />
        </Box>
      ) : view === "planes" ? (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <PlansCatalog onFeedback={showSnackbar} />
        </Box>
      ) : (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <TableContainer
            component={Paper}
            sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  {COLUMNS.map((col) => (
                    <TableCell key={col} sx={{ whiteSpace: "nowrap" }}>
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                <TableProgressBar columns={COLUMNS.length} active={refreshing} />
                <TableState
                  loading={loading}
                  isEmpty={orgs.length === 0}
                  columns={COLUMNS.length}
                  emptyMessage="No hay organizaciones registradas"
                  skeletonRows={4}
                >
                  {orgs.map((org) => (
                    <TableRow key={org.id}>
                      <TableCell>
                        <Typography variant="body2">{org.name}</Typography>
                        <Typography variant="metaText" color="text.secondary">
                          {org.type}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={org.isActive ? "Activo" : "Inactivo"} />
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {org.subscription && (
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                            <Typography variant="body2">{org.subscription.planName}</Typography>
                            <StatusBadge label={subscriptionLabel(org.subscription)} />
                          </Stack>
                        )}
                      </TableCell>
                      <TableCell>{org.userCount}</TableCell>
                      <TableCell>
                        <StatusBadge label={org.coworkingPublicEnabled ? "Sí" : "No"} />
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                        <OrganizationLocationLink location={org} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={org.checkinEnabled ? "Sí" : "No"} />
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {new Date(org.createdAt).toLocaleDateString("es-AR")}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Button
                            variant="outlined"
                            onClick={() =>
                              orgModal.open(
                                {
                                  editing: true,
                                  name: org.name,
                                  type: org.type,
                                  timeZoneId: org.timeZoneId,
                                  coworkingPublicEnabled: org.coworkingPublicEnabled,
                                  checkinEnabled: org.checkinEnabled,
                                  commissionPercent:
                                    org.commissionPercent === null ? "" : String(org.commissionPercent),
                                  ...locationFormValues(org),
                                },
                                org
                              )
                            }
                          >
                            Editar
                          </Button>
                          <RowActionsMenu
                            label={`Más acciones para ${org.name}`}
                            actions={
                              org.isActive
                                ? [
                                    { label: "Crear administrador", onClick: () => adminModal.open(undefined, org) },
                                    { label: "Cambiar plan", onClick: () => openPlanModal(org) },
                                    { label: "Desactivar", onClick: () => handleDeactivate(org), danger: true },
                                    { label: "Eliminar", onClick: () => handleRemove(org), danger: true },
                                  ]
                                : [
                                    { label: "Reactivar", onClick: () => handleActivate(org) },
                                    { label: "Eliminar", onClick: () => handleRemove(org), danger: true },
                                  ]
                            }
                          />
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableState>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {orgModal.Modal}
      {adminModal.Modal}
      {planModal.Modal}
      {confirmModal.Modal}
      {Snackbar}
    </AdminLayout>
  );
}
