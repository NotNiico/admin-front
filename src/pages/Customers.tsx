import { useEffect, useState } from "react";
import {
  Box,
  Link,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import CoworkingDisabledAlert from "../components/CoworkingDisabledAlert";
import DetailDrawer, { type DetailSection } from "../components/DetailDrawer";
import FilterBar from "../components/FilterBar";
import ReservationDetailDrawer from "../components/ReservationDetailDrawer";
import SortableTableHead, { type TableColumn } from "../components/SortableTableHead";
import TableProgressBar from "../components/TableProgressBar";
import TableState from "../components/TableState";
import { useAuth } from "../context/auth";
import { useFilteredTable } from "../hooks/useFilteredTable";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import { useSnackbar } from "../hooks/useSnackbar";
import {
  getCustomer,
  getCustomers,
  type CustomerDto,
  type CustomerSortField,
} from "../services/customerEndpoints";
import type { ReservationDto } from "../services/reservationEndpoints";
import { formatPesos } from "../utils/coworkingRates";
import { formatDateTime } from "../utils/earnings";
import { RESERVATION_STATUS_LABELS, displayReservationStatus } from "../utils/reservationStatus";

const PAGE_SIZE = 10;
const TITLE = "Clientes";
const SUBTITLE = "Las personas que pagaron una reserva coworking en tu organización";

const COLUMNS: TableColumn[] = [
  { label: "Cliente" },
  { label: "Reservas" },
  { label: "Cobrado", sortKey: "collected" },
  { label: "Neto" },
  { label: "Última reserva", sortKey: "lastReservation" },
  { label: "Próxima reserva" },
];

const longDate = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).locale("es").format("D [de] MMMM [de] YYYY");

const slot = (r: ReservationDto, timeZone: string) => {
  const start = dayjs(r.startTime).tz(timeZone);
  const end = dayjs(r.endTime).tz(timeZone);
  return `${start.format("DD/MM/YYYY")} · ${start.format("HH:mm")} – ${end.format("HH:mm")}`;
};

const amountLabel = (r: ReservationDto) => {
  if (!r.payment) return null;
  const amount = formatPesos(r.payment.amount);
  return r.payment.status === "Refunded" ? `${amount} · Reembolsado` : amount;
};

function customerSections(c: CustomerDto, timeZone: string): DetailSection[] {
  return [
    {
      title: "Cliente",
      rows: [
        { label: "Nombre", value: c.fullName },
        { label: "Email", value: <Link href={`mailto:${c.email}`}>{c.email}</Link> },
        { label: "Cliente desde", value: longDate(c.customerSince, timeZone) },
      ],
    },
    {
      title: "Actividad",
      rows: [
        { label: "Reservas pagadas", value: c.reservations },
        { label: "Cobrado", value: formatPesos(c.collected) },
        { label: "Neto para la empresa", value: formatPesos(c.net) },
        { label: "Última reserva", value: c.lastReservationAt ? formatDateTime(c.lastReservationAt, timeZone) : null },
        { label: "Próxima reserva", value: c.nextReservationAt ? formatDateTime(c.nextReservationAt, timeZone) : null },
      ],
    },
  ];
}

export default function Customers() {
  const { user } = useAuth();

  if (!user?.organizationCoworkingEnabled) {
    return (
      <AdminLayout>
        <PageHeader title={TITLE} subtitle={SUBTITLE} />
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <CoworkingDisabledAlert />
        </Box>
      </AdminLayout>
    );
  }

  return <CustomerList />;
}

function CustomerList() {
  const snackbar = useSnackbar();
  const timeZone = useOrganizationTimeZone();
  const [selected, setSelected] = useState<CustomerDto | null>(null);
  const [reservations, setReservations] = useState<ReservationDto[] | null>(null);
  const [openReservation, setOpenReservation] = useState<ReservationDto | null>(null);

  const {
    rows: customers,
    totalCount,
    loading,
    refreshing,
    reload,
    search,
    setSearch,
    isFiltered,
    clearFilters,
    page,
    setPage,
    sort,
    setSort,
  } = useFilteredTable({
    pageSize: PAGE_SIZE,
    defaultSort: { field: "lastReservation", direction: "desc" },
    fetcher: (query) =>
      getCustomers({
        page: query.page,
        pageSize: query.pageSize,
        search: query.search || undefined,
        sortBy: query.sort?.field as CustomerSortField | undefined,
        sortDir: query.sort?.direction,
      }),
    onError: (message) => snackbar.show(message, "error"),
    errorMessage: "Error al cargar los clientes",
  });

  const selectedId = selected?.userId ?? null;
  const { show } = snackbar;

  const openCustomer = (c: CustomerDto) => {
    setReservations(null);
    setSelected(c);
  };

  useEffect(() => {
    if (selectedId === null) return;
    let ignore = false;

    getCustomer(selectedId)
      .then((detail) => {
        if (!ignore) setReservations(detail.reservations);
      })
      .catch(() => {
        if (!ignore) show("Error al cargar las reservas del cliente", "error");
      });

    return () => {
      ignore = true;
    };
  }, [selectedId, show]);

  return (
    <AdminLayout>
      <PageHeader title={TITLE} subtitle={SUBTITLE} />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por nombre o email..."
          onReload={reload}
          reloading={refreshing}
        />

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <SortableTableHead columns={COLUMNS} sort={sort} onSort={setSort} />
            <TableBody>
              <TableProgressBar columns={COLUMNS.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={customers.length === 0}
                columns={COLUMNS.length}
                emptyMessage="Todavía no hay clientes: aparecen cuando alguien paga una reserva coworking"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {customers.map((c) => (
                  <TableRow
                    key={c.userId}
                    hover
                    onClick={() => openCustomer(c)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>
                      <Stack>
                        <span>{c.fullName}</span>
                        <Typography variant="metaText" color="text.secondary">
                          {c.email}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{c.reservations}</TableCell>
                    <TableCell>{formatPesos(c.collected)}</TableCell>
                    <TableCell>{formatPesos(c.net)}</TableCell>
                    <TableCell>
                      {c.lastReservationAt ? (
                        formatDateTime(c.lastReservationAt, timeZone)
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {c.nextReservationAt ? (
                        formatDateTime(c.nextReservationAt, timeZone)
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableState>
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={totalCount}
            page={page - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </TableContainer>
      </Box>

      <DetailDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? ""}
        subtitle="Cliente coworking"
        sections={selected ? customerSections(selected, timeZone) : []}
      >
        <Typography variant="sectionLabel" sx={{ display: "block", mt: 3, mb: 1.5 }}>
          Reservas en tu organización
        </Typography>
        {reservations === null ? (
          <LinearProgress />
        ) : (
          <Paper>
            <List disablePadding>
              {reservations.map((r) => (
                <ListItemButton key={r.id} divider onClick={() => setOpenReservation(r)}>
                  <ListItemText
                    primary={
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                        <span>{r.targetName}</span>
                        <StatusBadge label={RESERVATION_STATUS_LABELS[displayReservationStatus(r)] ?? r.status} />
                      </Stack>
                    }
                    secondary={[slot(r, timeZone), amountLabel(r)].filter(Boolean).join(" · ")}
                  />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        )}
      </DetailDrawer>

      <ReservationDetailDrawer
        reservation={openReservation}
        timeZone={timeZone}
        onClose={() => setOpenReservation(null)}
      />

      {snackbar.Snackbar}
    </AdminLayout>
  );
}
