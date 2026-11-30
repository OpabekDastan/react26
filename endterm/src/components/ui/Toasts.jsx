import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideToast, selectToasts } from "../../features/ui/uiSlice.js";

function Toast({ toast }) {
  const dispatch = useDispatch();
  useEffect(() => {
    const timer = setTimeout(() => dispatch(hideToast(toast.id)), 4000);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div className={`toast toast--${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
      <span aria-hidden="true">{toast.type === "error" ? "⚠️" : toast.type === "info" ? "ℹ️" : "✓"}</span>
      <p>{toast.message}</p>
      <button type="button" className="icon-btn" onClick={() => dispatch(hideToast(toast.id))} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}

export function Toasts() {
  const toasts = useSelector(selectToasts);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
