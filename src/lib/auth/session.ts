'use client';

import { useSyncExternalStore } from 'react';

/**
 * Admin login session, saved in the browser.
 *
 * Box2Box admin sign-in is two steps (Swagger → "Admin authentication"):
 *   1. POST /v1/admin/auth/login { email, password }
 *        → a 5-minute challenge_token (kept in sessionStorage until step 2)
 *   2. POST /v1/admin/auth/mfa/verify { challenge_token, code }
 *        → access_token (JWT) + expires_at (kept in localStorage)
 *
 * There is no refresh token: when the access token expires the admin logs in again.
 */

const SESSION_KEY = 'b2b_admin_session';
const CHALLENGE_KEY = 'b2b_admin_challenge';

export interface AdminSession {
  /** Empty for a development empty-form login. */
  accessToken: string;
  /** Unix time in milliseconds when the access token stops working. */
  expiresAt: number;
  /** true = development empty-form login (no real token; API calls will return 401). */
  devBypass?: boolean;
}

/**
 * DEVELOPMENT ONLY. With NEXT_PUBLIC_DEV_LOGIN_BYPASS=true in .env.local, submitting the login form
 * EMPTY opens the dashboard without the API, so you can work on screens before you have an account.
 * A filled-in form always goes through the real login. Always off in production builds.
 */
export const DEV_LOGIN_BYPASS =
  process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_DEV_LOGIN_BYPASS === 'true';

const DEV_SESSION_HOURS = 12;

export interface LoginChallenge {
  challengeToken: string;
  enrollmentRequired: boolean;
  /** Unix time in milliseconds when the challenge stops working. */
  expiresAt: number;
}

// ---- storage helpers (storage can throw in private mode, so every access is guarded) ----

function read<T>(storage: () => Storage, key: string): T | null {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: unknown) {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, JSON.stringify(value));
  } catch {}
}

const local = () => window.localStorage;
const sessionStore = () => window.sessionStorage;

// ---- change notifications, so React components re-render on login/logout ----

const listeners = new Set<() => void>();
let cachedSession: AdminSession | null | undefined;

function notify() {
  cachedSession = undefined;
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  // Login/logout in another tab updates this tab too.
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_KEY) notify();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

// ---- access token ----

export function getSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  if (cachedSession !== undefined) return cachedSession;
  const session = read<AdminSession>(local, SESSION_KEY);
  const valid = session && session.expiresAt > Date.now() && (session.accessToken || (DEV_LOGIN_BYPASS && session.devBypass));
  cachedSession = valid ? session : null;
  return cachedSession;
}

export function getAccessToken(): string | null {
  return getSession()?.accessToken || null;
}

/** DEVELOPMENT ONLY: the empty-form login. Does nothing unless DEV_LOGIN_BYPASS is on. */
export function startDevSession(): boolean {
  if (!DEV_LOGIN_BYPASS) return false;
  saveSession({ accessToken: '', expiresAt: Date.now() + DEV_SESSION_HOURS * 3600_000, devBypass: true });
  return true;
}

export function saveSession(session: AdminSession) {
  write(local, SESSION_KEY, session);
  notify();
}

export function clearSession() {
  write(local, SESSION_KEY, null);
  write(sessionStore, CHALLENGE_KEY, null);
  notify();
}

/**
 * React hook: the current session, or null when logged out.
 * Returns `undefined` during server rendering / the first paint, before the browser storage is read.
 */
export function useSession(): AdminSession | null | undefined {
  return useSyncExternalStore(subscribe, getSession, () => undefined);
}

// ---- login challenge (between step 1 and step 2) ----

export function saveChallenge(challenge: LoginChallenge) {
  write(sessionStore, CHALLENGE_KEY, challenge);
}

export function getChallenge(): LoginChallenge | null {
  if (typeof window === 'undefined') return null;
  const challenge = read<LoginChallenge>(sessionStore, CHALLENGE_KEY);
  return challenge && challenge.expiresAt > Date.now() ? challenge : null;
}

export function clearChallenge() {
  write(sessionStore, CHALLENGE_KEY, null);
}

/** The API sends times as Unix seconds; this also accepts milliseconds, to be safe. */
export function toMillis(unixTime: number): number {
  return unixTime < 1e12 ? unixTime * 1000 : unixTime;
}
