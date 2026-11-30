import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useSavedCampaigns } from "../hooks/useSavedCampaigns.js";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { fetchSaved } from "../services/savedService.js";
import { PlatformTag } from "../components/campaigns/PlatformTag.jsx";
import { Spinner } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { daysLeftLabel, formatMoney } from "../utils/format.js";

function SavedRow({ item, campaign, onNote, onRemove }) {
  const [note, setNote] = useState(item.note || "");
  const [editing, setEditing] = useState(false);
  return (
    <li className="card row">
      <div className="row__main">
        <div className="row__tags"><PlatformTag platform={campaign.platform} /></div>
        <Link to={`/campaigns/${campaign.id}`} className="row__title">{campaign.title}</Link>
        <p className="muted small">{campaign.company_name} · {formatMoney(campaign.budget)} · {daysLeftLabel(campaign.days_left)}</p>
        {editing ? (
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); onNote(item, note.trim()); setEditing(false); }}>
            <input aria-label="Note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Why is it interesting?" autoFocus />
            <button type="submit" className="btn btn--primary btn--sm">Save</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setNote(item.note || ""); setEditing(false); }}>Cancel</button>
          </form>
        ) : (
          item.note && <p className="row__message">📝 {item.note}</p>
        )}
      </div>
      <div className="row__actions">
        {!editing && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}>{item.note ? "Edit note" : "Add note"}</button>}
        <button type="button" className="btn btn--danger btn--sm" onClick={() => onRemove(item)}>Remove</button>
      </div>
    </li>
  );
}

export default function Saved() {
  usePageTitle("Saved campaigns");
  const { isAuthenticated, guestItems, updateNote, remove } = useSavedCampaigns();
  const server = useFetch(isAuthenticated ? "saved:list" : null, useCallback((signal) => fetchSaved({}, signal), []));

  const rows = isAuthenticated
    ? (server.data?.results || []).map((item) => ({ item, campaign: item.campaign_data }))
    : guestItems.map((card) => ({ item: card, campaign: card }));

  return (
    <div className="page page--narrow">
      <header className="page__head">
        <div>
          <h1>Saved campaigns</h1>
          <p className="muted">
            {isAuthenticated ? "Stored in your account — available on every device." : "Stored on this device. Log in and they move to your account."}
          </p>
        </div>
      </header>
      <CachedNotice show={server.fromCache} />
      {isAuthenticated && server.error && !server.data ? (
        <ErrorState error={server.error} onRetry={server.refetch} />
      ) : isAuthenticated && !server.data ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState icon="♡" title="Nothing saved yet" text="Tap the heart on a campaign to keep it here.">
          <Link to="/campaigns" className="btn btn--primary">Browse campaigns</Link>
        </EmptyState>
      ) : (
        <ul className="rows">
          {rows.map(({ item, campaign }) => (
            <SavedRow key={item.id} item={item} campaign={campaign} onNote={updateNote} onRemove={remove} />
          ))}
        </ul>
      )}
    </div>
  );
}
