import { api } from "../api/client.js";

const BASE = "/api/campaigns/v1/campaigns";

// filters from the URL -> API query params (search, filters, sorting and paging run on the server)
export function toApiParams(filters) {
  return {
    search: filters.search,
    niche: filters.niche,
    platform: filters.platform,
    status: filters.status,
    budget_min: filters.budgetMin,
    budget_max: filters.budgetMax,
    start_from: filters.startFrom,
    end_to: filters.endTo,
    city: filters.city,
    ordering: filters.ordering,
    page: filters.page,
    page_size: filters.pageSize,
  };
}

/** @returns {Promise<import("./models.js").Page<import("./models.js").Campaign>>} */
export function fetchCampaigns(filters, signal) {
  return api.get(BASE, { params: toApiParams(filters), signal });
}

/** Campaigns of the logged-in business, any status. */
export function fetchMyCampaigns(filters, signal) {
  return api.get(`${BASE}/my`, { params: toApiParams(filters), signal });
}

/** @returns {Promise<import("./models.js").Campaign>} */
export function fetchCampaign(id, signal) {
  return api.get(`${BASE}/${id}`, { signal });
}

export function fetchMeta(signal) {
  return api.get(`${BASE}/meta`, { signal });
}

export function fetchDashboard(signal) {
  return api.get(`${BASE}/dashboard`, { signal });
}

export function fetchCampaignStats(id, signal) {
  return api.get(`${BASE}/${id}/stats`, { signal });
}

export function fetchCampaignAnalytics(id, signal) {
  return api.get(`${BASE}/${id}/analytics`, { signal });
}

export function fetchRecommendedBloggers(id, signal) {
  return api.get(`${BASE}/${id}/recommended-bloggers`, { signal });
}

// form values -> API body
function toBody(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    platform: values.platform,
    niche: Number(values.niche),
    budget: String(values.budget),
    start_date: values.startDate,
    end_date: values.endDate,
  };
}

export function createCampaign(values) {
  return api.post(BASE, toBody(values));
}

export function updateCampaign(id, values) {
  return api.patch(`${BASE}/${id}`, toBody(values));
}

export function deleteCampaign(id) {
  return api.delete(`${BASE}/${id}`);
}

export function activateCampaign(id) {
  return api.post(`${BASE}/${id}/activate`);
}

export function closeCampaign(id) {
  return api.post(`${BASE}/${id}/close`);
}
