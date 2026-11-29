const BASE_URL = "http://localhost:3001";
const TOKEN_KEY = "auth_access_token";
const USER_KEY = "auth_user";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function simpanSesi(accessToken, user) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function hapusSesi() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function requestApi(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // DELETE dari backend tidak memiliki body JSON.
  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message?.message ?? data?.message;

    const teksError = Array.isArray(message)
      ? message.join(" ")
      : typeof message === "string"
        ? message
        : `Permintaan gagal: HTTP ${response.status}`;

    const err = new Error(teksError);
    err.status = response.status;
    throw err;
  }

  return data;
}