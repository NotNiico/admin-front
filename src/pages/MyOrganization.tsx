import { useCallback, useEffect, useState } from "react";
import { Alert, Box, CircularProgress, Link, Stack, Typography } from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailSections from "../components/DetailSections";
import OrganizationLocationLink from "../components/OrganizationLocationLink";
import PayoutAccountSection from "../components/PayoutAccountSection";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import type { OrganizationDto } from "../services/adminEndpoints";
import { getMyOrganization, updateMyLocation } from "../services/organizationEndpoints";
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

export default function MyOrganization() {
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
      reload();
      return geocodingWarning(saved);
    },
    onFeedback: show,
    successMessages: { edit: "Ubicación actualizada" },
    errorMessages: { edit: "Error al actualizar la ubicación" },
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
            <Alert severity="info">
              Para cambiar el nombre, el tipo, la zona horaria o los servicios, escribinos a{" "}
              <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
            </Alert>
            {coworkingEnabled && <PayoutAccountSection onFeedback={show} />}
          </Stack>
        )}
      </Box>

      {locationModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
