import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import * as service from "../services/collaborationsService.js";
import { invalidate } from "../services/queryCache.js";
import { useDebouncedValue } from "./useDebouncedValue.js";
import { useFetch } from "./useFetch.js";
import { useToast } from "./useToast.js";

/**
 * Applications (the secondary entity, full CRUD) for both roles:
 * - blogger: own applications -> edit price / message, withdraw, delete
 * - business: incoming applications -> accept (creates a contract) or reject
 * The status tab, search and page are kept in the URL.
 */
export function useApplications(role) {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);

  const status = searchParams.get("status") || "";
  const page = Number(searchParams.get("page")) || 1;
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");
  const search = useDebouncedValue(searchText.trim(), 400);

  const filters = useMemo(() => ({ status, page, search, pageSize: 10 }), [status, page, search]);
  const isBusiness = role === "business";
  const key = role ? `applications:${role}:${status}:${page}:${search}` : null;

  const fetcher = useCallback(
    (signal) =>
      isBusiness
        ? service.fetchIncomingApplications(filters, signal)
        : service.fetchMyApplications(filters, signal),
    [isBusiness, filters],
  );
  const { data, loading, error, refetch, fromCache } = useFetch(key, fetcher);

  const setStatus = useCallback(
    (value) => {
      const next = new URLSearchParams(searchParams);
      if (value) next.set("status", value);
      else next.delete("status");
      next.delete("page");
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const setPage = useCallback(
    (value) => {
      const next = new URLSearchParams(searchParams);
      if (value > 1) next.set("page", String(value));
      else next.delete("page");
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  // run an action, show feedback, reload every list that may have changed
  const run = useCallback(
    async (id, action, successMessage) => {
      setBusyId(id);
      try {
        const result = await action();
        toast.success(successMessage);
        invalidate("applications", "campaign", "dashboard", "contracts", "incoming");
        return result;
      } catch (actionError) {
        toast.error(actionError.message);
        throw actionError;
      } finally {
        setBusyId(null);
      }
    },
    [toast],
  );

  const actions = useMemo(
    () => ({
      update: (item, values) =>
        run(item.id, () => service.updateApplication(item.id, values), "Application updated"),
      withdraw: (item) =>
        run(item.id, () => service.withdrawApplication(item.id), "Application withdrawn"),
      remove: (item) => run(item.id, () => service.deleteApplication(item.id), "Application deleted"),
      accept: (item, comment) =>
        run(
          item.id,
          () => service.acceptApplication(item.id, comment),
          "Accepted — a draft contract was created",
        ),
      reject: (item, comment) =>
        run(item.id, () => service.rejectApplication(item.id, comment), "Application rejected"),
    }),
    [run],
  );

  return {
    items: data?.results || [],
    count: data?.count || 0,
    totalPages: data?.total_pages || 1,
    page,
    status,
    searchText,
    setSearchText,
    setStatus,
    setPage,
    loading,
    error,
    fromCache,
    refetch,
    busyId,
    actions,
  };
}
