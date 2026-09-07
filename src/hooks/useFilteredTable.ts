import { useCallback, useEffect, useRef, useState } from "react";
import { useDebouncedValue } from "./useDebouncedValue";

const MIN_PROGRESS_MS = 400;

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface TableQuery<F extends string> {
  page: number;
  pageSize: number;
  search: string;
  filters: Record<F, string>;
}

interface UseFilteredTableOptions<T, F extends string> {
  pageSize: number;
  filters?: Record<F, string>;
  initialFilters?: Partial<Record<F, string>>;
  fetcher?: (query: TableQuery<F>) => Promise<PagedResult<T>>;
  onError?: (message: string) => void;
  errorMessage?: string;
}

export function useFilteredTable<T = never, F extends string = never>({
  pageSize,
  filters: neutral = {} as Record<F, string>,
  initialFilters,
  fetcher,
  onError,
  errorMessage = "Error al cargar los datos",
}: UseFilteredTableOptions<T, F>) {
  const [search, setSearchValue] = useState("");
  const [filters, setFilters] = useState({ ...neutral, ...initialFilters });
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());

  const setSearch = (value: string) => {
    setSearchValue(value);
    setPage(1);
  };

  const setFilter = (name: F) => (value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const isFiltered =
    search.trim() !== "" ||
    (Object.keys(neutral) as F[]).some((name) => filters[name] !== neutral[name]);

  const clearFilters = () => {
    setSearchValue("");
    setFilters(neutral);
    setPage(1);
  };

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

  const latest = useRef({ fetcher, onError });
  useEffect(() => {
    latest.current = { fetcher, onError };
  });

  useEffect(() => {
    const run = latest.current.fetcher;
    if (!run) return;
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const data = await run({ page, pageSize, search: debouncedSearch, filters });
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        if (data.items.length === 0 && page > 1) {
          setPage(page - 1);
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
  }, [page, pageSize, debouncedSearch, filters, reloadKey, errorMessage]);

  return {
    search,
    setSearch,
    filters,
    setFilter,
    isFiltered,
    clearFilters,
    page,
    setPage,
    paginate,
    rows,
    totalCount,
    loading,
    refreshing: fetching && !loading,
    reload,
  };
}
