import { PLATFORM_LABELS } from "../../utils/format.js";

export function PlatformTag({ platform }) {
  return (
    <span className={`platform platform--${platform}`}>
      {PLATFORM_LABELS[platform] || platform}
    </span>
  );
}
