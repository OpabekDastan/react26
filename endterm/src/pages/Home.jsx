import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useMeta } from "../hooks/useMeta.js";
import { fetchCampaigns } from "../services/campaignsService.js";
import { CampaignCard } from "../components/campaigns/CampaignCard.jsx";
import { PlatformTag } from "../components/campaigns/PlatformTag.jsx";
import { CardSkeletons } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { daysLeftLabel, formatMoney } from "../utils/format.js";

const STEPS = {
  business: [
    { title: "Publish a structured brief", text: "Set platform, niche, budget and dates. Get bloggers recommended by niche and price." },
    { title: "Accept an application", text: "Compare offered rates and pitches. Accepting one creates a draft contract automatically." },
    { title: "Agree and start", text: "Add contract lines, wait for the blogger to agree, then start the work." },
    { title: "Approve posts", text: "Check views, likes and comments, approve or request changes, complete and rate." },
  ],
  blogger: [
    { title: "Fill in your profile", text: "Nickname, price per post, niches and social accounts that brands will see." },
    { title: "Apply with your rate", text: "Search active campaigns by budget, platform and niche, save favorites, send a pitch." },
    { title: "Agree to the contract", text: "Check the lines, total and deadline of the draft before you agree." },
    { title: "Submit posts", text: "Add links with real numbers, get approval, and collect a 1–5 star rating." },
  ],
};

const LATEST = { ordering: "-created_at", page: 1, pageSize: 6 };

export default function Home() {
  usePageTitle("Brands meet bloggers");
  const { isAuthenticated, isBusiness } = useAuth();
  const { niches, platforms } = useMeta();
  const [role, setRole] = useState("business");
  const [platform, setPlatform] = useState("");

  // the tabs filter on the server: every platform is its own cached request
  const latest = useFetch(
    `campaigns?home&platform=${platform}`,
    useCallback((signal) => fetchCampaigns({ ...LATEST, platform }, signal), [platform]),
  );
  // the newest campaign of all platforms for the masthead card + the live count
  const top = useFetch(
    "campaigns?home-top",
    useCallback((signal) => fetchCampaigns({ ordering: "-budget", page: 1, pageSize: 1 }, signal), []),
  );
  const featured = top.data?.results?.[0];

  return (
    <div className="page">
      <section className="masthead">
        <div className="masthead__text">
          <div className="masthead__meta">
            <span className="badge badge--active">{top.data ? `${top.data.count} active briefs` : "Active briefs"}</span>
            <span className="eyebrow">Almaty · Astana · Shymkent · Remote</span>
          </div>
          <h1>
            Where brands and bloggers sign <em>structured</em> ad contracts.
          </h1>
          <p className="lead">
            Publish a campaign with a clear budget, or apply as a blogger with your own rate. Agree on a
            contract, approve the published posts and see real views and cost per 1000 views in one place.
          </p>
          <div className="masthead__actions">
            {isBusiness ? (
              <Link to="/my-campaigns/new" className="btn btn--primary btn--lg">Launch a campaign</Link>
            ) : !isAuthenticated ? (
              <Link to="/signup" className="btn btn--primary btn--lg">Create an account</Link>
            ) : (
              <Link to="/applications" className="btn btn--primary btn--lg">My applications</Link>
            )}
            <Link to="/campaigns" className="btn btn--ghost btn--lg">Browse campaigns</Link>
          </div>
          <div className="figures">
            <div>
              <span className="num">{top.data ? top.data.count : "—"}</span>
              <span>Active campaigns</span>
            </div>
            <div>
              <span className="num">{niches.length || "—"}</span>
              <span>Niches</span>
            </div>
            <div>
              <span className="num">{platforms.length || "—"}</span>
              <span>Platforms</span>
            </div>
          </div>
        </div>

        <aside className="ledger-card" aria-label="Biggest open brief">
          <div className="ledger-card__art">
            <strong>{featured ? "Biggest open brief right now" : "Briefs, applications, contracts"}</strong>
          </div>
          <div className="ledger-card__body">
            {featured ? (
              <>
                <div className="ledger-card__row">
                  <span className="eyebrow">
                    <span className="dot" aria-hidden="true" /> CAMPAIGN #{featured.id}
                  </span>
                  <span className="badge badge--active">{daysLeftLabel(featured.days_left)}</span>
                </div>
                <div className="ledger-card__row">
                  <div>
                    <Link to={`/campaigns/${featured.id}`} className="row__title">{featured.title}</Link>
                    <p className="muted small" style={{ margin: 0 }}>
                      {featured.company_name} · <PlatformTag platform={featured.platform} />
                    </p>
                  </div>
                  <span className="num accent">{formatMoney(featured.budget)}</span>
                </div>
              </>
            ) : (
              <p className="muted small">Loading the latest briefs…</p>
            )}
          </div>
        </aside>
      </section>

      <section className="section">
        <div className="band__head">
          <div>
            <h2 className="section__title">Open campaigns</h2>
            <p className="muted" style={{ margin: 0 }}>Fresh briefs from small and medium businesses.</p>
          </div>
          <div className="chips" role="tablist" aria-label="Filter by platform">
            {[{ value: "", label: "All platforms" }, ...platforms].map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={platform === item.value}
                className={`chip${platform === item.value ? " chip--on" : ""}`}
                onClick={() => setPlatform(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {latest.error && !latest.data ? (
          <ErrorState error={latest.error} onRetry={latest.refetch} />
        ) : !latest.data ? (
          <CardSkeletons count={3} />
        ) : (
          <div className={`grid grid--cards${latest.loading ? " is-stale" : ""}`}>
            {latest.data.results.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
        <Link to={platform ? `/campaigns?platform=${platform}` : "/campaigns"} className="link-arrow">
          All {latest.data?.count ?? ""} campaigns →
        </Link>
      </section>

      <section className="band" aria-labelledby="workflow-title">
        <div className="band__head">
          <div>
            <h2 id="workflow-title" className="section__title">From brief to approved post</h2>
            <p className="muted" style={{ margin: 0 }}>Every step between a business and a blogger is a record, not a chat.</p>
          </div>
          <div className="segmented" role="tablist" aria-label="Perspective">
            {[
              { value: "business", label: "For businesses" },
              { value: "blogger", label: "For bloggers" },
            ].map((item) => (
              <button key={item.value} type="button" role="tab" aria-selected={role === item.value} onClick={() => setRole(item.value)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <ol className="steps">
          {STEPS[role].map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </section>

      {niches.length > 0 && (
        <section className="section">
          <h2 className="section__title">Browse by niche</h2>
          <div className="chips">
            {niches.map((niche) => (
              <Link key={niche.id} to={`/campaigns?niche=${niche.id}`} className="chip">
                {niche.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
