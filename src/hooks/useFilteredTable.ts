import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebouncedValue } from "./useDebouncedValue";

/** Piso de duracion del indicador de carga: sin esto una respuesta de 15 ms no se ve. */
export const MIN_PROGRESS_MS = 400;

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export type SortDirection = "asc" | "desc";

export interface TableSort {
  field: string;
  direction: SortDirection;
}

export interface TableQuery<F extends string> {
  page: number;
  pageSize: number;
  search: string;
  filters: Record<F, string>;
  sort: TableSort | null;
}

interface UseFilteredTableOptions<T, F extends string> {
  pageSize: number;
  filters?: Record<F, string>;
  initialFilters?: Partial<Record<F, string>>;
  defaultSort?: TableSort | null;
  fetcher?: (query: TableQuery<F>) => Promise<PagedResult<T>>;
  onError?: (message: string) => void;
  errorMessage?: string;
}

export function useFilteredTable<T = never, F extends string = never>({
  pageSize,
  filters: neutral = {} as Record<F, string>,
  initialFilters,
  defaultSort = null,
  fetcher,
  onError,
  errorMessage = "Error al cargar los datos",
}: UseFilteredTableOptions<T, F>) {
  const [params, setParams] = useSearchParams();

  const filterNames = Object.keys(neutral) as F[];
  const onFirstVisit = { ...neutral, ...initialFilters } as Record<F, string>;

  const search = params.get("search") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const debouncedSearch = useDebouncedValue(search.trim());

  const filtersKey = JSON.stringify(
    Object.fromEntries(
      filterNames.map((name) => [name, params.get(name) ?? onFirstVisit[name]]),
    ),
  );
  const filters = useMemo(() => JSON.parse(filtersKey) as Record<F, string>, [filtersKey]);

  const sortField = params.get("sortBy");
  const sortDirection: SortDirection = params.get("sortDir") === "desc" ? "desc" : "asc";
  const defaultField = defaultSort?.field ?? null;
  const defaultDirection = defaultSort?.direction ?? null;
  const sort = useMemo<TableSort | null>(() => {
    if (sortField) return { field: sortField, direction: sortDirection };
    return defaultField && defaultDirection ? { field: defaultField, direction: defaultDirection } : null;
  }, [sortField, sortDirection, defaultField, defaultDirection]);

  const patch = (changes: Record<string, string | number | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          const omitWhen =
            key === "page" ? "1" : key === "search" ? "" : onFirstVisit[key as F];
          if (value === null || String(value) === omitWhen) next.delete(key);
          else next.set(key, String(value));
        }
        return next;
      },
      { replace: true },
    );

  const setSort = (field: string) => {
    if (!defaultField && sort?.field === field && sort.direction === "desc") {
      patch({ sortBy: null, sortDir: null, page: 1 });
      return;
    }
    const direction: SortDirection =
      sort?.field === field ? (sort.direction === "asc" ? "desc" : "asc") : "asc";
    const isDefault = field === defaultField && direction === defaultDirection;
    patch({
      sortBy: isDefault ? null : field,
      sortDir: isDefault ? null : direction,
      page: 1,
    });
  };

  const setSearch = (value: string) => patch({ search: value, page: 1 });
  const setFilter = (name: F) => (value: string) => patch({ [name]: value, page: 1 });
  const setPage = (value: number) => patch({ page: value });
  const clearFilters = () => patch({ search: "", page: 1, ...neutral });

  const isFiltered =
    search.trim() !== "" || filterNames.some((name) => filters[name] !== neutral[name]);

  const paginate = <U>(items: U[]) => {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const current = Math.min(page, totalPages);
    return {
      page: current,
      rows: items.slice((current - 1) * pageSize, current * pageSize),
    };
  };

  const [rows, setRows] = useState<T[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(fetcher !== undefined);
  const [fetching, setFetching] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const latest = useRef({ fetcher, onError, setPage });
  useEffect(() => {
    latest.current = { fetcher, onError, setPage };
  });

  useEffect(() => {
    const run = latest.current.fetcher;
    if (!run) return;
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const data = await run({ page, pageSize, search: debouncedSearch, filters, sort });
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        if (data.items.length === 0 && page > 1) {
          latest.current.setPage(page - 1);
          return;
        }
        setRows(data.items);
        setTotalCount(data.totalCount);
      } catch {
        if (!ignore) latest.current.onError?.(errorMessage);
      } finally {
        if (!ignore) {
          setLoading(false);
          setFetching(false);
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [page, pageSize, debouncedSearch, filters, sort, reloadKey, errorMessage]);

  return {
    search,
    setSearch,
    filters,
    setFilter,
    isFiltered,
    clearFilters,
    page,
    setPage,
    sort,
    setSort,
    paginate,
    rows,
    totalCount,
    loading,
    refreshing: fetching && !loading,
    reload,
  };
}
