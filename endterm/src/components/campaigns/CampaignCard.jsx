import { memo } from "react";
import { Link } from "react-router";
import { daysLeftLabel, formatMoney } from "../../utils/format.js";
import { PlatformTag } from "./PlatformTag.jsx";
import { SaveButton } from "./SaveButton.jsx";
import { StatusBadge } from "../ui/StatusBadge.jsx";

function CampaignCardBase({ campaign, showStatus = false, footer }) {
  return (
    <article className="card campaign-card">
      <Link to={`/campaigns/${campaign.id}`} className="campaign-card__link">
        <div className="campaign-card__top">
          <PlatformTag platform={campaign.platform} />
          {showStatus ? <StatusBadge status={campaign.status} /> : <SaveButton campaign={campaign} />}
        </div>
        <h3 className="campaign-card__title">{campaign.title}</h3>
        <p className="campaign-card__company">
          {campaign.company_name}
          {campaign.niche && <span className="dot-sep">{campaign.niche.name}</span>}
        </p>
        <p className="campaign-card__desc">{campaign.description}</p>
        <div className="campaign-card__meta">
          <span className="campaign-card__budget">{formatMoney(campaign.budget)}</span>
          <span className="muted">{daysLeftLabel(campaign.days_left)}</span>
        </div>
        <div className="campaign-card__foot">
          <span className="muted small">
            {campaign.applications_count ?? 0} application
            {campaign.applications_count === 1 ? "" : "s"}
          </span>
          <span className="link-arrow" aria-hidden="true">
            View →
          </span>
        </div>
      </Link>
      {footer}
    </article>
  );
}

// memo: a list re-renders often (typing, saving) but each card changes rarely
export const CampaignCard = memo(CampaignCardBase);
