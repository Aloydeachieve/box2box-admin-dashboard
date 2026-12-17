'use client';

import { api } from '@/lib/api/client';
import {
  clearChallenge,
  clearSession,
  getChallenge,
  saveChallenge,
  saveSession,
  toMillis,
} from '@/lib/auth/session';

/**
 * Admin authentication (Swagger tag "Admin authentication").
 * Every screen talks to the backend through a service like this one, never with raw fetch calls.
 */
export const AUTH_ENDPOINTS = {
  login: '/v1/admin/auth/login',
  mfaEnrollment: '/v1/admin/auth/mfa/enrollment',
  mfaVerify: '/v1/admin/auth/mfa/verify',
  logout: '/v1/admin/auth/logout',
  me: '/v1/admin/auth/me',
  heartbeat: '/v1/admin/auth/heartbeat',
  activationComplete: '/v1/admin/activation/complete',
} as const;

// ---- response types (the `data` part of each response) ----

export interface LoginChallengeResponse {
  challenge_token: string;
  /** true = this admin has never set up an authenticator app. */
  enrollment_required: boolean;
  /** Seconds, always 300. */
  expires_in: number;
}

export interface MfaEnrollmentResponse {
  setup_key: string;
  provisioning_uri: string;
  qr_svg: string;
}

export interface AdminSessionResponse {
  access_token: string;
  token_type: 'Bearer';
  /** Unix seconds. */
  expires_at: number;
  /** One-time recovery codes. */
  backup_codes: string[];
}

export interface AdminMe {
  user_id: string;
  session_id: string;
  super_admin: boolean;
  permissions: string[];
  branch_id: string | null;
}

// ---- calls ----

/** Step 1: check email + password. Returns the challenge needed for the 2FA step. */
export async function login(email: string, password: string) {
  const data = await api.post<LoginChallengeResponse>(
    AUTH_ENDPOINTS.login,
    { email: email.trim(), password },
    { auth: false },
  );
  const challenge = {
    challengeToken: data.challenge_token,
    enrollmentRequired: data.enrollment_required,
    expiresAt: Date.now() + (data.expires_in || 300) * 1000,
  };
  saveChallenge(challenge);
  return challenge;
}

/** First-time 2FA setup: the QR code and setup key for an authenticator app. */
export async function getMfaEnrollment() {
  const challenge = getChallenge();
  if (!challenge) throw new Error('Your login expired. Please enter your email and password again.');
  return api.post<MfaEnrollmentResponse>(
    AUTH_ENDPOINTS.mfaEnrollment,
    { challenge_token: challenge.challengeToken },
    { auth: false },
  );
}

/** Step 2: the 6-digit authenticator code. On success the admin is logged in. */
export async function verifyMfa(code: string) {
  const challenge = getChallenge();
  if (!challenge) throw new Error('Your login expired. Please enter your email and password again.');
  const data = await api.post<AdminSessionResponse>(
    AUTH_ENDPOINTS.mfaVerify,
    { challenge_token: challenge.challengeToken, code: code.trim() },
    { auth: false },
  );
  clearChallenge();
  saveSession({ accessToken: data.access_token, expiresAt: toMillis(data.expires_at) });
  return data;
}

/** Who is logged in: permissions, branch and whether they are a super admin. */
export function getMe() {
  return api.get<AdminMe>(AUTH_ENDPOINTS.me);
}

/** Keeps this admin "Online" in Admin management. The backend expects one call every 60 seconds. */
export function sendHeartbeat() {
  return api.post(AUTH_ENDPOINTS.heartbeat, {});
}

/** Revokes the session on the server, then logs out locally even if that call fails. */
export async function logout() {
  try {
    await api.post(AUTH_ENDPOINTS.logout);
  } catch {}
  clearSession();
}

// ---- invitation (new admin sets their password from the emailed link) ----

/** The API's rule for admin passwords. */
export const MIN_ADMIN_PASSWORD_LENGTH = 12;

/** Invite tokens are exactly 64 hexadecimal characters. */
export function isActivationToken(token: string) {
  return /^[0-9a-fA-F]{64}$/.test(token);
}

/**
 * Uses the one-time invite token (valid 24 hours) to set the new admin's password.
 * 401 = the link is wrong, used, replaced or expired. After this the admin logs in and enrolls 2FA.
 */
export async function activateAdmin(token: string, password: string): Promise<{ goStraightTo2fa: boolean }> {
  const data = await api.post<Partial<LoginChallengeResponse> | null>(
    AUTH_ENDPOINTS.activationComplete,
    { token, password },
    { auth: false },
  );
  // Today the API returns nothing here, so the new admin must log in once. If the backend starts
  // returning a login challenge (like /auth/login does), we skip the login page and open the
  // Google Authenticator setup straight away.
  if (data?.challenge_token) {
    saveChallenge({
      challengeToken: data.challenge_token,
      enrollmentRequired: data.enrollment_required ?? true,
      expiresAt: Date.now() + (data.expires_in || 300) * 1000,
    });
    return { goStraightTo2fa: true };
  }
  return { goStraightTo2fa: false };
}
