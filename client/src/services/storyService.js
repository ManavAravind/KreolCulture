import { apiRequest } from "./api.js";

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
};

export const fetchCategories = () => apiRequest("/stories/categories");

export const fetchStories = (params = {}) =>
  apiRequest(`/stories${buildQueryString(params)}`);

export const fetchStoryBySlug = (slug, token) =>
  apiRequest(`/stories/${encodeURIComponent(slug)}`, token ? { token } : {});

export const shareStory = (slug) =>
  apiRequest(`/stories/${encodeURIComponent(slug)}/share`, {
    method: "POST",
  });

export const fetchAdminStories = (params = {}, token) =>
  apiRequest(`/stories/admin/all${buildQueryString(params)}`, { token });

export const fetchAdminStoryById = (id, token) =>
  apiRequest(`/stories/admin/${encodeURIComponent(id)}`, { token });

export const createStory = (data, token) =>
  apiRequest("/stories", {
    method: "POST",
    body: data,
    token,
  });

export const updateStory = (id, data, token) =>
  apiRequest(`/stories/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: data,
    token,
  });

export const updateStoryStatus = (id, status, token) =>
  apiRequest(`/stories/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });

export const deleteStory = (id, token) =>
  apiRequest(`/stories/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
