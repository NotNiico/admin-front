import { useState, type ReactNode } from "react";
import axios from "axios";
import type { FeedbackSeverity } from "./useSnackbar";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

type TextFieldDef = {
  type: "text";
  name: string;
  label: string;
  required?: boolean;
  maxLength?: number;
  multiline?: boolean;
  rows?: number;
  inputType?: "text" | "password";
  autoComplete?: string;
  helperText?: string;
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
  defaultValue?: string | number;
};

type AutocompleteFieldDef = {
  type: "autocomplete";
  name: string;
  label: string;
  required?: boolean;
  options: string[];
  defaultValue?: string;
};

type CustomFieldDef = {
  type: "custom";
  name: string;
  label?: string;
  defaultValue: string;
  render: (value: string, setValue: (next: string) => void) => ReactNode;
  validate?: (value: string) => string | undefined;
};

export type LeafFieldDef =
  | TextFieldDef
  | NumberFieldDef
  | CheckboxFieldDef
  | SelectFieldDef
  | AutocompleteFieldDef
  | CustomFieldDef;

type RowFieldDef = {
  type: "row";
  label?: string;
  fields: LeafFieldDef[];
  hidden?: (values: FormValues) => boolean;
};

export type FieldDef = (LeafFieldDef & { hidden?: (values: FormValues) => boolean }) | RowFieldDef;

export type FormValues = Record<string, string | number | boolean>;

export type FormFeedback = { message: string; severity: FeedbackSeverity };

export type FormModalOptions<TOriginal> = {
  fields: FieldDef[];
  createTitle: string;
  editTitle: string;
  onSubmit: (
    values: FormValues,
    mode: "create" | "edit",
    original?: TOriginal,
  ) => Promise<FormFeedback | void>;
  onFeedback?: (message: string, severity: FeedbackSeverity) => void;
  successMessages?: { create?: string; edit?: string };
  errorMessages?: { create?: string; edit?: string };
  validate?: (values: FormValues) => Record<string, string>;
};

function flatten(fields: FieldDef[]): LeafFieldDef[] {
  return fields.flatMap((f) => (f.type === "row" ? f.fields : [f]));
}

function visible(fields: FieldDef[], values: FormValues): FieldDef[] {
  return fields.filter((f) => !f.hidden?.(values));
}

function buildDefaults(fields: FieldDef[]): FormValues {
  return Object.fromEntries(
    flatten(fields).map((f) => {
      if (f.type === "number") return [f.name, f.min ?? 1];
      if (f.type === "checkbox") return [f.name, false];
      if (f.type === "select") return [f.name, f.defaultValue ?? f.options[0]?.value ?? ""];
      if (f.type === "autocomplete") return [f.name, f.defaultValue ?? ""];
      if (f.type === "custom") return [f.name, f.defaultValue];
      return [f.name, ""];
    }),
  );
}

function validateForm(
  fields: FieldDef[],
  values: FormValues,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of flatten(visible(fields, values))) {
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
    if (f.type === "autocomplete" && f.required && !String(val ?? "").trim())
      errors[f.name] = "Requerido";
    if (f.type === "custom") {
      const message = f.validate?.(String(val ?? ""));
      if (message) errors[f.name] = message;
    }
  }
  return errors;
}

function onlyVisible(
  fields: FieldDef[],
  values: FormValues,
  errors: Record<string, string>,
): Record<string, string> {
  const names = new Set(flatten(visible(fields, values)).map((f) => f.name));
  return Object.fromEntries(Object.entries(errors).filter(([name]) => names.has(name)));
}

