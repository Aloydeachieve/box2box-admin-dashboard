'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Check,
  User,
  Trash2,
  Ban,
  CheckCircle,
  X,
} from 'lucide-react';
import { UserConfirmModal, UserActionType } from '@/components/users/UserConfirmModal';
import { useAdmin } from '@/components/layout/AdminContext';
import { ConfirmPasswordModal } from '@/components/admin-mgt/ConfirmPasswordModal';
import { getApiErrorMessage } from '@/lib/api/errors';
import {
  listUsers,
  getUsersSummary,
  getUserStatistics,
  setManagedUserStatus,
  deleteManagedUser,
  bulkManagedUsers,
  managedUserName,
  formatJoinedDate,
  ROLE_LABELS,
  STATUS_LABELS,
  type ManagedRole,
  type ManagedStatus,
  type ManagedUser,
  type ManagedUserSummary,
  type UserStatistics,
} from '@/services/userService';

export interface UserRowData {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  location: string;
  dateJoined: string;
  userType: 'Customer' | 'Box owner' | 'Rider';
  walletBalance: string;
  status: 'Active' | 'Inactive' | 'Suspended';
  riderScore?: string;
  acceptanceRate?: string;
  avgDeliveryTime?: string;
  totalOrders?: number;
  earnings?: string;
  /** Role used for this row's actions (API endpoints are per role) */
  role: ManagedRole;
  /** All of the user's roles, e.g. "Customer, Rider" */
  typeLabel: string;
}

const PAGE_SIZE = 50; // bulk actions accept at most 50 users, so "select all" stays within one call
const TAB_ROLE: Record<'all' | 'box_owner' | 'customer' | 'rider', ManagedRole | undefined> = {
  all: undefined,
  box_owner: 'box_owner',
  customer: 'customer',
  rider: 'rider',
};
const SAMPLE_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80';

/** API user → table row. Location, wallet and rider numbers are not in the API yet, so they stay as sample values. */
const toRow = (u: ManagedUser, tabRole: ManagedRole | undefined): UserRowData => {
  const role = tabRole ?? u.profiles[0]?.role ?? 'customer';
  const profile = u.profiles.find((pr) => pr.role === role) ?? u.profiles[0];
  return {
    id: u.id,
    name: managedUserName(u),
    phone: u.phone_number || '—',
    email: u.email || '—',
    avatar: SAMPLE_AVATAR,
    location: profile?.residential_address || 'Wuse II, Abuja, Nigeria',
    dateJoined: formatJoinedDate(u.created_at),
    userType: ROLE_LABELS[role],
    typeLabel: u.profiles.length > 0 ? u.profiles.map((pr) => ROLE_LABELS[pr.role]).join(', ') : ROLE_LABELS[role],
    walletBalance: '₦300,000,000,000',
    status: STATUS_LABELS[u.account_status],
    riderScore: '78%',
    acceptanceRate: '90%',
    avgDeliveryTime: '7 mins',
    totalOrders: 40,
    earnings: '₦300,000,000,000',
    role,
  };
};

