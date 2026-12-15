const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(status, message, code, errors) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

let cache = { token: null, expiresAt: 0 };


export function clearToken() {
  cache = { token: null, expiresAt: 0 };
}

async function getToken() {
  if (cache.token && Date.now() < cache.expiresAt) return cache.token;
  const res = await fetch("/api/token", { cache: "no-store" });
  if (res.status === 403) {
    const { message } = await res.json().catch(() => ({}));
    throw new ApiError(403, message || "Your account has been blocked", "ACCOUNT_BLOCKED");
  }
  if (!res.ok) return null;
  const { token } = await res.json();
  cache = { token, expiresAt: Date.now() + 10 * 60 * 1000 };
  return token;
}

function buildUrl(path, query) {
  const url = new URL(`${API_URL}${path}`);
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  });
  return url.toString();
}


export async function api(path, { method = "GET", body, query, auth = true, retry = true } = {}) {
  const headers = {};
  if (auth) {
    const token = await getToken();
    if (!token) throw new ApiError(401, "Please sign in to continue", "NO_TOKEN");
    headers.Authorization = `Bearer ${token}`;
  }

  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.", "NETWORK");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && data.code === "TOKEN_EXPIRED" && auth && retry) {
      clearToken();
      return api(path, { method, body, query, auth, retry: false });
    }
    throw new ApiError(res.status, data.message || "Something went wrong", data.code, data.errors);
  }
  return data;
}