import { useCallback, useEffect, useState } from "react";
import {
  Button,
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
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import StatusBadge from "./Badge";
import TableState from "./TableState";
import { useFormModal, type FormValues } from "../hooks/useFormModal";
import type { FeedbackSeverity } from "../hooks/useSnackbar";
import { getAllPlans, updatePlan, type PlanDto } from "../services/subscriptionEndpoints";
import { PLAN_FEATURES, limitError, limitText, parseLimit, planPriceText, wholePesosError, parseWholePesos } from "../utils/subscriptions";

const COLUMNS = ["Plan", "Precio", "Espacios", "Recursos", "Usuarios", "Coworking", "Check-in", "Reportes", "Estado", ""];

const isTrial = (values: FormValues) => values.isTrial === true;

function validatePlan(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const price = isTrial(values) ? undefined : wholePesosError(values.monthlyPrice, true);
  if (price) errors.monthlyPrice = price;

  const spaces = limitError(values.maxSpaces, 0);
  if (spaces) errors.maxSpaces = spaces;
  const resources = limitError(values.maxResources, 0);
  if (resources) errors.maxResources = resources;
  const users = limitError(values.maxUsers, 1);
  if (users) errors.maxUsers = users;

  if (isTrial(values)) {
    const days = Number(String(values.trialDays).trim());
    if (!Number.isInteger(days) || days < 1 || days > 365) errors.trialDays = "Entre 1 y 365 días";
  }
  return errors;
}

const toFormValues = (p: PlanDto): FormValues => ({
  isTrial: p.trialDays !== null,
  isDemo: p.code === "Demo",
  name: p.name,
  monthlyPrice: String(p.monthlyPrice),
  maxSpaces: p.maxSpaces === null ? "" : String(p.maxSpaces),
  maxResources: p.maxResources === null ? "" : String(p.maxResources),
  maxUsers: p.maxUsers === null ? "" : String(p.maxUsers),
  trialDays: p.trialDays === null ? "" : String(p.trialDays),
  coworkingEnabled: p.coworkingEnabled,
  checkinEnabled: p.checkinEnabled,
  reportsEnabled: p.reportsEnabled,
  sortOrder: p.sortOrder,
  isActive: p.isActive,
});

interface PlansCatalogProps {
  onFeedback: (message: string, severity: FeedbackSeverity) => void;
}

export default function PlansCatalog({ onFeedback }: PlansCatalogProps) {
  const [plans, setPlans] = useState<PlanDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await getAllPlans();
        if (!ignore) setPlans(data);
      } catch {
        if (!ignore) onFeedback("Error al cargar los planes", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, onFeedback]);

  const planModal = useFormModal<PlanDto>({
    fields: [
      { type: "text", name: "name", label: "Nombre", required: true, maxLength: 50 },
      {
        type: "text",
        name: "monthlyPrice",
        label: "Precio por mes ($)",
        helperText: "Las organizaciones que ya tienen el plan ven el precio nuevo; las de precio especial, no.",
        hidden: isTrial,
      },
      {
        type: "text",
        name: "trialDays",
        label: "Días de prueba",
        helperText: "Se aplica a las organizaciones que se den de alta desde ahora.",
        hidden: (v) => !isTrial(v),
      },
      {
        type: "row",
        label: "Límites. Vacío es sin límite.",
        fields: [
          { type: "text", name: "maxSpaces", label: "Espacios" },
          { type: "text", name: "maxResources", label: "Recursos" },
          { type: "text", name: "maxUsers", label: "Usuarios" },
        ],
      },
      ...PLAN_FEATURES.map((f) => ({ type: "checkbox" as const, name: f.key, label: f.label })),
      { type: "number", name: "sortOrder", label: "Orden", min: 0, max: 1000 },
      { type: "checkbox", name: "isActive", label: "Se ofrece a las organizaciones", hidden: (v) => v.isDemo === true },
    ],
    createTitle: "Plan",
    editTitle: "Editar plan",
    validate: validatePlan,
    onSubmit: async (values, _mode, original) => {
      if (!original) return;
      const trial = isTrial(values);
      await updatePlan(original.id, {
        name: String(values.name).trim(),
        monthlyPrice: trial ? 0 : (parseWholePesos(values.monthlyPrice) ?? 0),
        maxSpaces: parseLimit(values.maxSpaces),
        maxResources: parseLimit(values.maxResources),
        maxUsers: parseLimit(values.maxUsers),
        coworkingEnabled: Boolean(values.coworkingEnabled),
        checkinEnabled: Boolean(values.checkinEnabled),
        reportsEnabled: Boolean(values.reportsEnabled),
        trialDays: trial ? Number(String(values.trialDays).trim()) : null,
        sortOrder: Number(values.sortOrder),
        isActive: values.isDemo === true ? true : Boolean(values.isActive),
      });
      reload();
    },
    onFeedback,
    successMessages: { edit: "Plan actualizado" },
    errorMessages: { edit: "Error al actualizar el plan" },
  });

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Los límites y las funciones se aplican en el momento a todas las organizaciones con ese plan. Bajar un
          límite no borra nada: solo impide sumar más.
        </Typography>
        <Button
          variant="brand"
          onClick={reload}
          loading={loading}
          startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
        >
          Recargar
        </Button>
      </Stack>
      <TableContainer component={Paper}>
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
            <TableState loading={loading} isEmpty={plans.length === 0} columns={COLUMNS.length} emptyMessage="No hay planes" skeletonRows={3}>
              {plans.map((p) => (
                <TableRow key={p.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{planPriceText(p)}</TableCell>
                  <TableCell>{limitText(p.maxSpaces)}</TableCell>
                  <TableCell>{limitText(p.maxResources)}</TableCell>
                  <TableCell>{limitText(p.maxUsers)}</TableCell>
                  {PLAN_FEATURES.map((f) => (
                    <TableCell key={f.key}>
                      <StatusBadge label={p[f.key] ? "Sí" : "No"} />
                    </TableCell>
                  ))}
                  <TableCell>
                    <StatusBadge label={p.isActive ? "Activo" : "Inactivo"} />
                  </TableCell>
                  <TableCell>
                    <Button variant="outlined" onClick={() => planModal.open(toFormValues(p), p)}>
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableState>
          </TableBody>
        </Table>
      </TableContainer>

      {planModal.Modal}
    </Stack>
  );
}
