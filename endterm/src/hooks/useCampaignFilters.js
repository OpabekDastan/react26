import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useDebouncedValue } from "./useDebouncedValue.js";

export const PAGE_SIZES = [6, 12, 24, 48];
export const DEFAULT_ORDERING = "-created_at";
const DEFAULT_PAGE_SIZE = 12;

// names in the URL -> names in the filters object
const FILTER_KEYS = [
  "search",
  "niche",
  "platform",
  "status",
  "budgetMin",
  "budgetMax",
  "startFrom",
  "endTo",
  "city",
];

function readNumber(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

/**
 * Search, filters, sorting and pagination live in the URL (?search=&platform=&page=2...).
 * Refresh, back / forward and shared links keep the same list.
 */
export function useCampaignFilters({ defaultPageSize = DEFAULT_PAGE_SIZE } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const result = {};
    FILTER_KEYS.forEach((key) => {
      result[key] = searchParams.get(key) || "";
    });
    result.ordering = searchParams.get("ordering") || DEFAULT_ORDERING;
    result.page = readNumber(searchParams.get("page"), 1);
    const size = readNumber(searchParams.get("pageSize"), defaultPageSize);
    result.pageSize = PAGE_SIZES.includes(size) ? size : defaultPageSize;
    return result;
  }, [searchParams, defaultPageSize]);

  // the search box: typing changes local state at once, the URL only after the debounce
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(searchText, 450);

  // back / forward changed the URL -> show the same text in the box
  useEffect(() => {
    setSearchText(filters.search);
  }, [filters.search]);

  const update = useCallback(
    (changes, { resetPage = true } = {}) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === "" || value === null || value === undefined) next.delete(key);
            else next.set(key, String(value));
          });
          if (resetPage && !("page" in changes)) next.delete("page");
          if (next.get("ordering") === DEFAULT_ORDERING) next.delete("ordering");
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  // debounced text -> URL (only when it is really different: no duplicate requests)
  useEffect(() => {
    const value = debouncedSearch.trim();
    if (value !== filters.search) {
      update({ search: value });
    }
    // filters.search is read on purpose without being a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, update]);

  const setFilter = useCallback((name, value) => update({ [name]: value }), [update]);
  const setPage = useCallback((page) => update({ page: page > 1 ? page : "" }, { resetPage: false }), [update]);
  const setPageSize = useCallback((size) => update({ pageSize: size === DEFAULT_PAGE_SIZE ? "" : size }), [update]);
  const setOrdering = useCallback((ordering) => update({ ordering }), [update]);
  const reset = useCallback(() => {
    setSearchText("");
    setSearchParams({});
  }, [setSearchParams]);

  const activeCount = FILTER_KEYS.filter((key) => key !== "search" && filters[key]).length;

  return {
    filters,
    searchText,
    setSearchText,
    setFilter,
    setPage,
    setPageSize,
    setOrdering,
    reset,
    activeCount,
  };
}

// stable string key of the filters for useFetch / the cache
export function filtersKey(prefix, filters) {
  const params = new URLSearchParams();
  Object.keys(filters)
    .sort()
    .forEach((key) => {
      if (filters[key] !== "" && filters[key] !== undefined) params.set(key, filters[key]);
    });
  return `${prefix}?${params.toString()}`;
}
