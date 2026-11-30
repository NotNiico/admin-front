import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Link, Stack, Typography } from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import CoworkingDisabledAlert from "../components/CoworkingDisabledAlert";
import DetailSections from "../components/DetailSections";
import OrganizationLocationLink from "../components/OrganizationLocationLink";
import PayoutAccountSection from "../components/PayoutAccountSection";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import type { OrganizationDto } from "../services/adminEndpoints";
import { getMyOrganization, updateMyLocation, updateMyServices } from "../services/organizationEndpoints";
import {
  geocodingWarning,
  locationFields,
  locationFormValues,
  readLocation,
  validateLocation,
} from "../utils/organizationLocation";
import { SUPPORT_EMAIL } from "../utils/support";

const PUBLISHING_HINT: FieldDef = {
  type: "custom",
  name: "publishingHint",
  defaultValue: "",
  render: () => (
    <Typography variant="body2" color="text.secondary">
      Tu organización publica espacios de coworking, así que la dirección y la ciudad son obligatorias: es lo
      que la web pública muestra en la ficha y en el mapa.
    </Typography>
  ),
};

const SERVICE_FIELDS: FieldDef[] = [
  { type: "checkbox", name: "checkinEnabled", label: "Check-in habilitado (el empleado confirma su asistencia desde la app)" },
  { type: "checkbox", name: "coworkingPublicEnabled", label: "Coworking público habilitado" },
  {
    type: "custom",
    name: "servicesHint",
    defaultValue: "",
    render: () => (
      <Typography variant="body2" color="text.secondary">
        Cada servicio se puede habilitar si el plan lo incluye. Para el coworking público la organización
        además necesita tener cargadas la dirección, la ciudad y las coordenadas.
      </Typography>
    ),
  },
];

export default function MyOrganization() {
  const { refreshUser } = useAuth();
  const snackbar = useSnackbar();
  const { show } = snackbar;
  const [org, setOrg] = useState<OrganizationDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getMyOrganization();
        if (!ignore) setOrg(data);
      } catch {
        if (!ignore) {
          setFailed(true);
          show("Error al cargar la organización", "error");
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, show]);

  const coworkingEnabled = Boolean(org?.coworkingPublicEnabled);

  const locationModal = useFormModal<OrganizationDto>({
    fields: coworkingEnabled ? [PUBLISHING_HINT, ...locationFields()] : locationFields(),
    createTitle: "Ubicación",
    editTitle: "Editar ubicación",
    validate: (values) => validateLocation({ ...values, coworkingPublicEnabled: coworkingEnabled }),
    onSubmit: async (values, _mode, original) => {
      const saved = await updateMyLocation(readLocation({ ...values, coworkingPublicEnabled: coworkingEnabled }, original));
      if (saved.coworkingPublicEnabled !== coworkingEnabled) await refreshUser();
      reload();
      return geocodingWarning(saved);
    },
    onFeedback: show,
    successMessages: { edit: "Ubicación actualizada" },
    errorMessages: { edit: "Error al actualizar la ubicación" },
  });

  const servicesModal = useFormModal<OrganizationDto>({
    fields: SERVICE_FIELDS,
    createTitle: "Servicios",
    editTitle: "Editar servicios",
    onSubmit: async (values) => {
      await updateMyServices(Boolean(values.coworkingPublicEnabled), Boolean(values.checkinEnabled));
      await refreshUser();
      reload();
    },
    onFeedback: show,
    successMessages: { edit: "Servicios actualizados" },
    errorMessages: { edit: "Error al actualizar los servicios" },
  });

  return (
    <AdminLayout>
      <PageHeader
        title="Mi organización"
        subtitle="Los datos de tu organización y la dirección que se muestra en la web pública"
        action={org ? { label: "Editar ubicación", onClick: () => locationModal.open(locationFormValues(org), org) } : undefined}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        {!org ? (
          !failed && <CircularProgress size={24} />
        ) : (
          <Stack spacing={3} sx={{ maxWidth: 720 }}>
            <DetailSections
              sections={[
                {
                  title: "Datos",
                  rows: [
                    { label: "Nombre", value: org.name },
                    { label: "Tipo", value: org.type },
                    { label: "Zona horaria", value: org.timeZoneId },
                  ],
                },
                {
                  title: "Servicios",
                  rows: [
                    { label: "Coworking público", value: <StatusBadge label={org.coworkingPublicEnabled ? "Sí" : "No"} /> },
                    { label: "Check-in", value: <StatusBadge label={org.checkinEnabled ? "Sí" : "No"} /> },
                  ],
                },
                {
                  title: "Ubicación",
                  rows: [
                    { label: "Dirección", value: org.address },
                    { label: "Barrio y ciudad", value: <OrganizationLocationLink location={org} /> },
                  ],
                },
              ]}
            />
            {!coworkingEnabled && <CoworkingDisabledAlert key={reloadKey} locationOnly />}
            <Button
              variant="outlined"
              sx={{ alignSelf: "flex-start" }}
              onClick={() =>
                servicesModal.open(
                  { coworkingPublicEnabled: org.coworkingPublicEnabled, checkinEnabled: org.checkinEnabled },
                  org,
                )
              }
            >
              Editar servicios
            </Button>
            <Alert severity="info">
              Para cambiar el nombre, el tipo o la zona horaria, escribinos a{" "}
              <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
            </Alert>
            {coworkingEnabled && <PayoutAccountSection onFeedback={show} />}
          </Stack>
        )}
      </Box>

      {locationModal.Modal}
      {servicesModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
