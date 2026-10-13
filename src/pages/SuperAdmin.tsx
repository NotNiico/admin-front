import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Link,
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
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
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
import { locationLine, mapUrl, readLocation, validateLocation } from "../utils/organizationLocation";

const TIME_ZONES = listTimeZones();

const hiddenWithoutCoworking = (values: FormValues) => !values.coworkingPublicEnabled;

const COLUMNS = [
  "Nombre",
  "Tipo",
  "Estado",
  "Usuarios activos",
  "Coworking público",
  "Ubicación",
  "Check-in",
  "Fecha de alta",
  "Acciones",
];

export default function SuperAdmin() {
  const { show: showSnackbar, Snackbar } = useSnackbar();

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
            Para publicar espacios de coworking la organización necesita dirección, ciudad y coordenadas:
            es lo que la web pública muestra en la ficha y en el mapa.
          </Typography>
        ),
      },
      { type: "text", name: "address", label: "Dirección", maxLength: 200, hidden: hiddenWithoutCoworking },
      {
        type: "row",
        hidden: hiddenWithoutCoworking,
        fields: [
          { type: "text", name: "neighborhood", label: "Barrio", maxLength: 80 },
          { type: "text", name: "city", label: "Ciudad", maxLength: 80 },
        ],
      },
      {
        type: "row",
        label: "Coordenadas (hasta que exista el geocoder, se cargan a mano desde OpenStreetMap)",
        hidden: hiddenWithoutCoworking,
        fields: [
          { type: "text", name: "latitude", label: "Latitud" },
          { type: "text", name: "longitude", label: "Longitud" },
        ],
      },
    ],
    createTitle: "Nueva organización",
    editTitle: "Editar organización",
    validate: validateLocation,
    onSubmit: async (values, mode, original) => {
      const input = {
        name: String(values.name),
        type: String(values.type),
        timeZoneId: String(values.timeZoneId) || DEFAULT_TIME_ZONE,
        coworkingPublicEnabled: Boolean(values.coworkingPublicEnabled),
        checkinEnabled: Boolean(values.checkinEnabled),
        ...readLocation(values),
      };
      if (mode === "create") await createOrganization(input);
      else await updateOrganization(original!.id, input);
      fetchOrgs();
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
        subtitle="Gestioná las organizaciones del sistema"
        action={{ label: "+ Nueva organización", onClick: () => orgModal.open() }}
      >
        <Button
          variant="brand"
          onClick={fetchOrgs}
          loading={loading}
          startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
        >
          Recargar
        </Button>
      </PageHeader>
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
                      {org.latitude !== null && org.longitude !== null ? (
                        <Link
                          href={mapUrl(org.latitude, org.longitude)}
                          target="_blank"
                          rel="noopener"
                          underline="hover"
                          sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
                        >
                          {locationLine(org) || org.address}
                          <OpenInNewRoundedIcon sx={{ fontSize: 14 }} />
                        </Link>
                      ) : (
                        locationLine(org) || org.address || "—"
                      )}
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
                                address: org.address ?? "",
                                neighborhood: org.neighborhood ?? "",
                                city: org.city ?? "",
                                latitude: org.latitude === null ? "" : String(org.latitude),
                                longitude: org.longitude === null ? "" : String(org.longitude),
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

      {orgModal.Modal}
      {adminModal.Modal}
      {confirmModal.Modal}
      {Snackbar}
    </AdminLayout>
  );
}
