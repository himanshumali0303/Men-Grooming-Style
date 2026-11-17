const SESSION_KEY = "stylemylook-session";
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/+$/, "");

let cachedSession = readSession();
let refreshPromise = null;
const sessionListeners = new Set();

export class ApiError extends Error {
  constructor(message, status = 0, code = "request_failed", fields = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

function readSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function notifySession(session) {
  cachedSession = session;
  sessionListeners.forEach((listener) => listener(session));
}

export function getStoredSession() {
  return cachedSession;
}

export function saveSession(session) {
  cachedSession = session;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {}
  }
  notifySession(session);
}

export function clearStoredSession() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {}
  }
  notifySession(null);
}

export function subscribeSession(listener) {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

const PROTECTED_MEDIA_PREFIX = "/api/v1/catalogue/media/";

export function apiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/api/") || path.startsWith("/media/")) return path;
  return `${API_BASE_URL}/${String(path).replace(/^\/+/, "")}`;
}

export function isProtectedMediaUrl(path) {
  return (
    typeof path === "string" &&
    path.startsWith(PROTECTED_MEDIA_PREFIX)
  );
}

async function parseResponse(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function describeError(data, fallback) {
  const fields = data?.error?.fields;
  if (fields && typeof fields === "object") {
    const [field, value] = Object.entries(fields)[0] || [];
    const message = Array.isArray(value) ? value[0] : value;
    if (field && message) return `${field}: ${message}`;
  }
  if (data?.error?.message) return data.error.message;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data && typeof data === "object") {
    const firstValue = Object.values(data)[0];
    if (Array.isArray(firstValue) && firstValue.length > 0) {
      return String(firstValue[0]);
    }
    if (typeof firstValue === "string") return firstValue;
  }
  return fallback;
}

function buildError(response, data) {
  const detail = data?.error;
  return new ApiError(
    describeError(data, "The request could not be completed."),
    response.status,
    detail?.code || `http_${response.status}`,
    detail?.fields || null,
  );
}

async function performRequest(path, options, access) {
  const headers = new Headers(options.headers || {});
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (options.auth !== false && access && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${access}`);
  }

  try {
    return await fetch(apiUrl(path), {
      method: options.method || "GET",
      headers,
      body: hasBody
        ? isFormData
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the StyleMyLook service. Check your connection and try again.",
      0,
      "network_error",
    );
  }
}

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const session = getStoredSession();
      if (!session?.refresh) {
        throw new ApiError(
          "Your session has expired. Please sign in again.",
          401,
          "authentication_required",
        );
      }

      let response;
      try {
        response = await fetch(apiUrl("/auth/refresh"), {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh: session.refresh }),
        });
      } catch {
        throw new ApiError(
          "Unable to reach the StyleMyLook service. Check your connection and try again.",
          0,
          "network_error",
        );
      }

      const data = await parseResponse(response);
      if (!response.ok || !data?.access) {
        clearStoredSession();
        throw buildError(response, data);
      }

      const nextSession = {
        access: data.access,
        refresh: data.refresh || session.refresh,
      };
      saveSession(nextSession);
      return nextSession.access;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const retry = options.retry !== false;
  let session = getStoredSession();
  let response = await performRequest(path, options, session?.access);

  if (response.status === 401 && options.auth !== false && retry) {
    try {
      const access = await refreshSession();
      response = await performRequest(path, options, access);
    } catch {
      clearStoredSession();
      response = await performRequest(path, options, null);
    }
  }

  const data = response.status === 204 ? null : await parseResponse(response);

  if (!response.ok) {
    throw buildError(response, data);
  }

  return data;
}


export async function detectFaceShape(file) {
  const body = new FormData();
  body.append("image", file);
  return apiRequest("/catalogue/face-shape/detect", {
    method: "POST",
    body,
    auth: false,
  });
}


export async function fetchMediaBlob(path) {
  let session = getStoredSession();
  let response = await fetch(apiUrl(path), {
    headers: session?.access
      ? { Authorization: `Bearer ${session.access}` }
      : {},
  });

  if (response.status === 401 && session?.refresh) {
    try {
      const access = await refreshSession();
      response = await fetch(apiUrl(path), {
        headers: { Authorization: `Bearer ${access}` },
      });
    } catch {
      clearStoredSession();
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status === 403
        ? "This media requires an active guide pack."
        : "The media file could not be loaded.",
      response.status,
      response.status === 403 ? "media_forbidden" : "media_failed",
    );
  }

  return response.blob();
}
