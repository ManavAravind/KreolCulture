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

export const fetchProducts = (params = {}) =>
  apiRequest(`/products${buildQueryString(params)}`);

export const fetchProductBySlug = (slug) =>
  apiRequest(`/products/${encodeURIComponent(slug)}`);

export const fetchAdminProducts = (token) =>
  apiRequest("/products/admin/all", { token });

export const createProduct = (data, token) =>
  apiRequest("/products", {
    method: "POST",
    body: data,
    token,
  });

export const updateProduct = (id, data, token) =>
  apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: data,
    token,
  });

export const deleteProduct = (id, token) =>
  apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
