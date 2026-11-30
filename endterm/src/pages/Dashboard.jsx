import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useDashboard } from "../hooks/useDashboard.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { StatCard } from "../components/ui/StatCard.jsx";
import { BarList } from "../components/ui/BarList.jsx";
import { PageLoader } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { formatCompact, formatMoney, PLATFORM_LABELS, statusLabel } from "../utils/format.js";

const TONES = { sent: "warn", accepted: "success", rejected: "danger", draft: "muted", active: "success", closed: "muted" };

export default function Dashboard() {
  usePageTitle("Dashboard");
  const { user } = useAuth();
  const { data, derived, error, refetch, fromCache } = useDashboard();

  if (error && !data) return <div className="page"><ErrorState error={error} onRetry={refetch} /></div>;
  if (!data) return <PageLoader />;

  const { personal: p, market: m } = data;
  const isBusiness = p.role === "business";

  const applicationRows = derived.applications.map((row) => ({
    key: row.status,
    label: statusLabel(row.status),
    value: row.count,
    tone: TONES[row.status],
    to: `/applications?status=${row.status}`,
  }));
  const platformRows = m.by_platform.map((row) => ({
    key: row.platform,
    label: PLATFORM_LABELS[row.platform] || row.platform,
    value: row.count,
    to: `/campaigns?platform=${row.platform}`,
  }));
  const nicheRows = m.by_niche.map((row) => ({
    key: row.niche_id,
    label: row.niche,
    value: Number(row.budget),
    to: `/campaigns?niche=${row.niche_id}`,
  }));
  const campaignStatusRows = (p.campaigns_by_status || []).map((row) => ({
    key: row.status,
    label: statusLabel(row.status),
    value: row.count,
    tone: TONES[row.status],
    to: `/my-campaigns?status=${row.status}`,
  }));

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>Hi, {user?.full_name?.split(" ")[0] || "there"} 👋</h1>
          <p className="muted">{isBusiness ? "Your campaigns and the market at a glance." : "Your applications, deals and earnings."}</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={refetch}>↻ Refresh</button>
      </header>
      <CachedNotice show={fromCache} />

      {isBusiness ? (
        <div className="grid grid--stats">
          <StatCard label="Active campaigns" value={p.campaigns_active} hint={`${p.campaigns_total} in total`} to="/my-campaigns?status=active" icon="📣" />
          <StatCard label="Waiting applications" value={p.applications_pending} hint={`${p.applications_total} received`} tone="warn" to="/applications?status=sent" icon="📨" />
          <StatCard label="Running contracts" value={p.contracts_active} to="/contracts?status=in_progress" icon="📝" />
          <StatCard label="Spent" value={formatMoney(p.spent)} hint={`of ${formatMoney(p.budget_total)} budgets`} icon="💸" />
          <StatCard label="Views of posts" value={formatCompact(p.views_total)} hint={derived.engagement != null ? `${derived.engagement}% like rate` : ""} icon="👀" />
          <StatCard label="Answered" value={derived.responseRate != null ? `${derived.responseRate}%` : "—"} hint="of applications" icon="⚡" />
        </div>
      ) : (
        <div className="grid grid--stats">
          <StatCard label="Applications" value={p.applications_total} hint={`${p.applications_pending} waiting`} to="/applications" icon="📨" />
          <StatCard label="Acceptance rate" value={p.acceptance_rate != null ? `${p.acceptance_rate}%` : "—"} tone="success" to="/applications?status=accepted" icon="🤝" />
          <StatCard label="Active contracts" value={p.contracts_active} hint={`${formatMoney(p.expected)} expected`} to="/contracts?status=in_progress" icon="📝" />
          <StatCard label="Earned" value={formatMoney(p.earned)} to="/contracts?status=completed" icon="💰" />
          <StatCard label="Views of my posts" value={formatCompact(p.views_total)} hint={`${p.posts_total} posts`} icon="👀" />
          <StatCard label="Rating" value={p.avg_rating ? `${Number(p.avg_rating).toFixed(1)} ★` : "—"} icon="⭐" />
        </div>
      )}

      <div className="grid grid--2">
        <section className="card">
          <h2>{isBusiness ? "Applications to my campaigns" : "My applications"} by status</h2>
          <BarList rows={applicationRows} emptyText="No applications yet" />
        </section>
        {isBusiness ? (
          <section className="card">
            <h2>My campaigns by status</h2>
            <BarList rows={campaignStatusRows} emptyText="No campaigns yet" />
          </section>
        ) : (
          <section className="card">
            <h2>Market: active campaigns by platform</h2>
            <BarList rows={platformRows} />
          </section>
        )}
        <section className="card">
          <h2>Market: budget by niche</h2>
          <p className="muted small">Average budget {formatMoney(derived.avgBudget)} · {m.active_campaigns} active campaigns</p>
          <BarList rows={nicheRows} valueLabel={(v) => formatMoney(v)} />
        </section>
        {isBusiness && (
          <section className="card">
            <h2>Market: active campaigns by platform</h2>
            <BarList rows={platformRows} />
          </section>
        )}
      </div>

      <section className="card quick-links">
        <h2>Quick actions</h2>
        <div className="chips">
          {isBusiness ? <Link className="chip" to="/my-campaigns/new">+ New campaign</Link> : <Link className="chip" to="/campaigns?ordering=-budget">Highest budgets</Link>}
          <Link className="chip" to="/contracts">Contracts</Link>
          <Link className="chip" to="/saved">Saved</Link>
          <Link className="chip" to="/profile">Profile</Link>
        </div>
      </section>
    </div>
  );
}
