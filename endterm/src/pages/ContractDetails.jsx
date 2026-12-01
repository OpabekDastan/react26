import { useState } from "react";
import { Link, useParams } from "react-router";
import { CONTRACT_STEPS, useContractWorkflow } from "../hooks/useContractWorkflow.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { PageLoader } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { CachedNotice } from "../components/ui/CachedNotice.jsx";
import { PromptDialog } from "../components/ui/PromptDialog.jsx";
import { FormField } from "../components/ui/FormField.jsx";
import { StatCard } from "../components/ui/StatCard.jsx";
import { formatCompact, formatDate, formatMoney, statusLabel } from "../utils/format.js";
import { isValidId, NOT_FOUND_ERROR, validatePositiveNumber, validateUrl } from "../utils/validation.js";

function Stepper({ status }) {
  const current = CONTRACT_STEPS.indexOf(status);
  return (
    <ol className="stepper" aria-label="Contract progress">
      {CONTRACT_STEPS.map((step, index) => (
        <li key={step} className={index < current ? "done" : index === current ? "current" : ""} aria-current={index === current ? "step" : undefined}>
          <span className="stepper__dot">{index < current ? "✓" : index + 1}</span>
          {statusLabel(step)}
        </li>
      ))}
    </ol>
  );
}

function ItemForm({ onAdd, busy }) {
  const [values, setValues] = useState({ contentType: "story", quantity: "1", price: "" });
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const found = validatePositiveNumber(values.price, "Price") || validatePositiveNumber(values.quantity, "Quantity");
    if (found) return setError(found);
    setError("");
    onAdd(values).then((ok) => ok && setValues((v) => ({ ...v, price: "" })));
  };
  return (
    <form className="inline-form" onSubmit={submit} noValidate>
      <select aria-label="Content type" value={values.contentType} onChange={(e) => setValues((v) => ({ ...v, contentType: e.target.value }))}>
        <option value="post">Post</option>
        <option value="reels">Reels</option>
        <option value="story">Story</option>
      </select>
      <input type="number" min="1" aria-label="Quantity" value={values.quantity} onChange={(e) => setValues((v) => ({ ...v, quantity: e.target.value }))} />
      <input type="number" min="1" aria-label="Price per unit" placeholder="price ₸" value={values.price} onChange={(e) => setValues((v) => ({ ...v, price: e.target.value }))} />
      <button type="submit" className="btn btn--ghost btn--sm" disabled={busy}>
        + Add line
      </button>
      {error && <span className="field__error">{error}</span>}
    </form>
  );
}

function PostForm({ onSubmit, busy }) {
  const empty = { postUrl: "", publishedAt: new Date().toISOString().slice(0, 16), views: "", likes: "", comments: "" };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const change = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    const url = validateUrl(values.postUrl);
    if (url) found.postUrl = url;
    if (!values.publishedAt) found.publishedAt = "When was it published?";
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await onSubmit(values)) setValues(empty);
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h3>Submit a post</h3>
      <FormField label="Link to the post" type="url" required value={values.postUrl} onChange={change("postUrl")} error={errors.postUrl} placeholder="https://instagram.com/p/…" />
      <div className="form__row form__row--4">
        <FormField label="Published" type="datetime-local" required value={values.publishedAt} onChange={change("publishedAt")} error={errors.publishedAt} />
        <FormField label="Views" type="number" min="0" value={values.views} onChange={change("views")} />
        <FormField label="Likes" type="number" min="0" value={values.likes} onChange={change("likes")} />
        <FormField label="Comments" type="number" min="0" value={values.comments} onChange={change("comments")} />
      </div>
      <button type="submit" className="btn btn--primary" disabled={busy}>
        Submit for review
      </button>
    </form>
  );
}

function ReviewForm({ onSubmit, busy, targetName }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  return (
    <form
      className="card form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ rating, comment: comment.trim() });
      }}
    >
      <h3>Rate {targetName}</h3>
      <div className="stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} stars`} className={`star${value <= rating ? " star--on" : ""}`} onClick={() => setRating(value)}>
            ★
          </button>
        ))}
      </div>
      <FormField label="Comment" as="textarea" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
      <button type="submit" className="btn btn--primary" disabled={busy}>
        Send review
      </button>
    </form>
  );
}

