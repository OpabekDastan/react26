import { api } from "../api/client.js";

const BASE = "/api/deliverables/v1";

export function fetchDeliverables({ contract, status } = {}, signal) {
  return api.get(`${BASE}/deliverables`, { params: { contract, status, page_size: 50 }, signal });
}

export function submitDeliverable(contractId, values) {
  return api.post(`${BASE}/deliverables`, {
    contract: contractId,
    post_url: values.postUrl.trim(),
    published_at: new Date(values.publishedAt).toISOString(),
    views: Number(values.views || 0),
    likes: Number(values.likes || 0),
    comments: Number(values.comments || 0),
  });
}

export function updateDeliverable(id, values) {
  return api.patch(`${BASE}/deliverables/${id}`, {
    views: Number(values.views || 0),
    likes: Number(values.likes || 0),
    comments: Number(values.comments || 0),
  });
}

export function deleteDeliverable(id) {
  return api.delete(`${BASE}/deliverables/${id}`);
}

export function approveDeliverable(id, comment = "") {
  return api.post(`${BASE}/deliverables/${id}/approve`, { comment });
}

export function requestChanges(id, comment) {
  return api.post(`${BASE}/deliverables/${id}/request-changes`, { comment });
}

export function fetchGrowth(id, signal) {
  return api.get(`${BASE}/deliverables/${id}/growth`, { signal });
}

export function fetchContractAnalytics(contractId, signal) {
  return api.get(`${BASE}/analytics/contracts/${contractId}`, { signal });
}

export function fetchBloggerAnalytics(userId, signal) {
  return api.get(`${BASE}/analytics/bloggers/${userId}`, { signal });
}

export function fetchReviews({ about } = {}, signal) {
  return api.get(`${BASE}/reviews`, { params: { about, page_size: 20 }, signal });
}

export function createReview({ contract, rating, comment }) {
  return api.post(`${BASE}/reviews`, { contract, rating: Number(rating), comment });
}
