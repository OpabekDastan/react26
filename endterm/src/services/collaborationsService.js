import { api } from "../api/client.js";

const BASE = "/api/collaborations/v1/collaborations";

function params(filters = {}) {
  return {
    status: filters.status,
    campaign: filters.campaign,
    search: filters.search,
    ordering: filters.ordering,
    page: filters.page,
    page_size: filters.pageSize,
  };
}

/** Applications of the logged-in blogger. */
export function fetchMyApplications(filters, signal) {
  return api.get(`${BASE}/my`, { params: params(filters), signal });
}

/** Applications to all campaigns of the logged-in business. */
export function fetchIncomingApplications(filters, signal) {
  return api.get(`${BASE}/incoming`, { params: params(filters), signal });
}

export function fetchIncomingCount(signal) {
  return api.get(`${BASE}/incoming-count`, { signal });
}

export function fetchApplication(id, signal) {
  return api.get(`${BASE}/${id}`, { signal });
}

export function fetchApplicationHistory(id, signal) {
  return api.get(`${BASE}/${id}/history`, { signal });
}

// ----- CRUD -----
export function createApplication({ campaign, offeredPrice, message }) {
  return api.post(BASE, { campaign, offered_price: String(offeredPrice), message });
}

export function updateApplication(id, { offeredPrice, message }) {
  return api.patch(`${BASE}/${id}`, { offered_price: String(offeredPrice), message });
}

export function deleteApplication(id) {
  return api.delete(`${BASE}/${id}`);
}

// ----- decisions -----
export function acceptApplication(id, comment = "") {
  return api.post(`${BASE}/${id}/accept`, { comment });
}

export function rejectApplication(id, comment) {
  return api.post(`${BASE}/${id}/reject`, { comment });
}

export function withdrawApplication(id, comment = "") {
  return api.post(`${BASE}/${id}/withdraw`, { comment });
}
