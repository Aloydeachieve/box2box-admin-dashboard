'use client';

import { api, type Paginated } from '@/lib/api/client';

/**
 * Admin management (Swagger tag "Admin management").
 * Every write is Super Admin only. Times are Unix seconds.
 */
export const ADMIN_ENDPOINTS = {
  list: '/v1/admin/admins',
  one: (adminId: string) => `/v1/admin/admins/${adminId}`,
  enabled: (adminId: string) => `/v1/admin/admins/${adminId}/enabled`,
  resendInvitation: (adminId: string) => `/v1/admin/admins/${adminId}/invitation/resend`,
  roles: (adminId: string) => `/v1/admin/admins/${adminId}/roles`,
  branch: (adminId: string) => `/v1/admin/admins/${adminId}/branch`,
  activity: (adminId: string) => `/v1/admin/admins/${adminId}/activity`,
  sessionHistory: (adminId: string) => `/v1/admin/admins/${adminId}/session-history`,
  summary: (adminId: string) => `/v1/admin/admins/${adminId}/summary`,
  staffRoles: '/v1/admin/staff-roles',
  permissionGroups: '/v1/admin/permission-groups',
} as const;

// ---- response types ----

export interface NamedRef {
  id: string;
  name: string;
}

export type PresenceStatus = 'online' | 'offline' | 'disabled';

export interface AdminPresence {
  user_id: string;
  status: PresenceStatus;
  last_heartbeat_at: number | null;
  /** All-time estimate, not limited to a date range. */
  connected_duration_seconds: number;
  connected_duration_updated_at: number | null;
  heartbeat_interval_seconds: number;
  presence_window_seconds: number;
}

export interface AdminAccount {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone_number: string | null;
  account_status: string;
  /** Invited but has not set a password yet. */
  activation_pending: boolean;
  branch: NamedRef | null;
  /** Staff labels: customer_support, warehouse_manager, branch_manager, branch_admin. */
  roles: NamedRef[];
  /** Direct permission grants, e.g. "orders.view". */
  permissions: NamedRef[];
  created_at: number;
  added_by_user_id: string | null;
  presence: AdminPresence;
}

export interface AdminListQuery {
  q?: string;
  page?: number;
  per_page?: number;
  statuses?: PresenceStatus[];
  /** Comma-separated ids. */
  branch_ids?: string;
  role_ids?: string;
  permission_ids?: string;
}

export interface AdminInviteInput {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  branch_id: string;
  role_ids?: string[];
  permission_ids?: string[];
}

export interface AdminInviteResult {
  user_id: string;
  expires_at: number;
  delivery: string;
  delivery_status: string;
}

export interface PeriodQuery {
  from?: number;
  until?: number;
  page?: number;
  per_page?: number;
}

export interface AdminActivityItem {
  id: string;
  action: string;
  target_type: string;
  target_id: string;
  description: string;
  correlation_id: string;
  created_at: number;
}

export interface AdminSessionEvent {
  id: string;
  session_id: string;
  /** e.g. login, logout, revoked */
  event_type: string;
  ip_address: string | null;
  user_agent: string | null;
  location_label: string | null;
  created_at: number;
}

export interface PeriodPage<T> extends Paginated<T> {
  from: number;
  until: number;
}

export interface AdminSummary {
  user_id: string;
  from: number;
  until: number;
  total_actions: number;
  by_day: { day_start: number; total_actions: number }[];
  presence: AdminPresence;
  /** The backend sends null until these figures exist. */
  admin_impact: number | null;
  inventory_impact: number | null;
  impact_unavailable_reason: string | null;
}

export interface PermissionGroup {
  key: string;
  label: string;
  permissions: NamedRef[];
}

// ---- calls ----

export function listAdmins(query: AdminListQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<AdminAccount>>(ADMIN_ENDPOINTS.list, { query: { ...query }, signal });
}

export function getAdmin(adminId: string, signal?: AbortSignal) {
  return api.get<AdminAccount>(ADMIN_ENDPOINTS.one(adminId), { signal });
}

/** Sends an invitation. The new admin starts inactive until they accept it. */
export function inviteAdmin(input: AdminInviteInput) {
  return api.post<AdminInviteResult>(ADMIN_ENDPOINTS.list, input);
}

