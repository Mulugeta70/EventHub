//const API_BASE = "http://136.117.148.183:8000/";

const API_BASE = "http://localhost:8000/"; //For testing


async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}account/api/auth/refresh/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function request(endpoint: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {})
  };

  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // If 401, try refreshing the token and retry
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
      });
    }
  }

  return response;
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_BASE}account/api/auth/login/`, {
    method: "POST",
    credentials: "include",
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

  return res.json();
}

export async function registerUser(payload: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  user_type: "attendee" | "organizer";
  company?: string;
  website?: string;
}) {
  const res = await fetch(`${API_BASE}account/api/auth/register/`, {
    method: "POST",
    credentials: "include",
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

export async function getProfile() {
  const res = await request("account/api/auth/profile/");
  if (!res.ok) {
    throw new Error("Failed to load profile");
  }
  return res.json();
}

export async function logoutUser() {
  await fetch(`${API_BASE}account/api/auth/logout/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function requestPasswordReset(email: string) {
  const res = await fetch(`${API_BASE}account/api/auth/password-reset/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to send reset email");
  }

  return res.json();
}

export async function resetPassword(uid: string, token: string, newPassword: string) {
  const res = await fetch(`${API_BASE}account/api/auth/password-reset/confirm/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      uid,
      token,
      new_password: newPassword,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Reset failed. The link may have expired.");
  }

  return res.json();
}