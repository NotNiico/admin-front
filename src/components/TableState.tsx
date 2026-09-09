import { Button, Skeleton, Stack, TableCell, TableRow, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface TableStateProps {
  loading: boolean;
  isEmpty: boolean;
  /** Column count: drives the skeleton width and the empty row's colSpan. */
  columns: number;
  emptyMessage: string;
  isFiltered?: boolean;
  onClearFilters?: () => void;
  /** Placeholder rows drawn while loading. */
  skeletonRows?: number;
  /** The real rows, rendered once there is data. */
  children: ReactNode;
}

/**
 * The loading and empty states of a table body. Every table page rendered
 * these by hand.
 */
export default function TableState({
  loading,
  isEmpty,
  columns,
  emptyMessage,
  isFiltered = false,
  onClearFilters,
  skeletonRows = 5,
  children,
}: TableStateProps) {
  if (loading) {
    return Array.from({ length: skeletonRows }).map((_, row) => (
      <TableRow key={row}>
        {Array.from({ length: columns }).map((_, cell) => (
          <TableCell key={cell}>
            <Skeleton variant="text" />
          </TableCell>
        ))}
      </TableRow>
    ));
  }

  if (isEmpty) {
    return (
      <TableRow>
        <TableCell colSpan={columns}>
          <Stack sx={{ alignItems: "center", gap: 1.5, py: 4 }}>
            <Typography color="text.disabled">
              {isFiltered
                ? "Ningún resultado coincide con los filtros aplicados"
                : emptyMessage}
            </Typography>
            {isFiltered && onClearFilters && (
              <Button variant="outlined" onClick={onClearFilters}>
                Limpiar filtros
              </Button>
            )}
          </Stack>
        </TableCell>
      </TableRow>
    );
  }

  return <>{children}</>;
}
