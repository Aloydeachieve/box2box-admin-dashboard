'use client';

import { api, type Paginated } from '@/lib/api/client';
import type { AdminAccount } from '@/services/adminService';

/**
 * Admin own account (Swagger tag "Admin own account"): the logged-in admin's own
 * profile, password, sessions and history. Times are Unix seconds.
 */
export const ACCOUNT_ENDPOINTS = {
  account: '/v1/admin/account',
  password: '/v1/admin/account/password',
  sessions: '/v1/admin/account/sessions',
  otherSessions: '/v1/admin/account/sessions/others',
  session: (sessionId: string) => `/v1/admin/account/sessions/${sessionId}`,
  activity: '/v1/admin/account/activity',
  sessionHistory: '/v1/admin/account/session-history',
} as const;

// ---- response types ----

export interface OwnAccount {
  /** Same shape as an admin in Admin management. */
  profile: AdminAccount;
  current_session_id: string;
  security: {
    mfa_required: boolean;
    mfa_enabled: boolean;
    email_verified: boolean;
    phone_verified: boolean;
  };
}

export interface OwnSession {
  id: string;
  /** true for the session this browser is using. */
  current: boolean;
  created_at: number;
  last_activity_at: number;
  last_heartbeat_at: number | null;
  expires_at: number;
  ip_address: string | null;
  user_agent: string | null;
}

export interface SessionRevokeResult {
  revoked_count: number;
  /** true when this browser's own session was ended too. */
  current_revoked: boolean;
  relogin_required: boolean;
}

export interface OwnActivityItem {
  id: string;
  action: string;
  target_type: string;
  target_id: string;
  description: string;
  correlation_id: string | null;
  created_at: number;
}

export interface OwnSessionEvent {
  id: string;
  session_id: string;
  event_type: 'logged_in' | 'logged_out' | 'revoked' | 'expired' | string;
  ip_address: string | null;
  user_agent: string | null;
  location_label: string | null;
  created_at: number;
}

export interface PageQuery {
  page?: number;
  per_page?: number;
}

// ---- calls ----

export function getOwnAccount(signal?: AbortSignal) {
  return api.get<OwnAccount>(ACCOUNT_ENDPOINTS.account, { signal });
}

/**
 * Changes the password. Ends every session, so the admin must log in again.
 * A wrong current password returns 401, which must not log the admin out.
 */
export function changeOwnPassword(currentPassword: string, newPassword: string) {
  return api.put<SessionRevokeResult>(
    ACCOUNT_ENDPOINTS.password,
    { current_password: currentPassword, new_password: newPassword },
    { keepSessionOn401: true },
  );
}

export function listOwnSessions(query: PageQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<OwnSession>>(ACCOUNT_ENDPOINTS.sessions, { query: { ...query }, signal });
}

/** Signs out one of the admin's own sessions. */
export function revokeOwnSession(sessionId: string) {
  return api.delete<SessionRevokeResult>(ACCOUNT_ENDPOINTS.session(sessionId));
}

/** Signs out every session except this browser's. */
export function revokeOtherSessions() {
  return api.delete<SessionRevokeResult>(ACCOUNT_ENDPOINTS.otherSessions);
}

export function listOwnActivity(query: PageQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<OwnActivityItem>>(ACCOUNT_ENDPOINTS.activity, { query: { ...query }, signal });
}

export function listOwnSessionHistory(query: PageQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<OwnSessionEvent>>(ACCOUNT_ENDPOINTS.sessionHistory, { query: { ...query }, signal });
}
