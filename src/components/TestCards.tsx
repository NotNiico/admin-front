import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";

const TEST_CARDS = [
  { number: "4242 4242 4242 4242", brand: "Visa", result: "Aprobado" },
  { number: "5555 5555 5555 4444", brand: "Mastercard", result: "Aprobado" },
  { number: "4000 0000 0000 0002", brand: "Visa", result: "Rechazado: tarjeta rechazada" },
  { number: "4000 0000 0000 9995", brand: "Visa", result: "Rechazado: fondos insuficientes" },
  { number: "4000 0000 0000 0069", brand: "Visa", result: "Rechazado: tarjeta vencida" },
] as const;

export default function TestCards() {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Número</TableCell>
          <TableCell>Marca</TableCell>
          <TableCell>Resultado</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {TEST_CARDS.map((card) => (
          <TableRow key={card.number}>
            <TableCell sx={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{card.number}</TableCell>
            <TableCell sx={{ whiteSpace: "nowrap" }}>{card.brand}</TableCell>
            <TableCell>{card.result}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
