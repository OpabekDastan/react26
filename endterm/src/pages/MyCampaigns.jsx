import { useCallback } from "react";
import { Link } from "react-router";
import { filtersKey, PAGE_SIZES, useCampaignFilters } from "../hooks/useCampaignFilters.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { fetchMyCampaigns } from "../services/campaignsService.js";
import { CampaignFilters } from "../components/campaigns/CampaignFilters.jsx";
import { CampaignCard } from "../components/campaigns/CampaignCard.jsx";
import { CardSkeletons } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { Pagination } from "../components/ui/Pagination.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";

export default function MyCampaigns() {
  usePageTitle("My campaigns");
  const state = useCampaignFilters();
  const { filters } = state;
  const { data, loading, error, refetch, fromCache } = useFetch(
    filtersKey("mycampaigns", filters),
    useCallback((signal) => fetchMyCampaigns(filters, signal), [filters]),
  );

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>My campaigns</h1>
          <p className="muted">Drafts, active and closed campaigns of your brand.</p>
        </div>
        <Link to="/my-campaigns/new" className="btn btn--primary">
          + New campaign
        </Link>
      </header>
      <CampaignFilters state={state} showStatus />
      <CachedNotice show={fromCache} />
      {error && !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <CardSkeletons />
      ) : data.results.length === 0 ? (
        <EmptyState icon="📣" title="No campaigns yet" text="Create a campaign and bloggers will start applying.">
          <Link to="/my-campaigns/new" className="btn btn--primary">
            Create a campaign
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className={`grid grid--cards${loading ? " is-stale" : ""}`}>
            {data.results.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} showStatus />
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
