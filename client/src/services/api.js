const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

/**
 * Safely parses an HTTP response body without crashing on empty, 204, or non-JSON payloads.
 */
const parseResponseBody = async (response) => {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const rawText = await response.text();
  if (!rawText || !rawText.trim()) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(rawText);
    } catch {
      return { raw: rawText };
    }
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return { message: rawText };
  }
};

/**
 * Performs a fetch request against the KreolCulture API.
 *
 * @param {string} path - Endpoint path relative to VITE_API_BASE_URL (e.g. "/health").
 * @param {object} [options] - Fetch options plus optional `token` for Bearer auth.
 * @returns {Promise<any>} Parsed JSON response data or null for empty responses.
 */
export const apiRequest = async (path, options = {}) => {
  const { token, headers = {}, body, ...restOptions } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const requestHeaders = { ...headers };
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let preparedBody = body;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && body !== null && !isFormData && typeof body !== "string") {
    preparedBody = JSON.stringify(body);
    if (!requestHeaders["Content-Type"]) {
      requestHeaders["Content-Type"] = "application/json";
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...restOptions,
      headers: requestHeaders,
      body: preparedBody,
    });
  } catch (networkError) {
    const error = new Error(
      networkError.message || "Network error: unable to reach KreolCulture API."
    );
    error.status = 0;
    error.errors = null;
    error.isNetworkError = true;
    throw error;
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const error = new Error(
      (data && data.message) ||
        `Request failed with status ${response.status} ${response.statusText}`
    );
    error.status = response.status;
    error.errors = (data && data.errors) || null;
    error.data = data;
    throw error;
  }

  return data;
};
