import { useCallback, useEffect, useState } from "react";
import { Alert, Button, CircularProgress, Stack, Typography } from "@mui/material";
import DetailSections from "./DetailSections";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import type { FeedbackSeverity } from "../hooks/useSnackbar";
import {
  getMyPayoutAccount,
  updateMyPayoutAccount,
  type PayoutAccountDto,
} from "../services/organizationEndpoints";
import { digitsOnly, formatTaxId, validatePayoutAccount } from "../utils/payoutAccount";

const FIELDS: FieldDef[] = [
  {
    type: "custom",
    name: "payoutHint",
    defaultValue: "",
    render: () => (
      <Typography variant="body2" color="text.secondary">
        Las liquidaciones se transfieren el primer día de cada mes. Por seguridad, la cuenta actual nunca se muestra
        completa: ingresá el CBU o CVU nuevo entero. Todos los administradores reciben un aviso del cambio.
      </Typography>
    ),
  },
  {
    type: "text",
    name: "accountNumber",
    label: "CBU o CVU",
    required: true,
    maxLength: 30,
    autoComplete: "off",
    helperText: "22 dígitos. Podés pegarlo con espacios",
  },
  { type: "text", name: "alias", label: "Alias (opcional)", maxLength: 20, autoComplete: "off" },
  {
    type: "row",
    fields: [
      { type: "text", name: "holderName", label: "Titular de la cuenta", required: true, maxLength: 100 },
      { type: "text", name: "holderTaxId", label: "CUIT del titular", required: true, maxLength: 13 },
    ],
  },
  {
    type: "text",
    name: "currentPassword",
    label: "Tu contraseña",
    required: true,
    inputType: "password",
    autoComplete: "current-password",
    helperText: "Para confirmar que sos vos",
  },
];

interface PayoutAccountSectionProps {
  onFeedback: (message: string, severity: FeedbackSeverity) => void;
}

export default function PayoutAccountSection({ onFeedback }: PayoutAccountSectionProps) {
  const [account, setAccount] = useState<PayoutAccountDto | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getMyPayoutAccount();
        if (ignore) return;
        setAccount(data);
        setLoaded(true);
      } catch {
        if (!ignore) onFeedback("Error al cargar la cuenta para liquidaciones", "error");
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, onFeedback]);

  const modal = useFormModal({
    fields: FIELDS,
    createTitle: "Cargar cuenta para liquidaciones",
    editTitle: "Cambiar cuenta para liquidaciones",
    validate: validatePayoutAccount,
    onSubmit: async (values) => {
      const alias = String(values.alias ?? "").trim();
      await updateMyPayoutAccount({
        accountNumber: digitsOnly(values.accountNumber),
        alias: alias || null,
        holderName: String(values.holderName).trim(),
        holderTaxId: digitsOnly(values.holderTaxId),
        currentPassword: String(values.currentPassword),
      });
      reload();
    },
    onFeedback,
    successMessages: { create: "Cuenta guardada", edit: "Cuenta actualizada" },
    errorMessages: { create: "Error al guardar la cuenta", edit: "Error al guardar la cuenta" },
  });

  const open = () =>
    account
      ? modal.open({
          accountNumber: "",
          alias: account.alias ?? "",
          holderName: account.holderName,
          holderTaxId: formatTaxId(account.holderTaxId),
          currentPassword: "",
        })
      : modal.open();

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="sectionLabel">Cuenta para liquidaciones</Typography>
        {loaded && (
          <Button variant="outlined" onClick={open}>
            {account ? "Cambiar cuenta" : "Cargar cuenta"}
          </Button>
        )}
      </Stack>

      {!loaded ? (
        <CircularProgress size={24} />
      ) : account ? (
        <DetailSections
          sections={[
            {
              rows: [
                { label: "Cuenta", value: account.maskedNumber },
                { label: account.isVirtualWallet ? "Tipo" : "Banco", value: account.institution },
                { label: "Alias", value: account.alias },
                { label: "Titular", value: account.holderName },
                { label: "CUIT", value: formatTaxId(account.holderTaxId) },
                {
                  label: "Última modificación",
                  value: `${new Date(account.updatedAt).toLocaleString("es-AR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}${account.updatedByName ? ` · ${account.updatedByName}` : ""}`,
                },
              ],
            },
          ]}
        />
      ) : (
        <Alert severity="warning">
          Todavía no cargaste la cuenta donde Optimeet te transfiere lo que cobrás por coworking. Mientras tanto, el
          saldo disponible se acumula y se transfiere en la primera liquidación después de cargarla.
        </Alert>
      )}

      {modal.Modal}
    </Stack>
  );
}
