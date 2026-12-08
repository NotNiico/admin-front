import { Box, TextField, Typography } from "@mui/material";
import type { ChangeEvent, KeyboardEvent } from "react";

interface LabeledFieldProps {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  type?: "text" | "password" | "email";
  placeholder?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  error?: string;
}

export default function LabeledField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  onKeyDown,
  error,
}: LabeledFieldProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="fieldLabel" sx={{ mb: 1, display: "block" }}>
        {label}
      </Typography>
      <TextField
        fullWidth
        size="small"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        error={!!error}
        helperText={error}
      />
    </Box>
  );
}
