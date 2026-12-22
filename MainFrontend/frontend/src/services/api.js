// API-ready request helper used by the unified service layer.
// The demo runs with localStorage adapters; set VITE_API_BASE_URL to connect
// the same calls to a production REST backend later.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const isApiConfigured = () => Boolean(API_BASE_URL);

export const getApiBaseUrl = () => API_BASE_URL;

export const getStoredToken = () => {
  try {
    return (
      window.localStorage.getItem('pm_unified_token') ||
      window.sessionStorage.getItem('pm_unified_token') ||
      ''
    );
  } catch {
    return '';
  }
};

export const setStoredToken = (token = '', remember = true) => {
  try {
    if (!token) {
      window.localStorage.removeItem('pm_unified_token');
      window.sessionStorage.removeItem('pm_unified_token');
      return;
    }
    if (remember) {
      window.localStorage.setItem('pm_unified_token', token);
      window.sessionStorage.removeItem('pm_unified_token');
    } else {
      window.sessionStorage.setItem('pm_unified_token', token);
      window.localStorage.removeItem('pm_unified_token');
    }
  } catch {
    // Storage can be unavailable in private browsing; session still works in memory.
  }
};

export async function apiRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  if (!API_BASE_URL) {
    throw new Error('Backend API is not configured. Running in frontend demo mode.');
  }
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      if (payload?.detail || payload?.message) message = payload.detail || payload.message;
    } catch {
      // Keep generic message when the response is not JSON.
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));
