import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  saveAuthSession,
} from "./authSession";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let refreshRequest;
let onAuthExpired = () => {};

export function setAuthExpiredHandler(handler) {
  onAuthExpired = handler;
}

async function readJson(response) {
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  if (!refreshRequest) {
    refreshRequest = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        const payload = await readJson(response);
        if (!response.ok || !payload?.data?.accessToken) {
          clearAuthSession();
          onAuthExpired();
          return false;
        }
        saveAuthSession(payload.data);
        return true;
      } catch (error) {
        clearAuthSession();
        onAuthExpired();
        throw new ApiError(error.message || "Could not refresh the session", 0);
      } finally {
        refreshRequest = null;
      }
    })();
  }
  return refreshRequest;
}

async function request(endpoint, options = {}, canRefresh = true, includeMeta = false) {
  const { headers = {}, ...fetchOptions } = options;
  const requestHeaders = { ...headers };
  if (fetchOptions.body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }
  const token = getAccessToken();
  if (token) requestHeaders.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers: requestHeaders,
  });

  const isPublicAuthEndpoint = [
    "/auth/login",
    "/auth/register",
    "/auth/refresh",
  ].some((path) => endpoint.startsWith(path));
  if (
    response.status === 401 &&
    canRefresh &&
    !isPublicAuthEndpoint &&
    getRefreshToken()
  ) {
    if (await refreshSession()) return request(endpoint, options, false, includeMeta);
  }

  const payload = await readJson(response);
  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.errors || [],
    );
  }

  const data = payload?.data ?? payload;
  return includeMeta ? { data, meta: payload?.meta ?? data?.meta ?? null } : data;
}

const apiClient = {
  get(endpoint) {
    return request(endpoint);
  },
  getWithMeta(endpoint, options = {}) {
    return request(endpoint, options, true, true);
  },
  post(endpoint, body) {
    return request(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  put(endpoint, body) {
    return request(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  patch(endpoint, body) {
    return request(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },
  delete(endpoint) {
    return request(endpoint, {
      method: "DELETE",
    });
  },
};

export default apiClient;
