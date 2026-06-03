import { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";

type TextFieldDef = {
  type: "text";
  name: string;
  label: string;
  required?: boolean;
  maxLength?: number;
  multiline?: boolean;
  rows?: number;
};

type NumberFieldDef = {
  type: "number";
  name: string;
  label: string;
  required?: boolean;
  min?: number;
  max?: number;
};

type CheckboxFieldDef = {
  type: "checkbox";
  name: string;
  label: string;
};

type SelectFieldDef = {
  type: "select";
  name: string;
  label: string;
  required?: boolean;
  options: { value: string | number; label: string }[];
};

export type FieldDef =
  | TextFieldDef
  | NumberFieldDef
  | CheckboxFieldDef
  | SelectFieldDef;

export type FormValues = Record<string, string | number | boolean>;

export type FormModalOptions<TOriginal> = {
  fields: FieldDef[];
  createTitle: string;
  editTitle: string;
  onSubmit: (
    values: FormValues,
    mode: "create" | "edit",
    original?: TOriginal,
  ) => Promise<void>;
  onFeedback?: (message: string, severity: "success" | "error") => void;
  successMessages?: { create?: string; edit?: string };
  errorMessages?: { create?: string; edit?: string };
};

function buildDefaults(fields: FieldDef[]): FormValues {
  return Object.fromEntries(
    fields.map((f) => {
      if (f.type === "number") return [f.name, f.min ?? 1];
      if (f.type === "checkbox") return [f.name, false];
      if (f.type === "select") return [f.name, f.options[0]?.value ?? ""];
      return [f.name, ""];
    }),
  );
}

function validateForm(
  fields: FieldDef[],
  values: FormValues,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const val = values[f.name];
    if (f.type === "text") {
      if (f.required && !String(val).trim()) errors[f.name] = "Requerido";
      else if (f.maxLength && String(val).length > f.maxLength)
        errors[f.name] = `Máximo ${f.maxLength} caracteres`;
    }
    if (f.type === "number") {
      const n = Number(val);
      if (f.required && isNaN(n)) errors[f.name] = "Requerido";
      else if (f.min !== undefined && n < f.min)
        errors[f.name] = `Mínimo ${f.min}`;
      else if (f.max !== undefined && n > f.max)
        errors[f.name] = `Máximo ${f.max.toLocaleString("es-AR")}`;
    }
    if (f.type === "select" && f.required && !val) errors[f.name] = "Requerido";
  }
  return errors;
}

export function useFormModal<TOriginal>(options: FormModalOptions<TOriginal>) {
  const {
    fields,
    createTitle,
    editTitle,
    onSubmit,
    onFeedback,
    successMessages,
    errorMessages,
  } = options;

  const defaults = buildDefaults(fields);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [formValues, setFormValues] = useState(defaults);
  const [initialValues, setInitialValues] = useState(defaults);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [original, setOriginal] = useState<TOriginal | undefined>(undefined);

  const open = (values?: FormValues, orig?: TOriginal) => {
    const init = values ? { ...defaults, ...values } : { ...defaults };
    setFormValues(init);
    setInitialValues(init);
    setErrors({});
    setOriginal(orig);
    setMode(values !== undefined ? "edit" : "create");
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setSaving(false);
  };

  const setField = (name: string, value: string | number | boolean) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    const errs = validateForm(fields, formValues);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(formValues, mode, original);
      onFeedback?.(
        mode === "create"
          ? (successMessages?.create ?? "Creado correctamente")
          : (successMessages?.edit ?? "Actualizado correctamente"),
        "success",
      );
      close();
    } catch {
      onFeedback?.(
        mode === "create"
          ? (errorMessages?.create ?? "Error al crear")
          : (errorMessages?.edit ?? "Error al actualizar"),
        "error",
      );
      setSaving(false);
    }
  };

  const hasChanges =
    JSON.stringify(formValues) !== JSON.stringify(initialValues);

  const Modal = (
    <Dialog open={isOpen} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>
        {mode === "create" ? createTitle : editTitle}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {fields.map((field) => {
            if (field.type === "text") {
              return (
                <TextField
                  key={field.name}
                  label={field.label}
                  size="small"
                  fullWidth
                  value={String(formValues[field.name])}
                  onChange={(e) => setField(field.name, e.target.value)}
                  error={!!errors[field.name]}
                  helperText={errors[field.name]}
                  multiline={field.multiline}
                  rows={field.rows}
                  slotProps={{ htmlInput: { maxLength: field.maxLength } }}
                />
              );
            }
            if (field.type === "number") {
              return (
                <TextField
                  key={field.name}
                  label={field.label}
                  size="small"
                  type="number"
                  fullWidth
                  value={formValues[field.name] ?? ""}
                  onChange={(e) =>
                    setField(field.name, parseFloat(e.target.value) || 0)
                  }
                  error={!!errors[field.name]}
                  helperText={
                    errors[field.name] ||
                    (field.min !== undefined && field.max !== undefined
                      ? `Entre ${field.min} y ${field.max.toLocaleString("es-AR")}`
                      : undefined)
                  }
                  slotProps={{ htmlInput: { min: field.min, max: field.max } }}
                />
              );
            }
            if (field.type === "checkbox") {
              return (
                <FormControlLabel
                  key={field.name}
                  control={
                    <Checkbox
                      checked={Boolean(formValues[field.name])}
                      onChange={(e) => setField(field.name, e.target.checked)}
                      size="small"
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: 13 }}>{field.label}</Typography>
                  }
                />
              );
            }
            if (field.type === "select") {
              return (
                <FormControl
                  key={field.name}
                  size="small"
                  fullWidth
                  error={!!errors[field.name]}
                >
                  <Select
                    value={formValues[field.name] ?? ""}
                    onChange={(e) => setField(field.name, e.target.value)}
                    displayEmpty
                  >
                    {field.options.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors[field.name] && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ mt: 1, ml: 2 }}
                    >
                      {errors[field.name]}
                    </Typography>
                  )}
                </FormControl>
              );
            }
            return null;
          })}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button size="small" onClick={close}>
          Cancelar
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={saving || (mode === "edit" && !hasChanges)}
          onClick={handleSubmit}
          startIcon={saving ? <CircularProgress size={14} /> : null}
        >
          {mode === "create" ? "Crear" : "Guardar"}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { open, Modal };
}