export default function ContractDetails() {
  const { id } = useParams();
  const flow = useContractWorkflow(isValidId(id) ? id : null);
  const { contract, posts, analytics, can, actions, busy } = flow;
  const [dialog, setDialog] = useState(null); // {type, post?}
  usePageTitle(contract ? `Contract #${contract.id}` : "Contract");

  if (!isValidId(id)) return <div className="page"><ErrorState error={NOT_FOUND_ERROR} /></div>;
  if (flow.error && !contract) return <div className="page"><ErrorState error={flow.error} /></div>;
  if (!contract) return <PageLoader />;

  const isBusiness = contract.my_side === "business";
  const other = isBusiness
    ? contract.blogger.nickname ? `@${contract.blogger.nickname}` : contract.blogger.full_name
    : contract.business.company_name || contract.business.full_name;
  const close = () => setDialog(null);

  return (
    <div className="page">
      <nav className="breadcrumbs" aria-label="Breadcrumbs">
        <Link to="/contracts">Contracts</Link> <span aria-hidden="true">/</span> <span>#{contract.id}</span>
      </nav>
      <CachedNotice show={flow.fromCache} />

      <header className="page__head">
        <div>
          <h1>{contract.campaign.title}</h1>
          <p className="muted">
            Contract #{contract.id} with {other} · <StatusBadge status={contract.status} />
          </p>
        </div>
        <div className="toolbar__actions">
          {can.agree && <button type="button" className="btn btn--primary" disabled={!!busy} onClick={actions.agree}>Agree to the contract</button>}
          {can.start && <button type="button" className="btn btn--primary" disabled={!!busy} onClick={actions.start}>Start work</button>}
          {can.complete && <button type="button" className="btn btn--primary" disabled={!!busy} onClick={actions.complete}>Complete contract</button>}
          {can.cancel && <button type="button" className="btn btn--danger" disabled={!!busy} onClick={() => setDialog({ type: "cancel" })}>Cancel</button>}
        </div>
      </header>

      {contract.status === "cancelled" ? (
        <p className="alert alert--error">Cancelled{contract.cancel_reason ? `: ${contract.cancel_reason}` : ""}</p>
      ) : (
        <Stepper status={contract.status} />
      )}

      {contract.status === "in_progress" && isBusiness && !can.complete && (
        <p className="notice">To complete the contract every submitted post must be approved (now {contract.posts_approved} of {contract.posts_submitted}).</p>
      )}

      <div className="grid grid--stats">
        <StatCard label="Total" value={formatMoney(contract.total_amount)} icon="💰" />
        <StatCard label="Deadline" value={formatDate(contract.deadline)} icon="📅" />
        <StatCard label="Posts approved" value={`${contract.posts_approved} / ${contract.posts_submitted}`} icon="✅" />
        <StatCard label="Views" value={formatCompact(analytics?.views || 0)} hint={analytics?.engagement_rate != null ? `${analytics.engagement_rate}% engagement` : "no posts yet"} icon="👀" />
        <StatCard label="Cost per 1000 views" value={analytics?.cost_per_1000_views ? formatMoney(analytics.cost_per_1000_views) : "—"} icon="📈" />
      </div>

      <section className="card">
        <h2>What is in the contract</h2>
        <table className="table">
          <thead>
            <tr><th>Content</th><th>Qty</th><th>Price</th><th>Subtotal</th>{can.editItems && <th><span className="sr-only">Actions</span></th>}</tr>
          </thead>
          <tbody>
            {contract.items.map((item) => (
              <tr key={item.id}>
                <td>{item.content_type_display}</td>
                <td>{item.quantity}</td>
                <td>{formatMoney(item.price)}</td>
                <td>{formatMoney(item.subtotal)}</td>
                {can.editItems && (
                  <td>
                    <button type="button" className="icon-btn" aria-label="Remove line" disabled={!!busy} onClick={() => actions.removeItem(item.id)}>✕</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {can.editItems && <ItemForm onAdd={actions.addItem} busy={!!busy} />}
      </section>

      <section className="section">
        <h2 className="section__title">Posts</h2>
        {posts.length === 0 && <p className="muted">No posts yet.</p>}
        <ul className="rows">
          {posts.map((post) => (
            <li key={post.id} className="card row">
              <div className="row__main">
                <div className="row__tags"><StatusBadge status={post.status} /><span className="muted small">{formatDate(post.published_at)}</span></div>
                <a href={post.post_url} target="_blank" rel="noreferrer" className="row__title">{post.post_url.replace(/^https?:\/\//, "")}</a>
                <p className="muted small">👀 {formatCompact(post.views)} · ❤ {formatCompact(post.likes)} · 💬 {formatCompact(post.comments)}</p>
                {post.business_comment && <p className="row__message">Brand: “{post.business_comment}”</p>}
              </div>
              {can.reviewPosts && post.status !== "approved" && (
                <div className="row__actions">
                  <button type="button" className="btn btn--primary btn--sm" disabled={!!busy} onClick={() => setDialog({ type: "approve", post })}>Approve</button>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={!!busy} onClick={() => setDialog({ type: "changes", post })}>Request changes</button>
                </div>
              )}
            </li>
          ))}
        </ul>
        {can.submitPost && <PostForm onSubmit={actions.submitPost} busy={!!busy} />}
      </section>

      {can.review && <ReviewForm onSubmit={actions.review} busy={!!busy} targetName={other} />}
      {contract.status === "completed" && contract.my_review_id && <p className="notice">✓ You left a review for this contract.</p>}

      <PromptDialog open={dialog?.type === "cancel"} title="Cancel the contract?" tone="danger" confirmLabel="Cancel contract" withComment commentRequired commentLabel="Reason" busy={!!busy} onClose={close} onConfirm={(reason) => actions.cancel(reason).then(close)} />
      <PromptDialog open={dialog?.type === "approve"} title="Approve this post?" confirmLabel="Approve" withComment commentLabel="Comment (optional)" busy={!!busy} onClose={close} onConfirm={(comment) => actions.approvePost(dialog.post.id, comment).then(close)} />
      <PromptDialog open={dialog?.type === "changes"} title="Request changes" confirmLabel="Send" withComment commentRequired commentLabel="What should be changed?" busy={!!busy} onClose={close} onConfirm={(comment) => actions.requestChanges(dialog.post.id, comment).then(close)} />
    </div>
  );
}
