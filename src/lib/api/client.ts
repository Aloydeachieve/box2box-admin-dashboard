'use client';

import { ApiError, type ApiProblem } from './errors';
import { clearSession, getAccessToken } from '@/lib/auth/session';

/**
 * Shared HTTP client for the Box2Box API. Every service in src/services uses this.
 *
 * Every request gets:
 *  - the base URL from NEXT_PUBLIC_API_BASE_URL (/b2b-api → proxied to the backend by next.config.ts)
 *  - JSON headers, and `Authorization: Bearer <access token>` when an admin is logged in
 *
 * Successful responses look like { success, message, status, data }: this returns `data`.
 * Failed responses throw an ApiError (see ./errors.ts).
 * A 401 on a logged-in request means the session expired or was revoked:
 * the session is cleared and the admin is sent back to /login.
 *
 * Usage:
 *   const me = await api.get<AdminMe>('/v1/admin/auth/me');
 *   const page = await api.get<Paginated<User>>('/v1/admin/users', { query: { page: 1, q: 'ada' } });
 *   await api.post('/v1/admin/branches', { name, address, country_id, state_id, area_id });
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/b2b-api';

export type QueryValue = string | number | boolean | null | undefined | Array<string | number>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** Set to false for public endpoints (login, MFA). Default: true. */
  auth?: boolean;
  signal?: AbortSignal;
  /**
   * For requests that check the admin's own password (e.g. delete admin):
   * there a 401 can mean "wrong password", so it must not log the admin out.
   */
  keepSessionOn401?: boolean;
}

/** Shape of every successful Box2Box response. */
export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  status: number;
  data: T;
}

/** Shape of paginated list data, e.g. GET /v1/admin/users. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) value.forEach((v) => params.append(key, String(v)));
    else params.append(key, String(value));
  }
  const qs = params.toString();
  return `${BASE_URL}${path}${qs ? `?${qs}` : ''}`;
}

/** Sends the admin back to login after the session ends (only once, even if many requests fail together). */
let redirectingToLogin = false;
function handleSessionExpired() {
  clearSession();
  if (redirectingToLogin || typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/login')) return;
  redirectingToLogin = true;
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.replace(`/login?next=${next}`);
}

export async function apiRequest<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, auth = true, signal, keepSessionOn401 = false } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? getAccessToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  // Reads are retried twice when the server says it is busy (502/503/504):
  // the backend sometimes answers 503 when a page sends several requests at once.
  for (let attempt = 0; ; attempt++) {
    try {
      response = await fetch(buildUrl(path, query), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
        cache: 'no-store',
      });
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err;
      throw new ApiError(0, undefined, 'Could not reach the server.');
    }
    const busy = response.status === 502 || response.status === 503 || response.status === 504;
    if (!busy || method !== 'GET' || attempt >= 2 || signal?.aborted) break;
    await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
  }

  const text = await response.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    if (response.status === 401 && token && !keepSessionOn401) handleSessionExpired();
    throw new ApiError(response.status, (json as ApiProblem) ?? undefined, response.statusText);
  }

  // Unwrap { success, message, status, data }.
  if (json && typeof json === 'object' && 'data' in json) return (json as ApiEnvelope<T>).data;
  return json as T;
}

export const api = {
  get: <T = unknown>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE', body }),
};
