const TOKEN_KEY = "sima_token";
const USER_KEY = "sima_user";
const REMEMBER_KEY = "sima_remember";

export const SESSION_EXPIRED_EVENT = "sima:session-expired";
export const USER_UPDATED_EVENT = "sima:user-updated";

function canUseStorage() {
  return typeof window !== "undefined";
}

function parseJwtPayload(token) {
  if (!token || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  if (!token) {
    return true;
  }

  const payload = parseJwtPayload(token);
  if (!payload) {
    return true;
  }

  if (typeof payload.exp === "number") {
    return payload.exp * 1000 <= Date.now();
  }

  return false;
}

export function notifySessionExpired() {
  if (!canUseStorage()) {
    return;
  }

  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
}

function readFromStorages(key) {
  if (!canUseStorage()) {
    return null;
  }

  return sessionStorage.getItem(key) || localStorage.getItem(key);
}

export function saveSession({ token, user }, remember = false) {
  if (!canUseStorage()) {
    return;
  }

  clearSession();

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
}

export function updateSessionUser(user) {
  if (!canUseStorage() || !user || typeof user !== "object") {
    return;
  }

  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearSession() {
  if (!canUseStorage()) {
    return;
  }

  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getToken() {
  return readFromStorages(TOKEN_KEY);
}

export function getUser() {
  const rawUser = readFromStorages(USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

export function isRemembered() {
  if (!canUseStorage()) {
    return false;
  }

  return localStorage.getItem(REMEMBER_KEY) === "1";
}

export function hasStoredSession() {
  return Boolean(getToken());
}

export function isAuthenticated() {
  const token = getToken();
  return Boolean(token) && !isTokenExpired(token);
}

export function updateStoredSession({ token, user }) {
  if (!canUseStorage()) {
    return;
  }

  const useLocal = Boolean(localStorage.getItem(TOKEN_KEY)) || isRemembered();
  const storage = useLocal ? localStorage : sessionStorage;

  if (token) {
    storage.setItem(TOKEN_KEY, token);
  }

  if (user && typeof user === "object") {
    storage.setItem(USER_KEY, JSON.stringify(user));
  }

  window.dispatchEvent(new CustomEvent(USER_UPDATED_EVENT));
}

export function getUserInitials(nama) {
  const cleaned = String(nama ?? "").trim();
  if (!cleaned) {
    return "U";
  }

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }

  return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
}
