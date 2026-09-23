'use client';

// Minimal auth: JWT in localStorage, sent as Bearer on API calls
// and as ?token= on EventSource streams (which can't set headers).

const TOKEN_KEY = 'apex_token';
const USER_KEY = 'apex_user';

export interface ApexUser {
  id: string;
  email: string;
  name?: string | null;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getUser(): ApexUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as ApexUser) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: ApexUser) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('apex:auth'));
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('apex:auth'));
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
