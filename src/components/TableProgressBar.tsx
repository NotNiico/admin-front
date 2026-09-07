import { Box, LinearProgress, TableCell, TableRow } from "@mui/material";

interface TableProgressBarProps {
  columns: number;
  active: boolean;
}

export default function TableProgressBar({ columns, active }: TableProgressBarProps) {
  return (
    <TableRow sx={{ "&:hover": { backgroundColor: "transparent" } }}>
      <TableCell colSpan={columns} sx={{ p: 0, border: 0 }}>
        <Box sx={{ height: 2 }}>{active && <LinearProgress sx={{ height: 2 }} />}</Box>
      </TableCell>
    </TableRow>
  );
}
