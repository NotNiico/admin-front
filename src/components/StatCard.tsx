import { Paper, Typography } from "@mui/material";

interface StatCardProps {
  label: string;
  value: string;
  help?: string;
}

export default function StatCard({ label, value, help }: StatCardProps) {
  return (
    <Paper sx={{ p: 2.5, height: 1 }}>
      <Typography variant="sectionLabel" color="text.secondary" component="p">
        {label}
      </Typography>
      <Typography variant="h2" component="p" sx={{ mt: 1 }}>
        {value}
      </Typography>
      {help && (
        <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
          {help}
        </Typography>
      )}
    </Paper>
  );
}
