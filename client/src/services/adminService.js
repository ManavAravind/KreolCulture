import { apiRequest } from "./api.js";

export const fetchAdminStats = (token) =>
  apiRequest("/admin/stats", { token });
