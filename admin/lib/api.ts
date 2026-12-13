export const API_BASE = (() => {
  const value = process.env.NEXT_PUBLIC_API_URL;
  if (!value) {
    throw new Error('NEXT_PUBLIC_API_URL is not set');
  }
  return value;
})();

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly payload: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
  const headers = new Headers(options.headers);
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (isFormData) {
    headers.delete('Content-Type');
  } else if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(json?.message || `Request failed: ${res.status}`, res.status, json);
  }
  return json as T;
}

export const api = {
  get: <T = any>(path: string, options?: RequestInit) => apiFetch<T>(path, { method: 'GET', ...options }),
  post: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'POST', body: body !== undefined ? (typeof FormData !== 'undefined' && body instanceof FormData ? body : JSON.stringify(body)) : undefined, ...options }),
  put: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'PUT', body: body !== undefined ? (typeof FormData !== 'undefined' && body instanceof FormData ? body : JSON.stringify(body)) : undefined, ...options }),
  patch: <T = any>(path: string, body?: any, options?: RequestInit) => apiFetch<T>(path, { method: 'PATCH', body: body !== undefined ? (typeof FormData !== 'undefined' && body instanceof FormData ? body : JSON.stringify(body)) : undefined, ...options }),
  delete: <T = any>(path: string, options?: RequestInit) => apiFetch<T>(path, { method: 'DELETE', ...options }),
};
