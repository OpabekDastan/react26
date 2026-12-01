import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useToast } from "../hooks/useToast.js";
import * as campaigns from "../services/campaignsService.js";
import { createApplication } from "../services/collaborationsService.js";
import { invalidate } from "../services/queryCache.js";
import { PlatformTag } from "../components/campaigns/PlatformTag.jsx";
import { SaveButton } from "../components/campaigns/SaveButton.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { PageLoader } from "../components/ui/Loader.jsx";
import { ErrorState, InlineError } from "../components/ui/ErrorState.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { FormField } from "../components/ui/FormField.jsx";
import { PromptDialog } from "../components/ui/PromptDialog.jsx";
import { StatCard } from "../components/ui/StatCard.jsx";
import { daysLeftLabel, formatCompact, formatDate, formatMoney } from "../utils/format.js";
import { fieldErrorsFromApi, isValidId, NOT_FOUND_ERROR, validatePositiveNumber } from "../utils/validation.js";

function ApplyForm({ campaign }) {
  const toast = useToast();
  const [values, setValues] = useState({ offeredPrice: "", message: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    const price = validatePositiveNumber(values.offeredPrice, "Price");
    if (price) found.offeredPrice = price;
    else if (Number(values.offeredPrice) > Number(campaign.budget)) {
      found.offeredPrice = `The budget is ${formatMoney(campaign.budget)}`;
    }
    if (values.message.trim().length < 10) found.message = "Write at least a short pitch (10+ characters)";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    setFormError("");
    try {
      await createApplication({ campaign: campaign.id, ...values });
      toast.success("Application sent! The brand will answer soon.");
      invalidate("campaign:", "applications", "dashboard");
    } catch (error) {
      setErrors(fieldErrorsFromApi(error, { offered_price: "offeredPrice" }));
      setFormError(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Apply to this campaign</h2>
      <InlineError message={formError} />
      <FormField
        label="Your price, ₸"
        type="number"
        min="1"
        step="1000"
        inputMode="numeric"
        required
        value={values.offeredPrice}
        onChange={(event) => setValues((v) => ({ ...v, offeredPrice: event.target.value }))}
        error={errors.offeredPrice}
        hint={`Budget: ${formatMoney(campaign.budget)}`}
      />
      <FormField
        label="Message to the brand"
        as="textarea"
        rows={4}
        required
        value={values.message}
        onChange={(event) => setValues((v) => ({ ...v, message: event.target.value }))}
        error={errors.message}
        placeholder="Your audience, ideas for the content, examples…"
      />
      <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
        {sending ? "Sending…" : "Send application"}
      </button>
    </form>
  );
}

function OwnerPanel({ campaign }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const id = campaign.id;

  const stats = useFetch(`campaign:${id}:stats`, useCallback((s) => campaigns.fetchCampaignStats(id, s), [id]));
  const analytics = useFetch(`campaign:${id}:analytics`, useCallback((s) => campaigns.fetchCampaignAnalytics(id, s), [id]));
  const recommended = useFetch(
    campaign.status === "active" ? `campaign:${id}:recommended` : null,
    useCallback((s) => campaigns.fetchRecommendedBloggers(id, s), [id]),
  );

  const run = async (action, message, after) => {
    setBusy(true);
    try {
      await action();
      toast.success(message);
      invalidate("campaign", "mycampaigns", "dashboard");
      after?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
      setDialog(null);
    }
  };

  const s = stats.data;
  const a = analytics.data;

  return (
    <section className="owner-panel">
      <div className="toolbar card">
        <strong>Your campaign</strong>
        <div className="toolbar__actions">
          {campaign.status !== "closed" && (
            <Link to={`/my-campaigns/${id}/edit`} className="btn btn--ghost btn--sm">
              Edit
            </Link>
          )}
          {campaign.status === "draft" && (
            <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => setDialog("activate")}>
              Activate
            </button>
          )}
          {campaign.status === "active" && (
            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setDialog("close")}>
              Close
            </button>
          )}
          <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => setDialog("delete")}>
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid--stats">
        <StatCard label="Applications" value={s?.total ?? "…"} hint={s ? `${s.sent} waiting for you` : ""} to={`/applications?q=${encodeURIComponent(campaign.title)}`} icon="📨" />
        <StatCard label="Accepted" value={s?.accepted ?? "…"} tone="success" icon="🤝" />
        <StatCard label="Avg. offered price" value={s?.avg_offered_price ? formatMoney(s.avg_offered_price) : "—"} icon="💰" />
        <StatCard label="Spent" value={a ? formatMoney(a.spent) : "…"} hint={a?.cost_per_1000_views ? `CPM ${formatMoney(a.cost_per_1000_views)}` : "no views yet"} icon="📊" />
        <StatCard label="Views" value={a ? formatCompact(a.views) : "…"} hint={a?.engagement_rate != null ? `${a.engagement_rate}% engagement` : ""} icon="👀" />
        <StatCard label="Posts approved" value={a ? `${a.approved} / ${a.posts}` : "…"} icon="✅" />
      </div>

      {recommended.data?.length > 0 && (
        <div className="card">
          <h2>Recommended bloggers</h2>
          <p className="muted small">Same niche, price per post within your budget, not applied yet.</p>
          <ul className="people">
            {recommended.data.map((blogger) => (
              <li key={blogger.id} className="person">
                <span className="avatar" aria-hidden="true">
                  {blogger.nickname.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>@{blogger.nickname}</strong>
                  <span className="muted small">
                    {blogger.city} · {formatCompact(blogger.followers_total)} followers
                  </span>
                </div>
                <span className="person__price">{formatMoney(blogger.price_per_post)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PromptDialog
        open={dialog === "activate"}
        title="Activate the campaign?"
        text="It becomes visible to all bloggers and they can apply."
        confirmLabel="Activate"
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={() => run(() => campaigns.activateCampaign(id), "Campaign is live")}
      />
      <PromptDialog
        open={dialog === "close"}
        title="Close the campaign?"
        text="Nobody can apply any more. Waiting applications expire tonight."
        confirmLabel="Close campaign"
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={() => run(() => campaigns.closeCampaign(id), "Campaign closed")}
      />
      <PromptDialog
        open={dialog === "delete"}
        title="Delete the campaign?"
        text="It disappears from all lists. This cannot be undone from the app."
        confirmLabel="Delete"
        tone="danger"
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={() =>
          run(() => campaigns.deleteCampaign(id), "Campaign deleted", () => navigate("/my-campaigns", { replace: true }))
        }
      />
    </section>
  );
}

export default function CampaignDetails() {
  const { id } = useParams();
  const { isAuthenticated, isBlogger } = useAuth();
  const { data: campaign, loading, error, refetch, fromCache } = useFetch(
    isValidId(id) ? `campaign:${id}:${isAuthenticated ? "user" : "guest"}` : null,
    useCallback((signal) => campaigns.fetchCampaign(id, signal), [id]),
  );
  usePageTitle(campaign?.title || "Campaign");

  if (!isValidId(id)) return <div className="page"><ErrorState error={NOT_FOUND_ERROR} /></div>;
  if (error && !campaign) return <div className="page"><ErrorState error={error} onRetry={refetch} /></div>;
  if (loading && !campaign) return <PageLoader />;
  if (!campaign) return null;

  const business = campaign.business || {};
  const application = campaign.my_application;
  const canApply = isBlogger && campaign.status === "active" && !application;

  return (
    <div className="page">
      <nav className="breadcrumbs" aria-label="Breadcrumbs">
        <Link to="/campaigns">Campaigns</Link> <span aria-hidden="true">/</span> <span>{campaign.title}</span>
      </nav>
      <CachedNotice show={fromCache} />

      <div className="detail">
        <article className="detail__main">
          <div className="card">
            <div className="detail__tags">
              <PlatformTag platform={campaign.platform} />
              <StatusBadge status={campaign.status} />
              {campaign.niche && (
                <Link to={`/campaigns?niche=${campaign.niche.id}`} className="chip chip--sm">
                  {campaign.niche.name}
                </Link>
              )}
            </div>
            <h1 className="detail__title">{campaign.title}</h1>
            <p className="detail__desc">{campaign.description || "No description."}</p>
            <dl className="facts">
              <div>
                <dt>Budget</dt>
                <dd className="accent">{formatMoney(campaign.budget)}</dd>
              </div>
              <div>
                <dt>Dates</dt>
                <dd>
                  {formatDate(campaign.start_date)} – {formatDate(campaign.end_date)}
                </dd>
              </div>
              <div>
                <dt>Time left</dt>
                <dd>{daysLeftLabel(campaign.days_left)}</dd>
              </div>
              <div>
                <dt>Applications</dt>
                <dd>{campaign.applications_count}</dd>
              </div>
              <div>
                <dt>Saved by</dt>
                <dd>{campaign.saved_count} users</dd>
              </div>
            </dl>
            {!campaign.is_owner && <SaveButton campaign={campaign} withLabel />}
          </div>

          {isAuthenticated && campaign.is_owner && <OwnerPanel campaign={campaign} />}
        </article>

        <aside className="detail__side">
          <div className="card brand-card">
            <span className="avatar avatar--lg" aria-hidden="true">
              {(campaign.company_name || "?").slice(0, 1)}
            </span>
            <h2>{campaign.company_name}</h2>
            {business.city && <p className="muted">📍 {business.city}</p>}
            {business.description && <p className="small">{business.description}</p>}
            {business.website && (
              <a href={business.website} target="_blank" rel="noreferrer" className="small">
                {business.website.replace(/^https?:\/\//, "")}
              </a>
            )}
            {!campaign.is_owner && (
              <Link to={`/campaigns?search=${encodeURIComponent(campaign.company_name)}`} className="btn btn--ghost btn--sm">
                Other campaigns of this brand
              </Link>
            )}
          </div>

          {application && (
            <div className="card">
              <h2>Your application</h2>
              <p>
                <StatusBadge status={application.status} /> · {formatMoney(application.offered_price)}
              </p>
              <Link to="/applications" className="btn btn--ghost btn--sm">
                Manage applications
              </Link>
            </div>
          )}
          {canApply && <ApplyForm campaign={campaign} />}
          {!isAuthenticated && campaign.status === "active" && (
            <div className="card">
              <h2>Want this collaboration?</h2>
              <p className="muted small">Log in as a blogger to apply.</p>
              <Link to="/login" state={{ from: `/campaigns/${campaign.id}` }} className="btn btn--primary btn--block">
                Log in to apply
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
