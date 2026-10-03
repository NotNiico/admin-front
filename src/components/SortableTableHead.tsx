import { TableCell, TableHead, TableRow, TableSortLabel } from "@mui/material";
import type { TableSort } from "../hooks/useFilteredTable";

export interface TableColumn {
  label: string;
  sortKey?: string;
}

interface SortableTableHeadProps {
  columns: TableColumn[];
  sort: TableSort | null;
  onSort: (field: string) => void;
}

export default function SortableTableHead({ columns, sort, onSort }: SortableTableHeadProps) {
  return (
    <TableHead>
      <TableRow>
        {columns.map(({ label, sortKey }) => {
          if (!sortKey) return <TableCell key={label}>{label}</TableCell>;
          const active = sort?.field === sortKey;
          return (
            <TableCell key={label} sortDirection={active ? sort.direction : false}>
              <TableSortLabel
                active={active}
                direction={active ? sort.direction : "asc"}
                onClick={() => onSort(sortKey)}
              >
                {label}
              </TableSortLabel>
            </TableCell>
          );
        })}
      </TableRow>
    </TableHead>
  );
}
