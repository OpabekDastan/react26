import { api } from "../api/client.js";

const USERS = "/api/users/v1";

// returns null instead of throwing when the profile was not created yet (404)
async function orNull(promise) {
  try {
    return await promise;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export function fetchBusinessProfile(signal) {
  return orNull(api.get(`${USERS}/business-profiles/me`, { signal }));
}

export function fetchBloggerProfile(signal) {
  return orNull(api.get(`${USERS}/blogger-profiles/me`, { signal }));
}

export function saveBusinessProfile(existing, values) {
  const body = {
    company_name: values.companyName.trim(),
    city: values.city.trim(),
    website: values.website.trim(),
    description: values.description.trim(),
  };
  return existing
    ? api.patch(`${USERS}/business-profiles/${existing.id}`, body)
    : api.post(`${USERS}/business-profiles`, body);
}

export async function saveBloggerProfile(existing, values) {
  const body = {
    nickname: values.nickname.trim(),
    city: values.city.trim(),
    bio: values.bio.trim(),
    price_per_post: String(values.pricePerPost || 0),
  };
  const profile = existing
    ? await api.patch(`${USERS}/blogger-profiles/${existing.id}`, body)
    : await api.post(`${USERS}/blogger-profiles`, { ...body, niches: values.niches });
  if (existing) {
    return api.put(`${USERS}/blogger-profiles/${profile.id}/niches`, { niches: values.niches });
  }
  return profile;
}
