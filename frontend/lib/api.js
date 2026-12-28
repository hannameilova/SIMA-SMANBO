import { clearSession, getToken, notifySessionExpired } from "./auth";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

export function getMediaUrl(path) {
  if (!path) {
    return null;
  }

  if (
    /^https?:\/\//i.test(path) ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${normalizedPath}`;
}

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export async function apiRequest(path, options = {}) {
  const token = options.token ?? getToken();
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      cache: options.cache ?? "no-store",
      headers,
    });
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

    const error = new Error(data.message || "Terjadi kesalahan pada server.");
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

export async function getCurrentUser(token, signal) {
  return apiRequest("/auth/me", {
    method: "GET",
    token,
    signal,
  });
}

export async function updateProfileRequest({ nama, nip }) {
  return apiRequest("/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ nama, nip }),
  });
}

export async function updateProfilePhotoRequest(file) {
  const formData = new FormData();
  formData.append("foto", file);

  return apiRequest("/auth/profile/photo", {
    method: "PUT",
    body: formData,
  });
}

export async function deleteProfilePhotoRequest() {
  return apiRequest("/auth/profile/photo", {
    method: "DELETE",
  });
}

export async function changePasswordRequest({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  return apiRequest("/auth/password", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  });
}
