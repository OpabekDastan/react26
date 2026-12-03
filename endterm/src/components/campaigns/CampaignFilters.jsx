import { useMeta } from "../../hooks/useMeta.js";

const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest first" },
  { value: "created_at", label: "Oldest first" },
  { value: "-budget", label: "Budget: high → low" },
  { value: "budget", label: "Budget: low → high" },
  { value: "end_date", label: "Ending soon" },
  { value: "-start_date", label: "Start date: latest" },
  { value: "title", label: "Title A → Z" },
];

const CITIES = ["Almaty", "Astana", "Shymkent", "Karaganda", "Aktobe", "Atyrau", "Taraz"];

export function CampaignFilters({ state, showStatus = false }) {
  const { platforms, niches, statuses } = useMeta();
  const { filters, searchText, setSearchText, setFilter, setOrdering, reset, activeCount } = state;

  return (
    <section className="filters card" aria-label="Search and filters">
      <div className="filters__search">
        <label htmlFor="campaign-search" className="sr-only">
          Search campaigns
        </label>
        <svg className="filters__search-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="campaign-search"
          type="search"
          placeholder="Search by title, brand, niche…"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="filters__grid">
        <label className="filter">
          <span>Platform</span>
          <select value={filters.platform} onChange={(event) => setFilter("platform", event.target.value)}>
            <option value="">All platforms</option>
            {platforms.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span>Niche</span>
          <select value={filters.niche} onChange={(event) => setFilter("niche", event.target.value)}>
            <option value="">All niches</option>
            {niches.map((niche) => (
              <option key={niche.id} value={niche.id}>
                {niche.name}
              </option>
            ))}
          </select>
        </label>

        {showStatus && (
          <label className="filter">
            <span>Status</span>
            <select value={filters.status} onChange={(event) => setFilter("status", event.target.value)}>
              <option value="">Any status</option>
              {statuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="filter">
          <span>City of brand</span>
          <select value={filters.city} onChange={(event) => setFilter("city", event.target.value)}>
            <option value="">Any city</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <div className="filter filter--range">
          <span id="budget-label">Budget, ₸</span>
          <div className="range" role="group" aria-labelledby="budget-label">
            <input
              type="number"
              min="0"
              step="10000"
              inputMode="numeric"
              placeholder="from"
              aria-label="Budget from"
              value={filters.budgetMin}
              onChange={(event) => setFilter("budgetMin", event.target.value)}
            />
            <input
              type="number"
              min="0"
              step="10000"
              inputMode="numeric"
              placeholder="to"
              aria-label="Budget to"
              value={filters.budgetMax}
              onChange={(event) => setFilter("budgetMax", event.target.value)}
            />
          </div>
        </div>

        <div className="filter filter--range">
          <span id="dates-label">Dates</span>
          <div className="range" role="group" aria-labelledby="dates-label">
            <input
              type="date"
              aria-label="Starts from"
              value={filters.startFrom}
              onChange={(event) => setFilter("startFrom", event.target.value)}
            />
            <input
              type="date"
              aria-label="Ends before"
              value={filters.endTo}
              onChange={(event) => setFilter("endTo", event.target.value)}
            />
          </div>
        </div>

        <label className="filter">
          <span>Sort by</span>
          <select value={filters.ordering} onChange={(event) => setOrdering(event.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {(activeCount > 0 || filters.search) && (
        <div className="filters__footer">
          <span className="muted small">
            {activeCount} filter{activeCount === 1 ? "" : "s"} active
          </span>
          <button type="button" className="btn btn--link" onClick={reset}>
            Clear all
          </button>
        </div>
      )}
    </section>
  );
}
