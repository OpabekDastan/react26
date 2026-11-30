import { useSavedCampaigns } from "../../hooks/useSavedCampaigns.js";

export function SaveButton({ campaign, withLabel = false }) {
  const { isSaved, toggle } = useSavedCampaigns();
  const saved = isSaved(campaign.id);
  return (
    <button
      type="button"
      className={`save-btn${saved ? " save-btn--on" : ""}${withLabel ? " save-btn--label" : ""}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${campaign.title} from saved` : `Save ${campaign.title}`}
      onClick={(event) => {
        event.preventDefault(); // the button sits inside a card link
        toggle(campaign);
      }}
    >
      <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}
