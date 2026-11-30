import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useApplications } from "../hooks/useApplications.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { PlatformTag } from "../components/campaigns/PlatformTag.jsx";
import { Spinner } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { Pagination } from "../components/ui/Pagination.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { Modal } from "../components/ui/Modal.jsx";
import { PromptDialog } from "../components/ui/PromptDialog.jsx";
import { FormField } from "../components/ui/FormField.jsx";
import { formatDate, formatMoney } from "../utils/format.js";
import { validatePositiveNumber } from "../utils/validation.js";

const TABS = [
  { value: "", label: "All" },
  { value: "sent", label: "Waiting" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "expired", label: "Expired" },
];

function EditDialog({ item, onClose, onSave }) {
  const [values, setValues] = useState({ offeredPrice: String(Number(item.offered_price)), message: item.message });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    const priceError = validatePositiveNumber(values.offeredPrice, "Price");
    if (priceError) return setError(priceError);
    setSaving(true);
    try {
      await onSave(values);
      onClose();
    } catch {
      setSaving(false);
    }
  };
  return (
    <Modal open title="Edit application" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <FormField
          label="Your price, ₸"
          type="number"
          min="1"
          value={values.offeredPrice}
          onChange={(event) => {
            setValues((v) => ({ ...v, offeredPrice: event.target.value }));
            setError("");
          }}
          error={error}
          hint={`Campaign budget: ${formatMoney(item.campaign_budget)}`}
        />
        <FormField label="Message" as="textarea" rows={4} value={values.message} onChange={(event) => setValues((v) => ({ ...v, message: event.target.value }))} />
        <div className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Applications() {
  const { user, isBusiness } = useAuth();
  usePageTitle(isBusiness ? "Incoming applications" : "My applications");
  const list = useApplications(user?.role);
  const [dialog, setDialog] = useState(null); // {type, item}
  const close = () => setDialog(null);
  const { actions } = list;

  return (
    <div className="page">
      <header className="page__head">
        <div>
          <h1>{isBusiness ? "Incoming applications" : "My applications"}</h1>
          <p className="muted">
            {isBusiness
              ? "Bloggers who want to work on your campaigns. Accepting creates a draft contract."
              : "Edit, withdraw or delete applications while the brand has not answered."}
          </p>
        </div>
        {list.loading && list.items.length > 0 && <Spinner inline label="Updating" />}
      </header>

      <div className="toolbar card">
        <div className="tabs" role="tablist" aria-label="Status">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={list.status === tab.value}
              className={`tab${list.status === tab.value ? " tab--on" : ""}`}
              onClick={() => list.setStatus(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="toolbar__search"
          placeholder={isBusiness ? "Search campaign or blogger…" : "Search campaign or brand…"}
          aria-label="Search applications"
          value={list.searchText}
          onChange={(event) => list.setSearchText(event.target.value)}
        />
      </div>
      <CachedNotice show={list.fromCache} />

      {list.error && !list.items.length ? (
        <ErrorState error={list.error} onRetry={list.refetch} />
      ) : list.loading && !list.items.length ? (
        <Spinner />
      ) : list.items.length === 0 ? (
        <EmptyState icon="📭" title="No applications here" text={isBusiness ? "When bloggers apply, they appear here." : "Find a campaign and apply."}>
          {!isBusiness && (
            <Link to="/campaigns" className="btn btn--primary">
              Browse campaigns
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <ul className="rows">
            {list.items.map((item) => {
              const busy = list.busyId === item.id;
              return (
                <li key={item.id} className="card row">
                  <div className="row__main">
                    <div className="row__tags">
                      <PlatformTag platform={item.campaign_platform} />
                      <StatusBadge status={item.status} />
                    </div>
                    <Link to={`/campaigns/${item.campaign}`} className="row__title">
                      {item.campaign_title}
                    </Link>
                    <p className="muted small">
                      {isBusiness ? (
                        <>
                          {item.blogger_name}
                          {item.blogger_nickname && ` · @${item.blogger_nickname}`}
                        </>
                      ) : (
                        item.company_name
                      )}{" "}
                      · {formatDate(item.created_at)}
                    </p>
                    {item.message && <p className="row__message">“{item.message}”</p>}
                  </div>
                  <div className="row__side">
                    <strong className="row__price">{formatMoney(item.offered_price)}</strong>
                    <span className="muted small">budget {formatMoney(item.campaign_budget)}</span>
                    <div className="row__actions">
                      {item.contract_id && (
                        <Link to={`/contracts/${item.contract_id}`} className="btn btn--primary btn--sm">
                          Contract →
                        </Link>
                      )}
                      {isBusiness && item.status === "sent" && (
                        <>
                          <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => setDialog({ type: "accept", item })}>
                            Accept
                          </button>
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setDialog({ type: "reject", item })}>
                            Reject
                          </button>
                        </>
                      )}
                      {!isBusiness && item.status === "sent" && (
                        <>
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setDialog({ type: "edit", item })}>
                            Edit
                          </button>
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setDialog({ type: "withdraw", item })}>
                            Withdraw
                          </button>
                          <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => setDialog({ type: "delete", item })}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination page={list.page} totalPages={list.totalPages} count={list.count} onPage={list.setPage} />
        </>
      )}

      {dialog?.type === "edit" && (
        <EditDialog item={dialog.item} onClose={close} onSave={(values) => actions.update(dialog.item, values)} />
      )}
      <PromptDialog
        open={dialog?.type === "accept"}
        title="Accept this application?"
        text="A draft contract with this price will be created. Other applications stay as they are."
        confirmLabel="Accept"
        withComment
        commentLabel="Comment for the blogger (optional)"
        busy={list.busyId != null}
        onClose={close}
        onConfirm={(comment) => actions.accept(dialog.item, comment).finally(close)}
      />
      <PromptDialog
        open={dialog?.type === "reject"}
        title="Reject this application?"
        confirmLabel="Reject"
        tone="danger"
        withComment
        commentRequired
        commentLabel="Reason"
        busy={list.busyId != null}
        onClose={close}
        onConfirm={(comment) => actions.reject(dialog.item, comment).finally(close)}
      />
      <PromptDialog
        open={dialog?.type === "withdraw"}
        title="Withdraw the application?"
        text="The brand will no longer see it as waiting."
        confirmLabel="Withdraw"
        busy={list.busyId != null}
        onClose={close}
        onConfirm={() => actions.withdraw(dialog.item).finally(close)}
      />
      <PromptDialog
        open={dialog?.type === "delete"}
        title="Delete the application?"
        text="It will be removed from your list."
        confirmLabel="Delete"
        tone="danger"
        busy={list.busyId != null}
        onClose={close}
        onConfirm={() => actions.remove(dialog.item).finally(close)}
      />
    </div>
  );
}
