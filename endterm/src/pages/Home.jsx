import { Link } from "react-router";
import { useCallback } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useMeta } from "../hooks/useMeta.js";
import { fetchCampaigns } from "../services/campaignsService.js";
import { CampaignCard } from "../components/campaigns/CampaignCard.jsx";
import { CardSkeletons } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";

const LATEST = { ordering: "-created_at", page: 1, pageSize: 6 };

export default function Home() {
  usePageTitle("Find bloggers for your brand");
  const { isAuthenticated, isBusiness } = useAuth();
  const { niches } = useMeta();
  const latest = useFetch(
    "campaigns?home",
    useCallback((signal) => fetchCampaigns(LATEST, signal), []),
  );

  return (
    <div className="page">
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">Influencer marketing for small business · Kazakhstan</p>
          <h1>
            Brands meet bloggers. <span className="accent">Deals happen.</span>
          </h1>
          <p className="lead">
            Businesses publish campaigns, bloggers apply with their price, both sides sign a contract,
            posts get approved — and every number is tracked.
          </p>
          <div className="hero__actions">
            <Link to="/campaigns" className="btn btn--primary btn--lg">
              Browse campaigns
            </Link>
            {!isAuthenticated && (
              <Link to="/signup" className="btn btn--ghost btn--lg">
                Create an account
              </Link>
            )}
            {isBusiness && (
              <Link to="/my-campaigns/new" className="btn btn--ghost btn--lg">
                Launch a campaign
              </Link>
            )}
          </div>
        </div>
        <ol className="hero__steps" aria-label="How it works">
          <li>
            <strong>1. Campaign</strong>
            <span>Brand sets the budget, platform and niche</span>
          </li>
          <li>
            <strong>2. Application</strong>
            <span>Bloggers apply with their price and pitch</span>
          </li>
          <li>
            <strong>3. Contract</strong>
            <span>Accepted → draft contract → agreed → in progress</span>
          </li>
          <li>
            <strong>4. Posts & reviews</strong>
            <span>Posts are approved, the deal closes, both sides rate</span>
          </li>
        </ol>
      </section>

      {niches.length > 0 && (
        <section className="section">
          <h2 className="section__title">Popular niches</h2>
          <div className="chips">
            {niches.map((niche) => (
              <Link key={niche.id} to={`/campaigns?niche=${niche.id}`} className="chip">
                {niche.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Fresh campaigns</h2>
          <Link to="/campaigns" className="link-arrow">
            See all →
          </Link>
        </div>
        {latest.error && !latest.data ? (
          <ErrorState error={latest.error} onRetry={latest.refetch} />
        ) : !latest.data ? (
          <CardSkeletons count={3} />
        ) : (
          <div className="grid grid--cards">
            {latest.data.results.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
