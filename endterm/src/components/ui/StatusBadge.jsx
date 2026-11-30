import { statusLabel } from "../../utils/format.js";

export function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{statusLabel(status)}</span>;
}
