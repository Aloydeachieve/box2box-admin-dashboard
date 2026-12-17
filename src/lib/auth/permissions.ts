'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getMe, type AdminMe } from '@/services/authService';
import { getSession } from '@/lib/auth/session';

/**
 * What the logged-in admin is allowed to see, from GET /v1/admin/auth/me.
 *
 * One dashboard for every admin: the Super Admin sees everything; any other admin sees
 * Dashboard, Account and Logout, plus each section whose permission they have been given.
 *
 * Sections with no backend permission yet (Inventory, Orders, Transactions, …) are Super Admin
 * only. When the backend adds a permission for one, add it to SECTION_PERMISSIONS below and the
 * section appears for every admin who has it.
 */

export type SectionId =
  | 'dashboard'
  | 'account'
  | 'users'
  | 'admin_mgt'
  | 'box_mgt'
  | 'box_regt'
  | 'inventory'
  | 'orders'
  | 'rewards'
  | 'transactions'
  | 'support'
  | 'fraud_alert'
  | 'countries'
  | 'tutorials'
  | 'heat_map';

/**
 * 'everyone' = every logged-in admin. 'super' = Super Admin only (no permission exists yet).
 * A list = the admin needs at least one of these permissions.
 */
const SECTION_PERMISSIONS: Record<SectionId, 'everyone' | 'super' | string[]> = {
  dashboard: 'everyone',
  account: 'everyone',
  users: ['users.view', 'customers.view', 'riders.view', 'owners.view'],
  admin_mgt: ['admins.view', 'branches.view'],
  box_mgt: 'super',
  box_regt: 'super',
  inventory: 'super',
  orders: 'super',
  rewards: 'super',
  transactions: 'super',
  support: 'super',
  fraud_alert: 'super',
  countries: 'super',
  tutorials: 'super',
  heat_map: 'super',
};

/** Which section a page belongs to (first matching prefix wins). */
const PATH_SECTIONS: Array<[string, SectionId]> = [
  ['/dashboard', 'dashboard'],
  ['/account', 'account'],
  ['/users', 'users'],
  ['/admin-mgt', 'admin_mgt'],
  ['/box-management', 'box_mgt'],
  ['/box-registration', 'box_regt'],
  ['/inventory', 'inventory'],
  ['/orders', 'orders'],
  ['/rewards', 'rewards'],
  ['/transactions', 'transactions'],
  ['/support', 'support'],
  ['/fraud-alert', 'fraud_alert'],
  ['/countries', 'countries'],
  ['/tutorials', 'tutorials'],
];

export function sectionForPath(pathname: string): SectionId | null {
  const path = pathname.startsWith('/dashboard/') ? pathname.slice('/dashboard'.length) : pathname;
  const hit = PATH_SECTIONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return hit ? hit[1] : null;
}

export interface AdminAccess {
  /** true until /auth/me has answered (or failed). */
  loading: boolean;
  superAdmin: boolean;
  permissions: string[];
}

const FULL_ACCESS: AdminAccess = { loading: false, superAdmin: true, permissions: [] };
const LOADING: AdminAccess = { loading: true, superAdmin: false, permissions: [] };
/** If /auth/me fails, show only the pages every admin has; the API still guards every action. */
const MINIMAL: AdminAccess = { loading: false, superAdmin: false, permissions: [] };

export function canSee(access: AdminAccess, section: SectionId | null): boolean {
  if (section === null) return access.superAdmin;
  const rule = SECTION_PERMISSIONS[section];
  if (rule === 'everyone') return true;
  if (access.superAdmin) return true;
  if (rule === 'super') return false;
  return rule.some((p) => access.permissions.includes(p));
}

/**
 * DEVELOPMENT ONLY: preview the dashboard as a limited admin. In the browser console run
 *   localStorage.setItem('b2b_preview_permissions', '["users.view"]')   (or '[]' for no permissions)
 * and reload. Remove the key to go back. Ignored in production builds.
 */
function devPreview(): AdminAccess | null {
  if (process.env.NODE_ENV === 'production') return null;
  try {
    const raw = window.localStorage.getItem('b2b_preview_permissions');
    return raw ? { loading: false, superAdmin: false, permissions: JSON.parse(raw) as string[] } : null;
  } catch {
    return null;
  }
}

// ---- one /auth/me call per login, shared by every component ----

let loadedFor: string | null = null;
let current: AdminAccess = LOADING;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: AdminAccess) {
  current = next;
  listeners.forEach((fn) => fn());
}

function load() {
  const session = getSession();
  if (!session) return;
  // The development empty-form login has no token: treat it as the Super Admin so every screen stays reachable.
  if (session.devBypass) {
    loadedFor = 'dev';
    if (current !== FULL_ACCESS) set(FULL_ACCESS);
    return;
  }
  if (loadedFor === session.accessToken || pending) return;
  const token = session.accessToken;
  set(LOADING);
  pending = getMe()
    .then((me: AdminMe) => {
      loadedFor = token;
      set(devPreview() ?? { loading: false, superAdmin: !!me.super_admin, permissions: me.permissions ?? [] });
    })
    .catch(() => {
      loadedFor = token;
      set(MINIMAL);
    })
    .finally(() => {
      pending = null;
    });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** React hook: the logged-in admin's access. Loads it on first use after each login. */
export function useAdminAccess(): AdminAccess {
  const access = useSyncExternalStore(subscribe, () => current, () => LOADING);
  useEffect(() => {
    load();
  });
  return access;
}
