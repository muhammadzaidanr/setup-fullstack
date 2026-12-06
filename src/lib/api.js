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

function formatPesanError(status, message) {
  const teksDasar = Array.isArray(message)
    ? message.join(". ")
    : typeof message === "string"
      ? message
      : "";

  if (status === 401) {
    return "Sesi login berakhir atau kredensial tidak cocok. Periksa email dan password, lalu masuk kembali.";
  }

  if (status === 409) {
    return teksDasar
      ? `${teksDasar}. Gunakan nama lain atau tambahkan nomor sesi.`
      : "Data dengan nama yang sama sudah ada. Gunakan nama yang berbeda.";
  }

  if (status === 429) {
    return "Terlalu banyak permintaan dalam 1 menit. Tunggu beberapa detik lalu ulangi lagi.";
  }

  if (status === 404) {
    return teksDasar
      ? `${teksDasar}. Muat ulang halaman untuk menyinkronkan data terbaru.`
      : "Data tidak ditemukan di server. Muat ulang halaman untuk menyinkronkan daftar routine.";
  }

  if (teksDasar) {
    return teksDasar;
  }

  return `Permintaan gagal dengan kode HTTP ${status}. Periksa input Anda lalu coba lagi.`;
}

export async function requestApi(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (networkErr) {
    if (networkErr?.name === "AbortError") {
      throw networkErr;
    }

    const err = new Error(
      `Tidak dapat terhubung ke server backend (${BASE_URL}). Pastikan server backend sedang berjalan lalu coba lagi.`,
    );
    err.status = 0;
    throw err;
  }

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
    const err = new Error(formatPesanError(response.status, message));
    err.status = response.status;
    throw err;
  }

  return data;
}
