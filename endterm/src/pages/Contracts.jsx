import { useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { fetchContracts } from "../services/contractsService.js";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { PlatformTag } from "../components/campaigns/PlatformTag.jsx";
import { Spinner } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { Pagination } from "../components/ui/Pagination.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { formatDate, formatMoney } from "../utils/format.js";

const TABS = ["", "draft", "agreed", "in_progress", "completed", "cancelled"];
const TAB_LABELS = { "": "All", draft: "Draft", agreed: "Agreed", in_progress: "In progress", completed: "Completed", cancelled: "Cancelled" };

export default function Contracts() {
  usePageTitle("Contracts");
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const page = Number(params.get("page")) || 1;
  const filters = { status, page, pageSize: 10, ordering: "-created_at" };

  const { data, loading, error, refetch, fromCache } = useFetch(
    `contracts?status=${status}&page=${page}`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useCallback((signal) => fetchContracts(filters, signal), [status, page]),
  );

  const go = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Contracts</h1>
          <p className="muted">Deals made from accepted applications.</p>
        </div>
      </header>
      <div className="toolbar card">
        <div className="tabs" role="tablist" aria-label="Status">
          {TABS.map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={status === tab} className={`tab${status === tab ? " tab--on" : ""}`} onClick={() => go({ status: tab, page: "" })}>
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>
      <CachedNotice show={fromCache} />
      {error && !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : !data ? (
        <Spinner />
      ) : data.results.length === 0 ? (
        <EmptyState icon="📝" title="No contracts" text="A contract appears when a business accepts an application." />
      ) : (
        <>
          <ul className={`rows${loading ? " is-stale" : ""}`}>
            {data.results.map((contract) => (
              <li key={contract.id}>
                <Link to={`/contracts/${contract.id}`} className="card row row--link">
                  <div className="row__main">
                    <div className="row__tags">
                      <PlatformTag platform={contract.campaign.platform} />
                      <StatusBadge status={contract.status} />
                      <span className="muted small">#{contract.id}</span>
                    </div>
                    <span className="row__title">{contract.campaign.title}</span>
                    <p className="muted small">
                      {contract.my_side === "business"
                        ? `Blogger: ${contract.blogger.full_name}${contract.blogger.nickname ? ` (@${contract.blogger.nickname})` : ""}`
                        : `Brand: ${contract.business.company_name || contract.business.full_name}`}
                    </p>
                  </div>
                  <div className="row__side">
                    <strong className="row__price">{formatMoney(contract.total_amount)}</strong>
                    <span className="muted small">deadline {formatDate(contract.deadline)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.total_pages} count={data.count} onPage={(p) => go({ page: p > 1 ? String(p) : "" })} />
        </>
      )}
    </div>
  );
}
