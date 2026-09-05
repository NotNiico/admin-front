import { Skeleton, TableCell, TableRow, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface TableStateProps {
  loading: boolean;
  isEmpty: boolean;
  /** Column count: drives the skeleton width and the empty row's colSpan. */
  columns: number;
  emptyMessage: string;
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
          <Typography color="text.disabled" sx={{ textAlign: "center", py: 4 }}>
            {emptyMessage}
          </Typography>
        </TableCell>
      </TableRow>
    );
  }

  return <>{children}</>;
}
