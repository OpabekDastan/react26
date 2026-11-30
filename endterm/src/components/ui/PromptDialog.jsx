import { useEffect, useState } from "react";
import { Modal } from "./Modal.jsx";

// confirm an action, optionally with a required / optional comment
export function PromptDialog({
  open,
  title,
  text,
  confirmLabel = "Confirm",
  tone = "primary",
  withComment = false,
  commentRequired = false,
  commentLabel = "Comment",
  busy = false,
  onConfirm,
  onClose,
}) {
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setComment("");
      setError("");
    }
  }, [open]);

  const submit = (event) => {
    event.preventDefault();
    if (withComment && commentRequired && !comment.trim()) {
      setError(`${commentLabel} is required`);
      return;
    }
    onConfirm(comment.trim());
  };

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {text && <p className="muted">{text}</p>}
        {withComment && (
          <div className={`field${error ? " field--invalid" : ""}`}>
            <label htmlFor="prompt-comment">
              {commentLabel}
              {commentRequired && <span aria-hidden="true"> *</span>}
            </label>
            <textarea
              id="prompt-comment"
              rows={3}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "prompt-comment-error" : undefined}
            />
            {error && (
              <span id="prompt-comment-error" className="field__error">
                {error}
              </span>
            )}
          </div>
        )}
        <div className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`btn btn--${tone}`} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
