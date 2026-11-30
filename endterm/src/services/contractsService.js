import { api } from "../api/client.js";

const BASE = "/api/contracts/v1";

export function fetchContracts(filters = {}, signal) {
  return api.get(`${BASE}/contracts`, {
    params: {
      status: filters.status,
      search: filters.search,
      ordering: filters.ordering,
      page: filters.page,
      page_size: filters.pageSize,
    },
    signal,
  });
}

/** @returns {Promise<import("./models.js").Contract>} */
export function fetchContract(id, signal) {
  return api.get(`${BASE}/contracts/${id}`, { signal });
}

export function fetchContractSummary(id, signal) {
  return api.get(`${BASE}/contracts/${id}/summary`, { signal });
}

export function updateContract(id, { deadline }) {
  return api.patch(`${BASE}/contracts/${id}`, { deadline });
}

// status workflow: draft -> agreed -> in_progress -> completed (or cancelled)
export const contractActions = {
  agree: (id) => api.post(`${BASE}/contracts/${id}/agree`),
  start: (id) => api.post(`${BASE}/contracts/${id}/start`),
  complete: (id) => api.post(`${BASE}/contracts/${id}/complete`),
  cancel: (id, reason) => api.post(`${BASE}/contracts/${id}/cancel`, { reason }),
};

// contract lines (only while the contract is a draft)
export function addContractItem(contractId, { contentType, quantity, price }) {
  return api.post(`${BASE}/items`, {
    contract: contractId,
    content_type: contentType,
    quantity: Number(quantity),
    price: String(price),
  });
}

export function deleteContractItem(itemId) {
  return api.delete(`${BASE}/items/${itemId}`);
}
