import { api } from "../api/client.js";

const BASE = "/api/campaigns/v1/saved";

/** @returns {Promise<import("./models.js").Page<import("./models.js").SavedCampaign>>} */
export function fetchSaved({ page = 1, pageSize = 50 } = {}, signal) {
  return api.get(BASE, { params: { page, page_size: pageSize }, signal });
}

/** { "<campaignId>": savedId } — to paint the "saved" hearts in every list */
export function fetchSavedIds(signal) {
  return api.get(`${BASE}/ids`, { signal });
}

export function saveCampaign(campaignId, note = "") {
  return api.post(BASE, { campaign: campaignId, note });
}

export function updateSavedNote(savedId, note) {
  return api.patch(`${BASE}/${savedId}`, { note });
}

export function removeSaved(savedId) {
  return api.delete(`${BASE}/${savedId}`);
}