function serverMessage(err: unknown): string | undefined {
  if (!axios.isAxiosError(err) || !err.response || err.response.status >= 500) return undefined;
  const message = err.response.data?.message;
  return typeof message === "string" && message.trim() ? message : undefined;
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
    validate,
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
    const errs = {
      ...validateForm(fields, formValues),
      ...onlyVisible(fields, formValues, validate?.(formValues) ?? {}),
    };
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    try {
      const feedback = await onSubmit(formValues, mode, original);
      if (feedback) onFeedback?.(feedback.message, feedback.severity);
      else
        onFeedback?.(
          mode === "create"
            ? (successMessages?.create ?? "Creado correctamente")
            : (successMessages?.edit ?? "Actualizado correctamente"),
          "success",
        );
      close();
    } catch (err) {
      onFeedback?.(
        serverMessage(err) ??
          (mode === "create"
            ? (errorMessages?.create ?? "Error al crear")
            : (errorMessages?.edit ?? "Error al actualizar")),
        "error",
      );
      setSaving(false);
    }
  };

  const hasChanges =
    JSON.stringify(formValues) !== JSON.stringify(initialValues);

  const renderField = (field: LeafFieldDef): ReactNode => {
    if (field.type === "text") {
      return (
        <TextField
          label={field.label}
          size="small"
          fullWidth
          value={String(formValues[field.name])}
          onChange={(e) => setField(field.name, e.target.value)}
          error={!!errors[field.name]}
          helperText={errors[field.name] || field.helperText}
          multiline={field.multiline}
          rows={field.rows}
          type={field.inputType}
          autoComplete={field.autoComplete}
          slotProps={{ htmlInput: { maxLength: field.maxLength } }}
        />
      );
    }
    if (field.type === "number") {
      return (
        <TextField
          label={field.label}
          size="small"
          type="number"
          fullWidth
          value={formValues[field.name] ?? ""}
          onChange={(e) => setField(field.name, parseFloat(e.target.value) || 0)}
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
          control={
            <Checkbox
              checked={Boolean(formValues[field.name])}
              onChange={(e) => setField(field.name, e.target.checked)}
              size="small"
            />
          }
          label={<Typography variant="body2">{field.label}</Typography>}
        />
      );
    }
    if (field.type === "select") {
      const labelId = `${field.name}-label`;
      return (
        <FormControl size="small" fullWidth error={!!errors[field.name]}>
          <InputLabel id={labelId}>{field.label}</InputLabel>
          <Select
            labelId={labelId}
            label={field.label}
            value={formValues[field.name] ?? ""}
            onChange={(e) => setField(field.name, e.target.value)}
          >
            {field.options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
          {errors[field.name] && <FormHelperText>{errors[field.name]}</FormHelperText>}
        </FormControl>
      );
    }
    if (field.type === "autocomplete") {
      const current = String(formValues[field.name] ?? "");
      const options =
        current && !field.options.includes(current)
          ? [current, ...field.options]
          : field.options;
      return (
        <Autocomplete
          size="small"
          fullWidth
          options={options}
          value={current || null}
          onChange={(_, value) => setField(field.name, value ?? "")}
          renderInput={(params) => (
            <TextField
              {...params}
              label={field.label}
              error={!!errors[field.name]}
              helperText={errors[field.name]}
            />
          )}
        />
      );
    }
    return (
      <Box>
        {field.label && (
          <Typography variant="fieldLabel" sx={{ mb: 1, display: "block" }}>
            {field.label}
          </Typography>
        )}
        {field.render(String(formValues[field.name] ?? ""), (next) =>
          setField(field.name, next),
        )}
        {errors[field.name] && <FormHelperText error>{errors[field.name]}</FormHelperText>}
      </Box>
    );
  };

  const Modal = (
    <Dialog open={isOpen} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === "create" ? createTitle : editTitle}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {visible(fields, formValues).map((field) => {
            if (field.type !== "row") {
              return <Box key={field.name}>{renderField(field)}</Box>;
            }
            const rowKey = field.fields.map((f) => f.name).join("+");
            return (
              <Box key={rowKey}>
                {field.label && (
                  <Typography variant="fieldLabel" sx={{ mb: 2, display: "block" }}>
                    {field.label}
                  </Typography>
                )}
                <Stack direction="row" spacing={2}>
                  {field.fields.map((child) => (
                    <Box key={child.name} sx={{ flex: 1, minWidth: 0 }}>
                      {renderField(child)}
                    </Box>
                  ))}
                </Stack>
              </Box>
            );
          })}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Cancelar</Button>
        <Button
          variant="contained"
          disabled={mode === "edit" && !hasChanges}
          loading={saving}
          onClick={handleSubmit}
        >
          {mode === "create" ? "Crear" : "Guardar"}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { open, Modal };
}
