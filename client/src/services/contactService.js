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

export const submitContact = (data) =>
  apiRequest("/contact", {
    method: "POST",
    body: data,
  });

export const fetchContactMessages = (params = {}, token) =>
  apiRequest(`/contact${buildQueryString(params)}`, { token });

export const updateContactStatus = (id, status, token) =>
  apiRequest(`/contact/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });

export const deleteContactMessage = (id, token) =>
  apiRequest(`/contact/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
