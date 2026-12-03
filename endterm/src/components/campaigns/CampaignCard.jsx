import { memo } from "react";
import { Link } from "react-router";
import { daysLeftLabel, formatMoney } from "../../utils/format.js";
import { PlatformTag } from "./PlatformTag.jsx";
import { SaveButton } from "./SaveButton.jsx";
import { StatusBadge } from "../ui/StatusBadge.jsx";

function CampaignCardBase({ campaign, showStatus = false, footer }) {
  const apps = campaign.applications_count ?? 0;
  return (
    <article className="card campaign-card">
      <Link to={`/campaigns/${campaign.id}`} className="campaign-card__link">
        <header className="campaign-card__top">
          <div>
            <h3 className="campaign-card__title">{campaign.title}</h3>
            <p className="campaign-card__company">
              {campaign.company_name}
              {campaign.niche && <span className="dot-sep">{campaign.niche.name}</span>}
            </p>
          </div>
          <span className="campaign-card__budget">{formatMoney(campaign.budget)}</span>
        </header>

        <div className="campaign-card__tags">
          <PlatformTag platform={campaign.platform} />
          {showStatus && <StatusBadge status={campaign.status} />}
        </div>

        <p className="campaign-card__desc">{campaign.description || "No description yet."}</p>

        <footer className="campaign-card__foot">
          <span className="campaign-card__facts">
            {daysLeftLabel(campaign.days_left)} · {apps} app{apps === 1 ? "" : "s"}
          </span>
          <span className="campaign-card__actions">
            {!showStatus && <SaveButton campaign={campaign} />}
            <span className="campaign-card__cta">View brief</span>
          </span>
        </footer>
      </Link>
      {footer}
    </article>
  );
}

// memo: a list re-renders often (typing, saving) but each card changes rarely
export const CampaignCard = memo(CampaignCardBase);
