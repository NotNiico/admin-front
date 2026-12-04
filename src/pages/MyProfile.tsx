import { useState } from "react";
import { Alert, Box, Button, Stack } from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import DetailSections from "../components/DetailSections";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal, type FieldDef, type FormValues } from "../hooks/useFormModal";
import { cancelMyEmailChange, changeMyPassword, updateMyProfile } from "../services/userEndpoints";
import { EMAIL_PATTERN } from "../utils/email";
import { MAX_PASSWORD, MIN_PASSWORD, passwordLengthError } from "../utils/password";

const MIN_NAME = 2;
const MAX_NAME = 100;
const MAX_EMAIL = 150;

const PASSWORD_FIELDS: FieldDef[] = [
  {
    type: "text",
    name: "currentPassword",
    label: "Contraseña actual",
    inputType: "password",
    autoComplete: "current-password",
    required: true,
  },
  {
    type: "text",
    name: "newPassword",
    label: "Contraseña nueva",
    inputType: "password",
    autoComplete: "new-password",
    required: true,
    helperText: `Entre ${MIN_PASSWORD} y ${MAX_PASSWORD} caracteres.`,
  },
  {
    type: "text",
    name: "confirmPassword",
    label: "Repetí la contraseña nueva",
    inputType: "password",
    autoComplete: "new-password",
    required: true,
  },
];

function validatePassword(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const next = String(values.newPassword);
  const lengthError = passwordLengthError(next);
  if (lengthError) errors.newPassword = lengthError;
  else if (next === String(values.currentPassword)) errors.newPassword = "Debe ser distinta de la actual.";
  if (String(values.confirmPassword) !== next) errors.confirmPassword = "Las contraseñas no coinciden.";
  return errors;
}

export default function MyProfile() {
  const { user, refreshUser, loginFromTokens } = useAuth();
  const snackbar = useSnackbar();
  const { show } = snackbar;
  const [cancelling, setCancelling] = useState(false);

  const currentEmail = user?.email ?? "";
  const emailChanged = (values: FormValues) =>
    String(values.email).trim().toLowerCase() !== currentEmail.toLowerCase();

  const profileModal = useFormModal({
    fields: [
      { type: "text", name: "fullName", label: "Nombre y apellido", required: true, maxLength: MAX_NAME, autoComplete: "name" },
      { type: "text", name: "email", label: "Email", required: true, maxLength: MAX_EMAIL, autoComplete: "email" },
      {
        type: "text",
        name: "currentPassword",
        label: "Contraseña actual",
        inputType: "password",
        autoComplete: "current-password",
        helperText: "Para cambiar el email, confirmá que sos vos. Te vamos a mandar un enlace a la dirección nueva.",
        hidden: (values) => !emailChanged(values),
      },
    ],
    createTitle: "Datos personales",
    editTitle: "Editar datos personales",
    validate: (values) => {
      const errors: Record<string, string> = {};
      if (String(values.fullName).trim().length < MIN_NAME) errors.fullName = "Ingresá tu nombre.";
      if (!EMAIL_PATTERN.test(String(values.email).trim())) errors.email = "Ingresá un email válido.";
      if (emailChanged(values) && !values.currentPassword) errors.currentPassword = "Ingresá tu contraseña actual.";
      return errors;
    },
    onSubmit: async (values) => {
      const changed = emailChanged(values);
      const saved = await updateMyProfile(
        String(values.fullName).trim(),
        String(values.email).trim(),
        changed ? String(values.currentPassword) : undefined,
      );
      await refreshUser();
      return changed ? { message: saved.message, severity: "success" } : undefined;
    },
    onFeedback: show,
    successMessages: { edit: "Datos actualizados" },
    errorMessages: { edit: "Error al actualizar los datos" },
  });

  const passwordModal = useFormModal({
    fields: PASSWORD_FIELDS,
    createTitle: "Contraseña",
    editTitle: "Cambiar contraseña",
    validate: validatePassword,
    onSubmit: async (values) => {
      const session = await changeMyPassword(String(values.currentPassword), String(values.newPassword));
      await loginFromTokens(session.token, session.refreshToken);
    },
    onFeedback: show,
    successMessages: {
      edit: "Contraseña actualizada. Por seguridad, se cierra la sesión en tus otros dispositivos.",
    },
    errorMessages: { edit: "Error al cambiar la contraseña" },
  });

  const cancelPending = async () => {
    setCancelling(true);
    try {
      await cancelMyEmailChange();
      await refreshUser();
      show("Cambio de email cancelado", "success");
    } catch {
      show("Error al cancelar el cambio de email", "error");
    } finally {
      setCancelling(false);
    }
  };

  if (!user) return null;

  return (
    <AdminLayout>
      <PageHeader
        title="Mi perfil"
        subtitle="Tus datos personales y la contraseña con la que ingresás al panel"
        action={{
          label: "Editar datos",
          onClick: () => profileModal.open({ fullName: user.fullName, email: user.email, currentPassword: "" }, user),
        }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Stack spacing={3} sx={{ maxWidth: 720 }}>
          {user.pendingEmail && (
            <Alert
              severity="info"
              action={
                <Button color="inherit" size="small" loading={cancelling} onClick={cancelPending}>
                  Cancelar cambio
                </Button>
              }
            >
              Te enviamos un enlace a {user.pendingEmail} para confirmar el cambio. Hasta que lo abras, seguís
              ingresando con {user.email}.
            </Alert>
          )}
          <DetailSections
            sections={[
              {
                title: "Datos personales",
                rows: [
                  { label: "Nombre y apellido", value: user.fullName },
                  { label: "Email", value: user.email },
                  { label: "Rol", value: user.role },
                ],
              },
            ]}
          />
          <Button
            variant="outlined"
            sx={{ alignSelf: "flex-start" }}
            onClick={() => passwordModal.open({ currentPassword: "", newPassword: "", confirmPassword: "" }, user)}
          >
            Cambiar contraseña
          </Button>
        </Stack>
      </Box>

      {profileModal.Modal}
      {passwordModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
