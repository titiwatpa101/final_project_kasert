// src/lib/auth.ts

export const AUTH_KEY = "fashion_ai_token";
export const USER_KEY = "fashion_ai_user";

export function saveAuth(token: string, user: any) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_KEY);
}

export function getUser(): any | null {
  if (typeof window === "undefined") return null;
  const u = localStorage.getItem(USER_KEY);
  return u ? JSON.parse(u) : null;
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken();

  // ✅ merge headers ให้ถูกต้อง ไม่ override Content-Type ถ้ามีอยู่แล้ว
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // ✅ ถ้าไม่ใช่ FormData ค่อยใส่ Content-Type
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  return fetch(`http://localhost:3001${path}`, {
    ...options,
    headers,
  });
}
