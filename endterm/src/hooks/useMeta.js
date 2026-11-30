import { fetchMeta } from "../services/campaignsService.js";
import { useFetch } from "./useFetch.js";

// platforms, statuses, niches for filters and forms (cached for 10 minutes)
export function useMeta() {
  const { data, loading, error } = useFetch("meta", fetchMeta, { ttl: 10 * 60 * 1000 });
  return {
    platforms: data?.platforms || [],
    statuses: data?.statuses || [],
    niches: data?.niches || [],
    loading,
    error,
  };
}
