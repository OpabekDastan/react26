const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatMoney(value) {
  const number = Number(value);
  return Number.isFinite(number) ? `${money.format(number)} ₸` : "—";
}

export function formatCompact(value) {
  const number = Number(value);
  return Number.isFinite(number) ? compact.format(number) : "—";
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export function daysLeftLabel(days) {
  if (days === null || days === undefined) return "";
  if (days < 0) return "Ended";
  if (days === 0) return "Ends today";
  return days === 1 ? "1 day left" : `${days} days left`;
}

export const PLATFORM_LABELS = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  telegram: "Telegram",
};

export const STATUS_LABELS = {
  draft: "Draft",
  active: "Active",
  closed: "Closed",
  sent: "Waiting",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  expired: "Expired",
  agreed: "Agreed",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  submitted: "On review",
  approved: "Approved",
  needs_changes: "Needs changes",
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function todayISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}
