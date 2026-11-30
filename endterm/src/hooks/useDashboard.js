import { useMemo } from "react";
import { fetchDashboard } from "../services/campaignsService.js";
import { useFetch } from "./useFetch.js";

const STATUS_ORDER = ["sent", "accepted", "rejected", "withdrawn", "expired"];

/** Numbers of the dashboard: loaded once, derived values calculated with useMemo. */
export function useDashboard() {
  const { data, loading, error, refetch, fromCache } = useFetch("dashboard", fetchDashboard);

  const derived = useMemo(() => {
    if (!data) return null;
    const { personal, market } = data;
    const applications = [...(personal.applications_by_status || [])].sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    );
    const applicationsTotal = applications.reduce((sum, row) => sum + row.count, 0);
    const avgBudget = Number(market.avg_budget || 0);
    const marketBudget = Number(market.total_budget || 0);
    const topNiche = market.by_niche?.[0] || null;
    const responseRate =
      personal.role === "business" && personal.applications_total
        ? Math.round(
            ((personal.applications_total - personal.applications_pending) /
              personal.applications_total) *
              100,
          )
        : null;
    const engagement = personal.views_total
      ? Math.round((personal.likes_total / personal.views_total) * 1000) / 10
      : null;
    return { applications, applicationsTotal, avgBudget, marketBudget, topNiche, responseRate, engagement };
  }, [data]);

  return { data, derived, loading, error, refetch, fromCache };
}
