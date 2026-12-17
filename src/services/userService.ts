'use client';

import { api, type Paginated } from '@/lib/api/client';

/**
 * User management (Swagger tags "User management", customers / riders / owners).
 * SuperAdmin only. Ids are users.id. Times are Unix seconds.
 */

export type ManagedRole = 'customer' | 'rider' | 'box_owner';
export type ManagedStatus = 'active' | 'inactive' | 'suspended';

/** Per-role endpoints: /v1/admin/customers, /v1/admin/riders, /v1/admin/owners */
const roleBase = (role: ManagedRole) =>
  role === 'customer' ? '/v1/admin/customers' : role === 'rider' ? '/v1/admin/riders' : '/v1/admin/owners';

export const USER_ENDPOINTS = {
  list: '/v1/admin/users',
  summary: '/v1/admin/users/summary',
  statistics: '/v1/admin/users/statistics',
  one: (role: ManagedRole, id: string) => `${roleBase(role)}/${id}`,
  status: (role: ManagedRole, id: string) => `${roleBase(role)}/${id}/status`,
  bulk: (role: ManagedRole) => `${roleBase(role)}/bulk`,
  activity: (role: ManagedRole, id: string) => `${roleBase(role)}/${id}/activity`,
  sessionHistory: (role: ManagedRole, id: string) => `${roleBase(role)}/${id}/session-history`,
} as const;

// ---- response types ----

export interface ManagedUserProfile {
  role: ManagedRole;
  country_id: string | null;
  state_id: string | null;
  area_id: string | null;
  residential_address: string | null;
  vehicle_type: string | null;
  license_plate: string | null;
}

export interface ManagedUser {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone_number: string | null;
  account_status: ManagedStatus;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: number;
  updated_at: number;
  profiles: ManagedUserProfile[];
  /** Wallet, earnings, deliveries: always empty until those parts of the backend exist. */
  cross_module: {
    available: boolean;
    wallet_total: number | null;
    earnings: number | null;
    deliveries: number | null;
    inventory_impact: number | null;
    reason: string;
  };
}

export interface ManagedUserSummary {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  created_last_30_days: number;
}

export interface UserStatisticsDay {
  day_start: number;
  daily_active_users: number;
  registrations: number;
  partial: boolean;
}

export interface UserStatistics {
  role: ManagedRole | null;
  from: number;
  until: number;
  registrations: number;
  previous_registrations: number;
  registration_growth_percent: number | null;
  distinct_logged_in_users: number;
  days: UserStatisticsDay[];
}

export interface ManagedUserChange {
  user_id: string;
  account_status: 'active' | 'suspended' | 'deleted';
  changed: boolean;
  revoked_sessions: number;
}

export interface ManagedUserBulkResult {
  items: { user_id: string; success: boolean; status: number; data?: ManagedUserChange }[];
}

export interface ManagedUserEvent {
  id: string;
  action: string;
  description: string | null;
  session_id: string | null;
  actor_user_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: number;
}

export interface UserListQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status?: ManagedStatus;
  role?: ManagedRole;
}

// ---- calls ----

export function listUsers(query: UserListQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<ManagedUser>>(USER_ENDPOINTS.list, { query: { ...query }, signal });
}

export function getUsersSummary(signal?: AbortSignal) {
  return api.get<ManagedUserSummary>(USER_ENDPOINTS.summary, { signal });
}

export function getUserStatistics(query: { from: number; until: number; role?: ManagedRole }, signal?: AbortSignal) {
  return api.get<UserStatistics>(USER_ENDPOINTS.statistics, { query: { ...query }, signal });
}

export function getManagedUser(role: ManagedRole, id: string, signal?: AbortSignal) {
  return api.get<ManagedUser>(USER_ENDPOINTS.one(role, id), { signal });
}

export function setManagedUserStatus(role: ManagedRole, id: string, action: 'suspend' | 'reactivate') {
  return api.put<ManagedUserChange>(USER_ENDPOINTS.status(role, id), { action });
}

/** Needs the SuperAdmin's own password. A wrong password returns 401, which must not log the admin out. */
export function deleteManagedUser(role: ManagedRole, id: string, currentPassword: string) {
  return api.delete<ManagedUserChange>(
    USER_ENDPOINTS.one(role, id),
    { confirmation: 'delete', current_password: currentPassword },
    { keepSessionOn401: true },
  );
}

/** Up to 50 users of one role at a time. Delete needs the SuperAdmin's password. */
export function bulkManagedUsers(
  role: ManagedRole,
  userIds: string[],
  action: 'suspend' | 'reactivate' | 'delete',
  currentPassword?: string,
) {
  const body =
    action === 'delete'
      ? { user_ids: userIds, action, confirmation: 'delete', current_password: currentPassword }
      : { user_ids: userIds, action };
  return api.post<ManagedUserBulkResult>(USER_ENDPOINTS.bulk(role), body, { keepSessionOn401: true });
}

export function listManagedUserActivity(role: ManagedRole, id: string, query: { page?: number; per_page?: number } = {}, signal?: AbortSignal) {
  return api.get<Paginated<ManagedUserEvent>>(USER_ENDPOINTS.activity(role, id), { query: { ...query }, signal });
}

export function listManagedUserSessionHistory(role: ManagedRole, id: string, query: { page?: number; per_page?: number } = {}, signal?: AbortSignal) {
  return api.get<Paginated<ManagedUserEvent>>(USER_ENDPOINTS.sessionHistory(role, id), { query: { ...query }, signal });
}

// ---- display helpers ----

export const ROLE_LABELS: Record<ManagedRole, 'Customer' | 'Rider' | 'Box owner'> = {
  customer: 'Customer',
  rider: 'Rider',
  box_owner: 'Box owner',
};

export const STATUS_LABELS: Record<ManagedStatus, 'Active' | 'Inactive' | 'Suspended'> = {
  active: 'Active',
  inactive: 'Inactive',
  suspended: 'Suspended',
};

export const managedUserName = (u: Pick<ManagedUser, 'first_name' | 'last_name' | 'email' | 'phone_number'>) =>
  [u.first_name, u.last_name].filter(Boolean).join(' ').trim() || u.email || u.phone_number || 'Unnamed user';

/** Unix seconds → "May 02, 2025" */
export const formatJoinedDate = (unixSeconds: number | null | undefined) =>
  unixSeconds
    ? new Date(unixSeconds * 1000).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    : '—';

/** Looks like a real users.id (the screens still use sample ids like "1" when opened directly). */
export const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
