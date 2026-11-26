import { Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface ReportSectionProps {
  title: string;
  help?: string;
  children: ReactNode;
}

export default function ReportSection({ title, help, children }: ReportSectionProps) {
  return (
    <Paper sx={{ p: 2.5, height: 1 }}>
      <Typography variant="sectionLabel" color="text.secondary" component="h2">
        {title}
      </Typography>
      {help && (
        <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
          {help}
        </Typography>
      )}
      {children}
    </Paper>
  );
}
