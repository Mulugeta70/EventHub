const API_BASE = "http://127.0.0.1:8000/";

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setTokens(access: string, refresh: string) {
  accessToken = access;
  refreshToken = refresh;
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
}

/*
REFRESH TOKEN
*/
async function refreshAccessToken(): Promise<string | null> {

  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE}/account/api/login/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refresh: refreshToken,
    }),
  });

  if (!res.ok) {
    clearTokens();
    return null;
  }

  const data = await res.json();

  accessToken = data.access;

  return accessToken;
}

/*
GENERIC REQUEST
*/
export async function request(endpoint: string, options: RequestInit = {}) {

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {})
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  /*
  TOKEN EXPIRED
  */
  if (response.status === 401 && refreshToken) {

    const newAccess = await refreshAccessToken();

    if (newAccess) {

      headers["Authorization"] = `Bearer ${newAccess}`;

      response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

    }
  }

  return response;
}

/*
LOGIN
*/
export async function loginUser(email: string, password: string) {

  const res = await fetch(`${API_BASE}/account/api/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!res.ok) {
    throw new Error("Invalid credentials");
  }

  const data = await res.json();

  setTokens(data.access, data.refresh);

  return data;
}

/*
REGISTER
*/
export async function registerUser(payload: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  user_type: "attendee" | "organizer";
  company?: string;
  website?: string;
}) {

  const res = await fetch("http://127.0.0.1:8000/account/api/auth/register/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Registration failed");
  }

  return res.json();
}

/*
PROFILE
*/
export async function getProfile() {

  const res = await request("/account/api/auth/profile/");

  if (!res.ok) {
    throw new Error("Failed to load profile");
  }

  return res.json();
}

/*
LOGOUT
*/
export function logoutUser() {
  clearTokens();
}