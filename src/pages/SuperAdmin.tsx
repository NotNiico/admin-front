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
import { commissionError, formatPercent, parsePercent } from "../utils/earnings";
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

const TIME_ZONES = listTimeZones();

const hiddenWithoutCoworking = (values: FormValues) => !values.coworkingPublicEnabled;

const COLUMNS = [
  "Nombre",
  "Tipo",
  "Estado",
  "Usuarios activos",
  "Coworking público",
  "Comisión",
  "Ubicación",
  "Check-in",
  "Fecha de alta",
  "Acciones",
];

type View = "organizaciones" | "comisiones";

function validateOrganization(values: FormValues): Record<string, string> {
  const errors = validateLocation(values);
  const commission = values.coworkingPublicEnabled ? commissionError(values.commissionPercent) : undefined;
  return commission ? { ...errors, commissionPercent: commission } : errors;
}

export default function SuperAdmin() {
  const { show: showSnackbar, Snackbar } = useSnackbar();
  const [params, setParams] = useSearchParams();
  const view: View = params.get("vista") === "comisiones" ? "comisiones" : "organizaciones";
  const changeView = (next: View) =>
    setParams(next === "comisiones" ? { vista: next } : {}, { replace: true });

  const [orgs, setOrgs] = useState<OrganizationDto[]>([]);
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
        const data = await getOrganizations();
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setOrgs(data);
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

  const orgModal = useFormModal<OrganizationDto>({
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true, maxLength: 150 },
      { type: "text", name: "type", label: "Tipo", required: true, maxLength: 50 },
      {
        type: "autocomplete",
        name: "timeZoneId",
        label: "Zona horaria",
        required: true,
        options: TIME_ZONES,
        defaultValue: DEFAULT_TIME_ZONE,
      },
      { type: "checkbox", name: "checkinEnabled", label: "Check-in habilitado (QR + kiosk en cada espacio)" },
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
      const saved = mode === "create" ? await createOrganization(input) : await updateOrganization(original!.id, input);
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
          <Tab value="comisiones" label="Comisiones" />
        </Tabs>
      </Box>
      {view === "comisiones" ? (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <PlatformCommissions onFeedback={showSnackbar} />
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
                    <TableCell key={col}>{col}</TableCell>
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
                      <TableCell>{org.name}</TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>{org.type}</TableCell>
                      <TableCell>
                        <StatusBadge label={org.isActive ? "Activo" : "Inactivo"} />
                      </TableCell>
                      <TableCell>{org.userCount}</TableCell>
                      <TableCell>
                        <StatusBadge label={org.coworkingPublicEnabled ? "Sí" : "No"} />
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                        {org.commissionPercent === null ? "Por defecto" : formatPercent(org.commissionPercent)}
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                        <OrganizationLocationLink location={org} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={org.checkinEnabled ? "Sí" : "No"} />
                      </TableCell>
                      <TableCell>
                        {new Date(org.createdAt).toLocaleDateString("es-AR")}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                          <Button
                            variant="outlined"
                            onClick={() =>
                              orgModal.open(
                                {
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
                          {org.isActive && (
                            <>
                              <Button
                                variant="outlined"
                                onClick={() => adminModal.open(undefined, org)}
                              >
                                Crear admin
                              </Button>
                              <Button
                                variant="danger"
                                onClick={() => handleDeactivate(org)}
                              >
                                Desactivar
                              </Button>
                            </>
                          )}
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
      {confirmModal.Modal}
      {Snackbar}
    </AdminLayout>
  );
}
