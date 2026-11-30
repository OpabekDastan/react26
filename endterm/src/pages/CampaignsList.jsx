import { useCallback } from "react";
import { useCampaignFilters, filtersKey, PAGE_SIZES } from "../hooks/useCampaignFilters.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { fetchCampaigns } from "../services/campaignsService.js";
import { CampaignFilters } from "../components/campaigns/CampaignFilters.jsx";
import { CampaignCard } from "../components/campaigns/CampaignCard.jsx";
import { CardSkeletons, Spinner } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { Pagination } from "../components/ui/Pagination.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";

export default function CampaignsList() {
  usePageTitle("Campaigns");
  const state = useCampaignFilters();
  const { filters } = state;

  // the key changes with every filter -> useFetch aborts the old request and ignores late answers
  const key = filtersKey("campaigns", filters);
  const { data, loading, error, refetch, fromCache } = useFetch(
    key,
    useCallback((signal) => fetchCampaigns(filters, signal), [filters]),
  );

  const results = data?.results || [];

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Campaigns</h1>
          <p className="muted">Active campaigns of brands looking for bloggers.</p>
        </div>
        {loading && data && <Spinner inline label="Updating results" />}
      </header>

      <CampaignFilters state={state} />
      <CachedNotice show={fromCache} />

      {error && !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <CardSkeletons count={filters.pageSize > 6 ? 6 : filters.pageSize} />
      ) : results.length === 0 ? (
        <EmptyState icon="🔍" title="No campaigns match" text="Try another search or remove some filters.">
          <button type="button" className="btn btn--primary" onClick={state.reset}>
            Clear filters
          </button>
        </EmptyState>
      ) : (
        <>
          <div className={`grid grid--cards${loading ? " is-stale" : ""}`} aria-busy={loading}>
            {results.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.total_pages}
            count={data.count}
            onPage={state.setPage}
            pageSize={filters.pageSize}
            pageSizes={PAGE_SIZES}
            onPageSize={state.setPageSize}
          />
        </>
      )}
    </div>
  );
}