/**
 * Sends a fresh invitation email to an admin who has not activated yet (Super Admin only).
 * Every older invite link stops working. 202 = queued for sending, not proof it was delivered.
 */
export function resendAdminInvitation(adminId: string) {
  return api.post<AdminInviteResult>(ADMIN_ENDPOINTS.resendInvitation(adminId), {});
}

/** true = active, false = disabled. Invited admins who have not accepted cannot be enabled. */
export function setAdminEnabled(adminId: string, enabled: boolean) {
  return api.put<AdminAccount>(ADMIN_ENDPOINTS.enabled(adminId), { enabled });
}

export interface AdminDeleteResult {
  user_id: string;
  admin_deleted: boolean;
  revoked_sessions: number;
  branch_unassigned: boolean;
}

/**
 * DELETE: removes an ordinary admin. Needs the word "delete" and the Super Admin's own password.
 * A wrong password returns 401, which must not log the Super Admin out.
 */
export function deleteAdmin(adminId: string, currentPassword: string) {
  return api.delete<AdminDeleteResult>(
    ADMIN_ENDPOINTS.one(adminId),
    { confirmation: 'delete', current_password: currentPassword },
    { keepSessionOn401: true },
  );
}

/** PATCH: first and last name only (email/phone have their own verification flow). Signs that admin out. */
export function updateAdminName(adminId: string, firstName: string, lastName: string) {
  return api.patch<AdminAccount>(ADMIN_ENDPOINTS.one(adminId), { first_name: firstName, last_name: lastName });
}

/** PUT: replaces the admin's staff roles ([] removes all). Signs that admin out. */
export function setAdminRoles(adminId: string, roleIds: string[]) {
  return api.put<AdminAccount>(ADMIN_ENDPOINTS.roles(adminId), { role_ids: roleIds });
}

/** PUT: assigns one branch, or null to remove it. Signs that admin out. */
export function setAdminBranch(adminId: string, branchId: string | null) {
  return api.put<AdminAccount>(ADMIN_ENDPOINTS.branch(adminId), { branch_id: branchId });
}

export function getAdminSummary(adminId: string, period: Pick<PeriodQuery, 'from' | 'until'> = {}, signal?: AbortSignal) {
  return api.get<AdminSummary>(ADMIN_ENDPOINTS.summary(adminId), { query: { ...period }, signal });
}

export function getAdminActivity(adminId: string, query: PeriodQuery = {}, signal?: AbortSignal) {
  return api.get<PeriodPage<AdminActivityItem>>(ADMIN_ENDPOINTS.activity(adminId), { query: { ...query }, signal });
}

export function getAdminSessionHistory(adminId: string, query: PeriodQuery = {}, signal?: AbortSignal) {
  return api.get<PeriodPage<AdminSessionEvent>>(ADMIN_ENDPOINTS.sessionHistory(adminId), { query: { ...query }, signal });
}

export function listStaffRoles() {
  return api.get<{ items: NamedRef[] }>(ADMIN_ENDPOINTS.staffRoles).then((d) => d.items);
}

export function listPermissionGroups() {
  return api.get<{ items: PermissionGroup[] }>(ADMIN_ENDPOINTS.permissionGroups).then((d) => d.items);
}

// ---- display helpers ----

/** "branch_manager" → "Branch manager" */
export function roleLabel(name: string) {
  const s = name.replace(/[_.]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** First + last name, or the email when the name is empty. */
export function adminDisplayName(a: Pick<AdminAccount, 'first_name' | 'last_name' | 'email'>) {
  const name = [a.first_name, a.last_name].filter(Boolean).join(' ').trim();
  return name || a.email;
}

/** Unix seconds → "Jun 24, 2026 | 11:15 AM" */
export function formatUnixDateTime(unixSeconds: number | null | undefined) {
  if (!unixSeconds) return '—';
  const d = new Date(unixSeconds * 1000);
  const date = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${date} | ${time}`;
}

/** "Ada Grace Obi" → first "Ada", last "Grace Obi". The API needs both. */
export function splitFullName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] ?? '', last: parts.slice(1).join(' ') };
}