// ---- chart geometry (same shapes as the design, sized from real numbers) ----
/** Point on the half-circle gauge (center 80,75, radius 60) at fraction f of the way from left to right */
const gaugePoint = (f: number, r = 60) => {
  const a = Math.PI * (1 - f);
  return { x: 80 + r * Math.cos(a), y: 75 - r * Math.sin(a) };
};
const gaugeArc = (f0: number, f1: number) => {
  const a = gaugePoint(f0);
  const b = gaugePoint(Math.min(f1, 0.9999));
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A 60 60 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};
/** Pie slice (center 50,50, radius 45) from fraction f0 to f1, clockwise from the top */
const piePoint = (f: number, r = 45) => ({ x: 50 + r * Math.sin(2 * Math.PI * f), y: 50 - r * Math.cos(2 * Math.PI * f) });
const pieSlice = (f0: number, f1: number) => {
  const a = piePoint(f0);
  const b = piePoint(Math.min(f1, 0.9999));
  return `M 50 50 L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A 45 45 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
};
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const fmt = (n: number | undefined) => (n === undefined ? '—' : n.toLocaleString());

/** "This week" dropdown → statistics window */
const periodWindow = (period: string) => {
  const until = Math.floor(Date.now() / 1000);
  if (period === 'Today') {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return { from: Math.floor(d.getTime() / 1000), until };
  }
  const days = period === 'This month' ? 30 : period === 'This year' ? 365 : 7;
  return { from: until - days * 86400, until };
};

// Customers and riders open their own profile views; box owners keep the owner view
const userProfilePath = (id: string, userType: string) =>
  userType === 'Customer' ? `/users/${id}?type=customer` : userType === 'Rider' ? `/users/${id}?type=rider` : `/users/${id}`;

export default function UsersManagementPage() {
  const router = useRouter();
  const { isLightMode } = useAdmin();

  const [activeTab, setActiveTab] = useState<'all' | 'box_owner' | 'customer' | 'rider'>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive' | 'Suspended'>('All');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [timePeriod, setTimePeriod] = useState('This week');
  const [showTimeMenu, setShowTimeMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Confirmation Modal state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmActionType, setConfirmActionType] = useState<UserActionType>('suspend');
  const [confirmIsBulk, setConfirmIsBulk] = useState(false);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);

  // Success Toast state
  const [toastMessage, setToastMessage] = useState<{ title: string; subtitle: string; type: UserActionType } | null>(null);

  // Data from the API (GET /v1/admin/users and friends)
  const [users, setUsers] = useState<UserRowData[]>([]);
  // Which request the table is showing; loading = the current request has not answered yet
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pageNow, setPageNow] = useState(1);
  const [pageTotal, setPageTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const reloadUsers = useCallback(() => setReloadKey((k) => k + 1), []);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [summary, setSummary] = useState<ManagedUserSummary | null>(null);
  const [roleCounts, setRoleCounts] = useState<Partial<Record<ManagedRole, number>>>({});
  const [stats, setStats] = useState<UserStatistics | null>(null);
  // Delete step 2: SuperAdmin password
  const [passwordStep, setPasswordStep] = useState<{ ids: string[]; name?: string } | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  // Row action menu position (fixed, so the table never clips it — Rule 9)
  const [menuPos, setMenuPos] = useState<{ right: number; top?: number; bottom?: number } | null>(null);

  // Back to page 1 (and clear the selection) when the tab, status or search changes
  const resetPaging = () => {
    setPageNow(1);
    setSelectedUserIds([]);
  };

  // Search waits for typing to pause
  useEffect(() => {
    const t = setTimeout(() => {
      const next = searchQuery.trim();
      setDebouncedSearch((prev) => {
        if (prev !== next) resetPaging();
        return next;
      });
    }, 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const requestKey = JSON.stringify([activeTab, statusFilter, debouncedSearch, pageNow, reloadKey]);
  const isLoading = loadedKey !== requestKey;

  // Table rows
  useEffect(() => {
    const controller = new AbortController();
    const role = TAB_ROLE[activeTab];
    listUsers(
      {
        page: pageNow,
        per_page: PAGE_SIZE,
        q: debouncedSearch || undefined,
        status: statusFilter === 'All' ? undefined : (statusFilter.toLowerCase() as ManagedStatus),
        role,
      },
      controller.signal
    )
      .then((d) => {
        setUsers(d.items.map((u) => toRow(u, role)));
        setPageTotal(d.total);
        setLoadError(null);
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setLoadError(getApiErrorMessage(err, 'Could not load users.'));
        setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [activeTab, statusFilter, debouncedSearch, pageNow, reloadKey, requestKey]);

  // Totals: summary and one count per role (for the tabs and the Total users chart)
  useEffect(() => {
    const controller = new AbortController();
    getUsersSummary(controller.signal)
      .then(setSummary)
      .catch(() => {});
    (['box_owner', 'customer', 'rider'] as ManagedRole[]).forEach((role) => {
      listUsers({ role, per_page: 1 }, controller.signal)
        .then((d) => setRoleCounts((prev) => ({ ...prev, [role]: d.total })))
        .catch(() => {});
    });
    return () => controller.abort();
  }, [reloadKey]);

  // Statistics for the "This week" dropdown (active users, growth)
  useEffect(() => {
    const controller = new AbortController();
    getUserStatistics(periodWindow(timePeriod), controller.signal)
      .then(setStats)
      .catch(() => !controller.signal.aborted && setStats(null));
    return () => controller.abort();
  }, [timePeriod, reloadKey]);

  // Close the row menu on any outside click, scroll or resize
  useEffect(() => {
    if (!activeActionMenuId) return;
    const close = () => {
      setActiveActionMenuId(null);
      setMenuPos(null);
    };
    document.addEventListener('click', close);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('click', close);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [activeActionMenuId]);

  const handleToggleSelectAll = () => {
    if (selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map((u) => u.id));
    }
  };

  const handleToggleSelectUser = (id: string) => {
    if (selectedUserIds.includes(id)) {
      setSelectedUserIds(selectedUserIds.filter((item) => item !== id));
    } else {
      setSelectedUserIds([...selectedUserIds, id]);
    }
  };

  // Trigger Confirmation Modal for Single User
  const openSingleUserModal = (userId: string, action: UserActionType) => {
    setTargetUserId(userId);
    setConfirmActionType(action);
    setConfirmIsBulk(false);
    setConfirmModalOpen(true);
    setActiveActionMenuId(null);
  };

  // Trigger Confirmation Modal for Bulk Users
  const openBulkModal = (action: UserActionType) => {
    if (selectedUserIds.length === 0) return;
    setTargetUserId(null);
    setConfirmActionType(action);
    setConfirmIsBulk(true);
    setConfirmModalOpen(true);
  };

  const showToast = (msg: { title: string; subtitle: string; type: UserActionType }) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  /** Runs suspend / reactivate / delete on users, one bulk call per role (API endpoints are per role). */
  const runOnUsers = async (ids: string[], action: 'suspend' | 'reactivate' | 'delete', password?: string) => {
    const byRole = new Map<ManagedRole, string[]>();
    ids.forEach((id) => {
      const row = users.find((u) => u.id === id);
      if (!row) return;
      byRole.set(row.role, [...(byRole.get(row.role) ?? []), id]);
    });
    let done = 0;
    let wrongPassword = false;
    for (const [role, roleIds] of byRole) {
      const result = await bulkManagedUsers(role, roleIds, action, password);
      result.items.forEach((item) => {
        if (item.success) done += 1;
        else if (item.status === 401) wrongPassword = true;
      });
    }
    return { done, wrongPassword };
  };

  // Perform action after confirmation (delete goes on to the password step)
  const handleExecuteConfirmedAction = async () => {
    const ids = confirmIsBulk ? selectedUserIds : targetUserId ? [targetUserId] : [];
    const targetUser = !confirmIsBulk ? users.find((u) => u.id === targetUserId) : undefined;
    const name = targetUser ? targetUser.name : 'this user';
    setConfirmModalOpen(false);
    if (ids.length === 0) return;

    if (confirmActionType === 'delete') {
      setPasswordError(null);
      setPasswordStep({ ids, name: targetUser?.name });
      return;
    }

    const action = confirmActionType;
    try {
      if (!confirmIsBulk && targetUser) {
        await setManagedUserStatus(targetUser.role, targetUser.id, action);
        showToast({
          title: action === 'suspend' ? 'User suspended' : 'User reactivated',
          subtitle: `You successfully ${action === 'suspend' ? 'suspended' : 'reactivated'} ${name}`,
          type: action,
        });
      } else {
        const { done } = await runOnUsers(ids, action);
        showToast({
          title: action === 'suspend' ? 'User suspended' : 'User reactivated',
          subtitle: `You successfully ${action === 'suspend' ? 'suspended' : 'reactivated'} ${done} of ${ids.length} users`,
          type: action,
        });
        setSelectedUserIds([]);
      }
      reloadUsers();
    } catch (err) {
      showToast({ title: 'Action failed', subtitle: getApiErrorMessage(err, 'Please try again.'), type: 'delete' });
    }
  };

  // Delete step 2: password typed in ConfirmPasswordModal
  const handleDeleteWithPassword = async (password: string) => {
    if (!passwordStep) return;
    const { ids, name } = passwordStep;
    try {
      if (ids.length === 1) {
        const row = users.find((u) => u.id === ids[0]);
        if (!row) return;
        await deleteManagedUser(row.role, row.id, password);
      } else {
        const { done, wrongPassword } = await runOnUsers(ids, 'delete', password);
        if (done === 0 && wrongPassword) {
          const e = new Error('wrong password') as Error & { status: number };
          e.status = 401;
          throw e;
        }
      }
      setPasswordStep(null);
      setPasswordError(null);
      setSelectedUserIds([]);
      showToast({
        title: 'User deleted',
        subtitle: ids.length === 1 ? `You successfully deleted ${name ?? 'this user'}` : `You successfully deleted ${ids.length} users`,
        type: 'delete',
      });
      reloadUsers();
    } catch (err) {
      const status = (err as { status?: number })?.status;
      setPasswordError(
        status === 401 ? 'That password is not correct. Please try again.' : getApiErrorMessage(err, 'Could not delete. Please try again.')
      );
      throw err;
    }
  };

  // Rows already come filtered by the API (tab, status, search)
  const filteredUsers = users;
  const pageStart = pageTotal === 0 ? 0 : (pageNow - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(pageNow * PAGE_SIZE, pageTotal);
  const canPrev = pageNow > 1;
  const canNext = pageEnd < pageTotal;

  // Stat card numbers
  const ownerCount = roleCounts.box_owner ?? 0;
  const riderCount = roleCounts.rider ?? 0;
  const customerCount = roleCounts.customer ?? 0;
  const roleSum = ownerCount + riderCount + customerCount;
  const fOwner = roleSum > 0 ? ownerCount / roleSum : 0;
  const fRider = roleSum > 0 ? riderCount / roleSum : 0;
  const statusTotal = summary ? summary.active + summary.inactive + summary.suspended : 0;
  const fActive = statusTotal > 0 && summary ? summary.active / statusTotal : 0;
  const fSuspended = statusTotal > 0 && summary ? summary.suspended / statusTotal : 0;
  const activeUsers = stats?.distinct_logged_in_users;
  const activePct = summary && activeUsers !== undefined ? pct(activeUsers, summary.total) : 0;
  const growth = stats?.registration_growth_percent;
  const growthText = growth === null || growth === undefined ? '—' : `${growth >= 0 ? '+' : ''}${Math.round(growth)}%`;
  const colSpan = activeTab === 'rider' ? 9 : 8;

  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const cardBorder = isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
      {/* 1. Header / Subheader */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-outfit), sans-serif',
              fontSize: '18px',
              fontWeight: 700,
              color: textColor,
              margin: '0 0 4px 0',
            }}
          >
            User Management
          </h1>
          <p style={{ fontSize: '12px', color: subtextColor, margin: 0 }}>
            View and manage all users, filter by country, user type or status
          </p>
        </div>

        {/* Time period filter dropdown (This week ▾) */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowTimeMenu(!showTimeMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
              border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.08)',
              color: textColor,
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            <span>{timePeriod}</span>
            <ChevronDown size={14} color={subtextColor} />
          </button>

          {showTimeMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '4px',
                width: '120px',
                backgroundColor: isLightMode ? '#FFFFFF' : '#1E1E22',
                borderRadius: '8px',
                border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.15)',
                padding: '4px',
                zIndex: 30,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
              }}
            >
              {['Today', 'This week', 'This month', 'This year'].map((tp) => (
                <div
                  key={tp}
                  onClick={() => {
                    setTimePeriod(tp);
                    setShowTimeMenu(false);
                  }}
                  style={{
                    padding: '6px 10px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    color: textColor,
                    cursor: 'pointer',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#2A2A30')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {tp}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Top 5 User Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(210px, 1fr))',
          gap: '14px',
          overflowX: 'auto',
          scrollbarWidth: 'thin',
          paddingBottom: '4px',
        }}
        className="user-stats-row"
      >
        {/* Card 1: Total users */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: cardBorder,
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '170px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', color: subtextColor }}>Total users</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>{fmt(summary?.total)}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: subtextColor, marginTop: '4px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0C4A4D' }} /> Box owner
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F5C842' }} /> Rider
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#B37D14' }} /> Customer
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0 0 0' }}>
            <svg width="150" height="75" viewBox="0 0 160 80">
              <path d="M 20 75 A 60 60 0 0 1 140 75" fill="none" stroke="#222226" strokeWidth="22" />
              {/* Split by role: Box owner, Rider, Customer (counts from the API) */}
              {roleSum > 0 && (
                <>
                  {fOwner > 0 && <path d={gaugeArc(0, fOwner)} fill="none" stroke="#0C4A4D" strokeWidth="22" />}
                  {fRider > 0 && <path d={gaugeArc(fOwner, fOwner + fRider)} fill="none" stroke="#F5C842" strokeWidth="22" />}
                  {fOwner + fRider < 1 && <path d={gaugeArc(fOwner + fRider, 1)} fill="none" stroke="#B37D14" strokeWidth="22" />}
                  {[
                    { f0: 0, f1: fOwner, color: '#FFFFFF' },
                    { f0: fOwner, f1: fOwner + fRider, color: '#000000' },
                    { f0: fOwner + fRider, f1: 1, color: '#FFFFFF' },
                  ]
                    .filter((seg) => seg.f1 - seg.f0 >= 0.08)
                    .map((seg) => {
                      const mid = gaugePoint((seg.f0 + seg.f1) / 2);
                      return (
                        <text key={seg.f0} x={mid.x} y={mid.y + 3} fill={seg.color} fontSize="8" fontWeight="700" textAnchor="middle">
                          {Math.round((seg.f1 - seg.f0) * 100)}%
                        </text>
                      );
                    })}
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Card 2: Active users */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: cardBorder,
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '170px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', color: subtextColor }}>Active users</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>{fmt(activeUsers)}</span>
            </div>
            <div style={{ fontSize: '10px', color: '#71717A', marginTop: '2px' }}>Users who login daily</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <svg width="150" height="75" viewBox="0 0 160 80">
              <path d="M 20 75 A 60 60 0 0 1 140 75" fill="none" stroke="#222226" strokeWidth="20" strokeLinecap="round" />
              {activePct > 0 && (
                <path d={gaugeArc(0, activePct / 100)} fill="none" stroke="#F5C842" strokeWidth="20" strokeLinecap="round" />
              )}
            </svg>
            <div
              style={{
                position: 'absolute',
                bottom: '2px',
                textAlign: 'center',
                width: '100%',
              }}
            >
              <div style={{ fontSize: '9px', color: subtextColor }}>Active users</div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: textColor }}>{activePct}%</div>
            </div>
          </div>
        </div>

        {/* Card 3: Users by status */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: cardBorder,
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '170px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '2px' }}>Users by status</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: subtextColor }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F5C842' }} /> Active
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4B5563' }} /> Inactive
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#EF4444' }} /> Suspended
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
            <svg width="86" height="86" viewBox="0 0 100 100">
              {/* Active / Suspended / Inactive shares (GET /v1/admin/users/summary) */}
              {statusTotal > 0 &&
                [
                  { f0: 0, f1: fActive, fill: '#F5C842', text: '#000000' },
                  { f0: fActive, f1: fActive + fSuspended, fill: '#EF4444', text: '#FFFFFF' },
                  { f0: fActive + fSuspended, f1: 1, fill: '#E5E7EB', text: '#111827' },
                ]
                  .filter((seg) => seg.f1 - seg.f0 > 0)
                  .map((seg) => {
                    const mid = piePoint((seg.f0 + seg.f1) / 2, 26);
                    return (
                      <React.Fragment key={seg.fill}>
                        {seg.f1 - seg.f0 >= 0.9999 ? (
                          <circle cx="50" cy="50" r="45" fill={seg.fill} />
                        ) : (
                          <path d={pieSlice(seg.f0, seg.f1)} fill={seg.fill} />
                        )}
                        {seg.f1 - seg.f0 >= 0.08 && (
                          <text x={mid.x} y={mid.y + 3} fill={seg.text} fontSize="8.5" fontWeight="700" textAnchor="middle">
                            {Math.round((seg.f1 - seg.f0) * 100)}%
                          </text>
                        )}
                      </React.Fragment>
                    );
                  })}
            </svg>
          </div>
        </div>

        {/* Card 4: User growth */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: cardBorder,
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '170px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '12px', color: textColor, fontWeight: 600 }}>User growth</div>
              <div style={{ fontSize: '10px', color: subtextColor }}>Track user growth over time</div>
            </div>
            <span
              style={{
                fontSize: '10px',
                color: growth !== null && growth !== undefined && growth < 0 ? '#EF4444' : '#10B981',
                backgroundColor: growth !== null && growth !== undefined && growth < 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                padding: '2px 6px',
                borderRadius: '4px',
                fontWeight: 600,
              }}
            >
              {growthText}
            </span>
          </div>

          <div style={{ height: '90px', width: '100%', marginTop: '6px' }}>
            <svg width="100%" height="100%" viewBox="0 0 240 90" preserveAspectRatio="none">
              <defs>
                <linearGradient id="userGrowthRichGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5C842" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F5C842" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line x1="26" y1="10" x2="236" y2="10" stroke={isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.06)'} strokeDasharray="2,2" />
              <line x1="26" y1="24" x2="236" y2="24" stroke={isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.06)'} strokeDasharray="2,2" />
              <line x1="26" y1="38" x2="236" y2="38" stroke={isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.06)'} strokeDasharray="2,2" />
              <line x1="26" y1="52" x2="236" y2="52" stroke={isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.06)'} strokeDasharray="2,2" />
              <line x1="26" y1="66" x2="236" y2="66" stroke={isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.06)'} strokeDasharray="2,2" />
              <line x1="26" y1="76" x2="236" y2="76" stroke={isLightMode ? '#D1D5DB' : 'rgba(255,255,255,0.12)'} />

              <text x="2" y="13" fill={subtextColor} fontSize="6.5">10k</text>
              <text x="4" y="27" fill={subtextColor} fontSize="6.5">8k</text>
              <text x="4" y="41" fill={subtextColor} fontSize="6.5">6k</text>
              <text x="4" y="55" fill={subtextColor} fontSize="6.5">4k</text>
              <text x="4" y="69" fill={subtextColor} fontSize="6.5">2k</text>
              <text x="9" y="78" fill={subtextColor} fontSize="6.5">0</text>

              <path
                d="M 30 66 Q 44 48, 60 26 T 90 56 T 120 40 T 150 20 T 180 34 T 210 16 T 234 22 L 234 76 L 30 76 Z"
                fill="url(#userGrowthRichGrad)"
              />

              <path
                d="M 30 66 Q 44 48, 60 26 T 90 56 T 120 40 T 150 20 T 180 34 T 210 16 T 234 22"
                fill="none"
                stroke="#F5C842"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <circle cx="60" cy="26" r="2.5" fill="#F5C842" />
              <circle cx="90" cy="56" r="2" fill="#F5C842" />
              <circle cx="120" cy="40" r="2" fill="#F5C842" />
              <circle cx="150" cy="20" r="2.5" fill="#F5C842" />
              <circle cx="210" cy="16" r="2.5" fill="#F5C842" />

              <text x="30" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Jan</text>
              <text x="50" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Feb</text>
              <text x="70" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Mar</text>
              <text x="90" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Apr</text>
              <text x="110" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">May</text>
              <text x="130" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Jun</text>
              <text x="150" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Jul</text>
              <text x="170" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Aug</text>
              <text x="190" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Sep</text>
              <text x="210" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Oct</text>
              <text x="230" y="86" fill={subtextColor} fontSize="6" textAnchor="middle">Dec</text>
            </svg>
          </div>
        </div>

        {/* Card 5: Aggregate wallet balance */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: cardBorder,
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '170px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '2px' }}>Aggregate wallet balance</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: subtextColor }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0C4A4D' }} /> Box owner
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F5C842' }} /> Rider
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#B37D14' }} /> Customer
              </span>
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-outfit), sans-serif',
                fontSize: '18px',
                fontWeight: 700,
                color: '#F5C842',
                marginBottom: '10px',
              }}
            >
              ₦300,000,000,000
            </div>

            <div style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', width: '100%' }}>
              <div style={{ width: '50%', backgroundColor: '#0C4A4D' }} />
              <div style={{ width: '25%', backgroundColor: '#F5C842' }} />
              <div style={{ width: '25%', backgroundColor: '#B37D14' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', color: subtextColor, marginTop: '4px' }}>
              <span>50%</span>
              <span>25%</span>
              <span>25%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Tabs & Actions Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '6px',
        }}
      >
        {/* Category Tabs: All, Box owner, Customer, Rider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', overflowX: 'auto' }}>
          {[
            { id: 'all', label: `All (${fmt(summary?.total)})` },
            { id: 'box_owner', label: `Box owner (${fmt(roleCounts.box_owner)})` },
            { id: 'customer', label: `Customer (${fmt(roleCounts.customer)})` },
            { id: 'rider', label: `Rider (${fmt(roleCounts.rider)})` },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  resetPaging();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isActive ? '#F5C842' : subtextColor,
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  padding: '6px 0',
                  borderBottom: isActive ? '2px solid #F5C842' : '2px solid transparent',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Search Input & Status Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ position: 'relative', width: '210px' }}>
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
                border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.08)',
                padding: '0 34px 0 12px',
                color: textColor,
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <Search
              size={15}
              color={subtextColor}
              style={{ position: 'absolute', right: '10px', top: '10px', pointerEvents: 'none' }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                height: '36px',
                padding: '0 14px',
                borderRadius: '8px',
                backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
                border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.08)',
                color: textColor,
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <span>Status{statusFilter !== 'All' ? `: ${statusFilter}` : ''}</span>
              <ChevronDown size={14} color={subtextColor} />
            </button>

            {showStatusMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  width: '130px',
                  backgroundColor: isLightMode ? '#FFFFFF' : '#1A1A1E',
                  borderRadius: '8px',
                  border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.15)',
                  padding: '4px',
                  zIndex: 35,
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                }}
              >
                {(['All', 'Active', 'Inactive', 'Suspended'] as const).map((st) => (
                  <div
                    key={st}
                    onClick={() => {
                      setStatusFilter(st);
                      setShowStatusMenu(false);
                      resetPaging();
                    }}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      borderRadius: '6px',
                      color: statusFilter === st ? '#F5C842' : textColor,
                      cursor: 'pointer',
                      fontWeight: statusFilter === st ? 600 : 400,
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#26262C')}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {st}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Table Area with Floating Bulk Actions Bar */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: '16px',
          border: cardBorder,
          overflow: 'hidden',
          boxShadow: isLightMode ? '0 4px 12px rgba(0, 0, 0, 0.04)' : '0 4px 20px rgba(0, 0, 0, 0.25)',
          position: 'relative',
        }}
      >
        {selectedUserIds.length > 0 && (
          <div
            style={{
              padding: '12px 18px',
              backgroundColor: isLightMode ? '#FEFCE8' : '#1B1B1F',
              borderBottom: isLightMode ? '1px solid #FEF08A' : '1px solid rgba(245, 200, 66, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              animation: 'fadeIn 0.15s ease-out',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0}
                onChange={handleToggleSelectAll}
                style={{ cursor: 'pointer', accentColor: '#F5C842', width: '15px', height: '15px' }}
              />
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                {selectedUserIds.length} of {filteredUsers.length} Selected
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                onClick={() => openBulkModal('delete')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#EF4444',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                }}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>

              <button
                onClick={() => openBulkModal('suspend')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#F59E0B',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                }}
              >
                <Ban size={15} />
                <span>Suspend</span>
              </button>

              <button
                onClick={() => openBulkModal('reactivate')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#10B981',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                }}
              >
                <CheckCircle size={15} />
                <span>Activate</span>
              </button>
            </div>
          </div>
        )}

        {/* Table Content */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
            <thead>
              <tr style={{ borderBottom: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.06)' }}>
                <th style={{ padding: '14px 16px', width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0}
                    onChange={handleToggleSelectAll}
                    style={{ cursor: 'pointer', accentColor: '#F5C842', width: '15px', height: '15px' }}
                  />
                </th>

                {activeTab === 'rider' ? (
                  <>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Name and Email</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Rider score</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Acceptance rate</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Avg delivery time</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Total orders</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Earnings</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Location</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Action</th>
                  </>
                ) : (
                  <>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>User</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Location</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Date joined</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>User type</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Wallet balance</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Status</th>
                    <th style={{ padding: '14px 12px', fontSize: '11px', color: subtextColor, fontWeight: 500 }}>Action</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {(isLoading || loadError || filteredUsers.length === 0) && (
                <tr>
                  <td colSpan={colSpan} style={{ padding: '28px 16px', textAlign: 'center', fontSize: '12.5px', color: subtextColor }}>
                    {isLoading ? (
                      'Loading users…'
                    ) : loadError ? (
                      <span>
                        {loadError}{' '}
                        <button
                          type="button"
                          onClick={reloadUsers}
                          style={{ background: 'none', border: 'none', color: '#F5C842', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600, padding: 0 }}
                        >
                          Try again
                        </button>
                      </span>
                    ) : (
                      'No users found.'
                    )}
                  </td>
                </tr>
              )}
              {!isLoading && !loadError && filteredUsers.map((user, index) => {
                const isSelected = selectedUserIds.includes(user.id);
                const isMenuOpen = activeActionMenuId === user.id;

                return (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: isLightMode ? '1px solid #F3F4F6' : '1px solid rgba(255, 255, 255, 0.03)',
                      backgroundColor: isSelected
                        ? isLightMode
                          ? '#FEFCE8'
                          : 'rgba(245, 200, 66, 0.05)'
                        : 'transparent',
                      transition: 'background 0.15s',
                    }}
                    onMouseOver={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = isLightMode ? '#F9FAFB' : 'rgba(255, 255, 255, 0.02)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <td style={{ padding: '14px 16px' }} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectUser(user.id)}
                        style={{ cursor: 'pointer', accentColor: '#F5C842', width: '15px', height: '15px' }}
                      />
                    </td>

                    {activeTab === 'rider' ? (
                      <>
                        <td
                          style={{ padding: '14px 12px', cursor: 'pointer' }}
                          onClick={() => router.push(userProfilePath(user.id, user.userType))}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={user.avatar}
                              alt={user.name}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>{user.name}</div>
                              <div style={{ fontSize: '11px', color: subtextColor }}>{user.phone}</div>
                              <div style={{ fontSize: '10px', color: '#71717A' }}>{user.email}</div>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 500 }}>
                          {user.riderScore}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 500 }}>
                          {user.acceptanceRate}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: subtextColor }}>
                          {user.avgDeliveryTime}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 500 }}>
                          {user.totalOrders}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 600 }}>
                          {user.earnings}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: subtextColor }}>
                          {user.location}
                        </td>
                      </>
                    ) : (
                      <>
                        <td
                          style={{ padding: '14px 12px', cursor: 'pointer' }}
                          onClick={() => router.push(userProfilePath(user.id, user.userType))}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={user.avatar}
                              alt={user.name}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>{user.name}</div>
                              <div style={{ fontSize: '11px', color: subtextColor }}>{user.phone}</div>
                              <div style={{ fontSize: '10px', color: '#71717A' }}>{user.email}</div>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '14px 12px', fontSize: '12px', color: subtextColor }}>
                          {user.location}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: subtextColor }}>
                          {user.dateJoined}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 500 }}>
                          {user.typeLabel}
                        </td>
                        <td style={{ padding: '14px 12px', fontSize: '12px', color: textColor, fontWeight: 600 }}>
                          {user.walletBalance}
                        </td>
                        <td style={{ padding: '14px 12px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              color:
                                user.status === 'Active'
                                    ? '#10B981'
                                    : user.status === 'Suspended'
                                    ? '#EF4444'
                                    : '#F59E0B',
                              backgroundColor:
                                user.status === 'Active'
                                    ? 'rgba(16, 185, 129, 0.1)'
                                    : user.status === 'Suspended'
                                    ? 'rgba(239, 68, 68, 0.1)'
                                    : 'rgba(245, 158, 11, 0.1)',
                              padding: '4px 10px',
                              borderRadius: '6px',
                            }}
                          >
                            {user.status}
                          </span>
                        </td>
                      </>
                    )}

                    {/* Action Column */}
                    <td style={{ padding: '14px 12px', position: 'relative' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isMenuOpen) {
                            setActiveActionMenuId(null);
                            setMenuPos(null);
                            return;
                          }
                          // Rule 9: last rows open upward; drawn fixed so the table never clips it
                          const rect = e.currentTarget.getBoundingClientRect();
                          const isNearBottom = index >= filteredUsers.length - 2;
                          setMenuPos({
                            right: window.innerWidth - rect.right,
                            ...(isNearBottom ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
                          });
                          setActiveActionMenuId(user.id);
                        }}
                        title="Actions"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: subtextColor,
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '4px',
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>

                      {isMenuOpen && menuPos && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            position: 'fixed',
                            right: `${menuPos.right}px`,
                            top: menuPos.top !== undefined ? `${menuPos.top}px` : 'auto',
                            bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : 'auto',
                            width: '180px',
                            backgroundColor: isLightMode ? '#FFFFFF' : '#1C1C20',
                            borderRadius: '10px',
                            border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.15)',
                            padding: '6px',
                            zIndex: 60,
                            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
                          }}
                        >
                          <div
                            onClick={() => {
                              setActiveActionMenuId(null);
                              setMenuPos(null);
                              router.push(userProfilePath(user.id, user.userType));
                            }}
                            style={{
                              padding: '8px 10px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: textColor,
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#2A2A30')}
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            <User size={14} color={subtextColor} />
                            <span>View profile</span>
                          </div>

                          <div
                            onClick={() => {
                              if (user.status === 'Suspended') {
                                openSingleUserModal(user.id, 'reactivate');
                              } else {
                                openSingleUserModal(user.id, 'suspend');
                              }
                            }}
                            style={{
                              padding: '8px 10px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: textColor,
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#2A2A30')}
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            <span>{user.status === 'Suspended' ? 'Reactivate user' : 'Suspend user'}</span>
                            <div
                              style={{
                                width: '32px',
                                height: '18px',
                                borderRadius: '10px',
                                backgroundColor: user.status === 'Suspended' ? '#EF4444' : '#E5E7EB',
                                position: 'relative',
                                transition: 'background-color 0.2s',
                              }}
                            >
                              <div
                                style={{
                                  width: '14px',
                                  height: '14px',
                                  borderRadius: '50%',
                                  backgroundColor: '#FFFFFF',
                                  position: 'absolute',
                                  top: '2px',
                                  left: user.status === 'Suspended' ? '16px' : '2px',
                                  transition: 'left 0.2s',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                                }}
                              />
                            </div>
                          </div>

                          <div
                            onClick={() => openSingleUserModal(user.id, 'delete')}
                            style={{
                              padding: '8px 10px',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: '#EF4444',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#FEE2E2' : 'rgba(239, 68, 68, 0.15)')}
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            <Trash2 size={14} color="#EF4444" />
                            <span>Delete user</span>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

      {/* 5. Pagination: directly under the table, outside its card (Rule 1) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: '16px',
            padding: '0 2px',
            fontSize: '12px',
            color: subtextColor,
          }}
        >
          <span>
            {pageStart} - {pageEnd} of {pageTotal.toLocaleString()}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button
              title="Previous"
              disabled={!canPrev}
              onClick={() => canPrev && setPageNow((n) => n - 1)}
              style={{
                background: 'none',
                border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: subtextColor,
                cursor: canPrev ? 'pointer' : 'not-allowed',
                opacity: canPrev ? 1 : 0.4,
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              title="Next"
              disabled={!canNext}
              onClick={() => canNext && setPageNow((n) => n + 1)}
              style={{
                background: 'none',
                border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: subtextColor,
                cursor: canNext ? 'pointer' : 'not-allowed',
                opacity: canNext ? 1 : 0.4,
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

      {/* Confirmation Modal */}
      <UserConfirmModal
        isOpen={confirmModalOpen}
        actionType={confirmActionType}
        isBulk={confirmIsBulk}
        userCount={confirmIsBulk ? selectedUserIds.length : 1}
        userName={targetUserId ? users.find((u) => u.id === targetUserId)?.name : 'this user'}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={() => {
          void handleExecuteConfirmedAction();
        }}
        isLightMode={isLightMode}
      />

      {/* Delete step 2: SuperAdmin password (same pop-up as Delete admin) */}
      <ConfirmPasswordModal
        isOpen={!!passwordStep}
        onClose={() => {
          setPasswordStep(null);
          setPasswordError(null);
        }}
        onConfirm={handleDeleteWithPassword}
        isLightMode={isLightMode}
        title={passwordStep && passwordStep.ids.length > 1 ? 'Delete users' : 'Delete user'}
        itemName={passwordStep?.ids.length === 1 ? passwordStep.name : undefined}
        fallbackName={passwordStep && passwordStep.ids.length > 1 ? `these ${passwordStep.ids.length} users` : 'this user'}
        confirmLabel={passwordStep && passwordStep.ids.length > 1 ? 'Delete users' : 'Delete user'}
        error={passwordError}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: isLightMode ? '#FFFFFF' : '#1C1C20',
            border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '12px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: 120,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor:
                toastMessage.type === 'delete'
                  ? '#EF4444'
                  : toastMessage.type === 'suspend'
                  ? '#F5C842'
                  : '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: toastMessage.type === 'suspend' ? '#000000' : '#FFFFFF',
              flexShrink: 0,
            }}
          >
            {toastMessage.type === 'delete' ? (
              <X size={18} strokeWidth={2.5} />
            ) : toastMessage.type === 'suspend' ? (
              <Ban size={18} />
            ) : (
              <Check size={18} strokeWidth={2.5} />
            )}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>{toastMessage.title}</div>
            <div style={{ fontSize: '11px', color: subtextColor }}>{toastMessage.subtitle}</div>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            style={{
              background: 'none',
              border: 'none',
              color: subtextColor,
              cursor: 'pointer',
              marginLeft: '8px',
              padding: '2px',
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
