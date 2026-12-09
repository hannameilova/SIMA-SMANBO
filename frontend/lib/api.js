import {
  clearSession,
  getToken,
  notifySessionExpired,
} from "./auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export async function apiRequest(path, options = {}) {
  const token = Object.prototype.hasOwnProperty.call(options, "token")
    ? options.token
    : getToken();

  const fetchOptions = { ...options };

  delete fetchOptions.token;

  const customHeaders = fetchOptions.headers || {};
  delete fetchOptions.headers;

  const requestedCache = fetchOptions.cache;
  delete fetchOptions.cache;

  const method = String(
    fetchOptions.method || "GET"
  ).toUpperCase();

  const headers = { ...customHeaders };

  const isFormData =
    typeof FormData !== "undefined" &&
    fetchOptions.body instanceof FormData;

  if (
    fetchOptions.body != null &&
    !isFormData &&
    !headers["Content-Type"]
  ) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const baseUrl = API_URL.replace(/\/+$/, "");

  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const fetchConfig = {
    ...fetchOptions,
    headers,
  };

  if (requestedCache !== undefined) {
    fetchConfig.cache = requestedCache;
  } else if (method === "GET") {
    fetchConfig.cache = "no-store";
  }

  let response;

  try {
    response = await fetch(
      `${baseUrl}${normalizedPath}`,
      fetchConfig
    );
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Express.js sedang berjalan."
    );
  }

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession();
      notifySessionExpired();
    }

    const error = new Error(
      data.message || "Terjadi kesalahan pada server."
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export async function loginRequest(nip, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ nip, password }),
    token: null,
  });
}

export async function getCurrentUser(token) {
  return apiRequest("/auth/me", {
    method: "GET",
    token,
  });
}