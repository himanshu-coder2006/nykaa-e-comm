const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly payload: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http')
    ? path
    : API_BASE
      ? `${API_BASE}${path.startsWith('/') ? path : '/' + path}`
      : null;
  if (!url) throw new ApiError('NEXT_PUBLIC_API_URL is not configured', 0, null);
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(json?.message || `Request failed: ${res.status}`, res.status, json);
  }
  return json as T;
}

export const api = {
  get: <T = any>(path: string, options?: RequestInit) => apiFetch<T>(path, { method: 'GET', ...options }),
  post: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  put: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  patch: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined, ...options }),
  delete: <T = any>(path: string, options?: RequestInit) => apiFetch<T>(path, { method: 'DELETE', ...options }),
};

export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let sid = localStorage.getItem('nykaa_guest_session');
  if (!sid) {
    sid = `gs_${Math.random().toString(36).slice(2)}_${Date.now()}`;
    localStorage.setItem('nykaa_guest_session', sid);
  }
  return sid;
}