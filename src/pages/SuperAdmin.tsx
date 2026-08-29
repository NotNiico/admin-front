import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import {
  getOrganizations,
  createOrganization,
  updateOrganization,
  deactivateOrganization,
  createOrganizationAdmin,
  type OrganizationDto,
} from "../services/adminEndpoints";

export default function SuperAdmin() {
  const { show: showSnackbar, Snackbar } = useSnackbar();

  const [orgs, setOrgs] = useState<OrganizationDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [reloadKey, setReloadKey] = useState(0);
  const fetchOrgs = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getOrganizations();
        if (!ignore) setOrgs(data);
      } catch {
        if (!ignore) showSnackbar("Error al cargar las organizaciones", "error");
      } finally {
        if (!ignore) setLoading(false);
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
      { type: "checkbox", name: "coworkingPublicEnabled", label: "Coworking público habilitado" },
      { type: "checkbox", name: "checkinEnabled", label: "Check-in habilitado (QR + kiosk en cada espacio)" },
    ],
    createTitle: "Nueva organización",
    editTitle: "Editar organización",
    onSubmit: async (values, mode, original) => {
      if (mode === "create") {
        await createOrganization(String(values.name), String(values.type));
      } else {
        await updateOrganization(
          original!.id,
          String(values.name),
          String(values.type),
          Boolean(values.coworkingPublicEnabled),
          Boolean(values.checkinEnabled)
        );
      }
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
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: "1px solid #E5E7EB", overflowX: "auto" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#F9FAFB" }}>
                {[
                  "Nombre",
                  "Tipo",
                  "Estado",
                  "Usuarios activos",
                  "Coworking público",
                  "Check-in",
                  "Fecha de alta",
                  "Acciones",
                ].map((col) => (
                  <TableCell
                    key={col}
                    sx={{ fontSize: 12, fontWeight: 600, color: "#374151", py: 2 }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton variant="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : orgs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 4, color: "#9CA3AF", fontSize: 13 }}
                  >
                    No hay organizaciones registradas
                  </TableCell>
                </TableRow>
              ) : (
                orgs.map((org) => (
                  <TableRow key={org.id} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell sx={{ fontSize: 13, fontWeight: 500 }}>{org.name}</TableCell>
                    <TableCell sx={{ fontSize: 13, color: "#4B5563" }}>{org.type}</TableCell>
                    <TableCell>
                      <StatusBadge label={org.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{org.userCount}</TableCell>
                    <TableCell>
                      <StatusBadge label={org.coworkingPublicEnabled ? "Sí" : "No"} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={org.checkinEnabled ? "Sí" : "No"} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {new Date(org.createdAt).toLocaleDateString("es-AR")}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() =>
                            orgModal.open(
                              {
                                name: org.name,
                                type: org.type,
                                coworkingPublicEnabled: org.coworkingPublicEnabled,
                                checkinEnabled: org.checkinEnabled,
                              },
                              org
                            )
                          }
                          sx={{ fontSize: 12, py: 1 }}
                        >
                          Editar
                        </Button>
                        {org.isActive && (
                          <>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => adminModal.open(undefined, org)}
                              sx={{ fontSize: 12, py: 1 }}
                            >
                              Crear admin
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleDeactivate(org)}
                              sx={{ fontSize: 12, py: 1 }}
                            >
                              Desactivar
                            </Button>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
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
