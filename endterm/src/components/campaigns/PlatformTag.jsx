import { PLATFORM_LABELS } from "../../utils/format.js";

const ICONS = { instagram: "◎", tiktok: "♪", youtube: "▶", telegram: "✈" };

export function PlatformTag({ platform }) {
  return (
    <span className={`platform platform--${platform}`}>
      <span aria-hidden="true">{ICONS[platform] || "•"}</span>
      {PLATFORM_LABELS[platform] || platform}
    </span>
  );
}
