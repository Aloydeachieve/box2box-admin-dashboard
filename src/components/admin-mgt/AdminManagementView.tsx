'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { ToastNotification } from '@/components/common/ToastNotification';
import { AdminFilterModal } from './AdminFilterModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { ConfirmPasswordModal } from './ConfirmPasswordModal';
import { listBranches, deleteBranch, type Branch } from '@/services/branchService';
import { getApiErrorMessage } from '@/lib/api/errors';
import {
  listAdmins,
  setAdminEnabled,
  resendAdminInvitation,
  deleteAdmin,
  adminDisplayName,
  roleLabel,
  formatUnixDateTime,
  type AdminAccount,
  type PresenceStatus,
} from '@/services/adminService';

const BRANCHES_PER_PAGE = 20;
const ADMINS_PER_PAGE = 20;
const ALL_PRESENCE: PresenceStatus[] = ['online', 'offline', 'disabled'];

/** Unix seconds → "Jun 24, 2026 | 11:15 AM" */
const formatDateTime = (unixSeconds: number) => {
  const d = new Date(unixSeconds * 1000);
  const date = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${date} | ${time}`;
};

export const AdminManagementView: React.FC = () => {
  const router = useRouter();
  const { isLightMode } = useAdmin();

  // Tab State: 'admins' | 'branches'
  const [activeTab, setActiveTab] = useState<'admins' | 'branches'>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tab') === 'branches'
      ? 'branches'
      : 'admins'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Admins come from the API (GET /v1/admin/admins)
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [adminTotal, setAdminTotal] = useState(0);
  const [adminPage, setAdminPage] = useState(1);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [adminsError, setAdminsError] = useState<string | null>(null);
  const [adminReloadKey, setAdminReloadKey] = useState(0);
  const reloadAdmins = useCallback(() => setAdminReloadKey((k) => k + 1), []);
  // Branches come from the API (GET /v1/admin/branches)
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchTotal, setBranchTotal] = useState(0);
  const [branchPage, setBranchPage] = useState(1);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesError, setBranchesError] = useState<string | null>(null);
  const [branchReloadKey, setBranchReloadKey] = useState(0);
  const reloadBranches = useCallback(() => setBranchReloadKey((k) => k + 1), []);

  // Load branches when the Branches tab is open (search is sent to the API after a short pause)
  useEffect(() => {
    if (activeTab !== 'branches') return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBranchesLoading(true);
      setBranchesError(null);
      try {
        const data = await listBranches(
          { q: searchQuery.trim() || undefined, page: branchPage, per_page: BRANCHES_PER_PAGE },
          controller.signal
        );
        setBranches(data.items);
        setBranchTotal(data.total);
      } catch (err) {
        if (controller.signal.aborted) return;
        setBranches([]);
        setBranchTotal(0);
        setBranchesError(getApiErrorMessage(err, 'Could not load branches.'));
      } finally {
        if (!controller.signal.aborted) setBranchesLoading(false);
      }
    }, searchQuery ? 350 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeTab, searchQuery, branchPage, branchReloadKey]);

  // Active Menu Row State
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Filter Modal State
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [adminFilters, setAdminFilters] = useState<{
    statuses: string[];
    permissions: string[];
    branches: string[];
  }>({
    statuses: ['Online', 'Offline', 'Disabled'],
    permissions: [
      'Dashboard',
      'User',
      'Box management',
      'Inventory',
      'Orders',
      'Rewards',
      'Admin management',
      'Transactions',
      'Fraud alert',
      'Support',
      'Countries map tutorials',
    ],
    branches: ['Ikoyi', 'Maryland', 'Ikeja', 'Victoria Island', 'Lekki'],
  });

  // Status filter → API "statuses" (all three selected = no filter)
  const statusFilterKey = adminFilters.statuses.map((x) => x.toLowerCase()).sort().join(',');

  // Load admins when the Admins tab is open (search is sent to the API after a short pause)
  useEffect(() => {
    if (activeTab !== 'admins') return;
    const controller = new AbortController();
    const statuses = statusFilterKey
      .split(',')
      .filter((x): x is PresenceStatus => (ALL_PRESENCE as string[]).includes(x));
    const timer = setTimeout(async () => {
      setAdminsLoading(true);
      setAdminsError(null);
      try {
        const data = await listAdmins(
          {
            q: searchQuery.trim() || undefined,
            page: adminPage,
            per_page: ADMINS_PER_PAGE,
            statuses: statuses.length > 0 && statuses.length < ALL_PRESENCE.length ? statuses : undefined,
          },
          controller.signal
        );
        setAdmins(data.items);
        setAdminTotal(data.total);
      } catch (err) {
        if (controller.signal.aborted) return;
        setAdmins([]);
        setAdminTotal(0);
        setAdminsError(getApiErrorMessage(err, 'Could not load admins.'));
      } finally {
        if (!controller.signal.aborted) setAdminsLoading(false);
      }
    }, searchQuery ? 350 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeTab, searchQuery, adminPage, adminReloadKey, statusFilterKey]);

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    type: 'admin' | 'branch';
    name: string;
  } | null>(null);

  // Step 2 of deleting an admin: the Super Admin's password
  const [passwordTarget, setPasswordTarget] = useState<{ id: string; name: string } | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<{
    type: 'success' | 'flag' | 'unavailable' | 'disable' | 'resolved';
    title: string;
    message: string;
  } | null>(null);

  // Color tokens adhering to Zero Extra Contrast Rule
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';
  const menuBg = isLightMode ? '#FFFFFF' : '#1C1C20';

  // Handlers for Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'admin') {
      // "delete" was typed: now ask for the Super Admin's password (second pop-up)
      setPasswordError(null);
      setPasswordTarget({ id: deleteTarget.id, name: deleteTarget.name });
    } else {
      const target = deleteTarget;
      setDeleteTarget(null);
      deleteBranch(target.id)
        .then(() => {
          setToast({
            type: 'disable',
            title: 'Branch deleted',
            message: 'Branch has been removed from database',
          });
          reloadBranches();
        })
        .catch((err) => {
          setToast({
            type: 'unavailable',
            title: 'Branch not deleted',
            message: getApiErrorMessage(err, 'Could not delete this branch.'),
          });
        });
      return;
    }
    setDeleteTarget(null);
  };

  // DELETE /v1/admin/admins/{id} with { confirmation: 'delete', current_password }
  const handleDeleteAdminWithPassword = async (password: string) => {
    if (!passwordTarget) return;
    try {
      await deleteAdmin(passwordTarget.id, password);
      setPasswordTarget(null);
      setPasswordError(null);
      setToast({
        type: 'disable',
        title: 'Admin deleted',
        message: `${passwordTarget.name} has been removed`,
      });
      reloadAdmins();
    } catch (err) {
      const status = (err as { status?: number })?.status;
      setPasswordError(
        status === 401
          ? 'That password is not correct. Please try again.'
          : getApiErrorMessage(err, 'Could not delete this admin.')
      );
      throw err; // keeps the pop-up open
    }
  };

  // POST /v1/admin/admins/{id}/invitation/resend (only for admins still "Invited")
  const handleResendInvite = (admin: AdminAccount) => {
    setActiveMenuId(null);
    resendAdminInvitation(admin.id)
      .then(() => {
        setToast({
          type: 'success',
          title: 'Invite sent again',
          message: `A new invitation link is on its way to ${admin.email || adminDisplayName(admin)}. Older links no longer work.`,
        });
        reloadAdmins();
      })
      .catch((err) => {
        setToast({
          type: 'unavailable',
          title: 'Invite not sent',
          message:
            (err as { status?: number })?.status === 409
              ? `${adminDisplayName(admin)} has already activated their account.`
              : getApiErrorMessage(err, 'Could not resend the invitation.'),
        });
      });
  };

  // PUT /v1/admin/admins/{id}/enabled
  const handleToggleAdminStatus = (admin: AdminAccount) => {
    setActiveMenuId(null);
    const enable = admin.presence.status === 'disabled';
    setAdminEnabled(admin.id, enable)
      .then(() => {
        setToast({
          type: enable ? 'success' : 'disable',
          title: 'Status Updated',
          message: `${adminDisplayName(admin)} is now ${enable ? 'enabled' : 'disabled'}`,
        });
        reloadAdmins();
      })
      .catch((err) => {
        setToast({
          type: 'unavailable',
          title: 'Status not changed',
          message: getApiErrorMessage(err, 'Could not change this admin\'s status.'),
        });
      });
  };

  // Admins are searched and filtered by the API, so the list is shown as returned
  const filteredAdmins = admins;
  const adminStatusLabel = (a: AdminAccount) =>
    a.activation_pending ? 'Invited' : a.presence.status.charAt(0).toUpperCase() + a.presence.status.slice(1);

  // Branches are searched by the API (q), so the list is shown as returned
  const filteredBranches = branches;

  // Pager for whichever tab is open
  const onBranches = activeTab === 'branches';
  const pageNow = onBranches ? branchPage : adminPage;
  const pageSize = onBranches ? BRANCHES_PER_PAGE : ADMINS_PER_PAGE;
  const pageTotal = onBranches ? branchTotal : adminTotal;
  const setPageNow = onBranches ? setBranchPage : setAdminPage;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
        paddingBottom: '60px',
      }}
      onClick={() => {
        if (activeMenuId) setActiveMenuId(null);
      }}
    >
      {/* 1. Page Header with Title and Action Buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: textColor,
              margin: '0 0 4px 0',
              letterSpacing: '-0.01em',
            }}
          >
            Admin & Access Management
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: subtextColor,
              margin: 0,
            }}
          >
            Manage administrators, assign roles, and control access across branches.
          </p>
        </div>

        {/* Action Buttons: New admin (yellow + pulsing badge) & New branch (dark) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => router.push('/admin-mgt/new')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              backgroundColor: yellowColor,
              color: '#000000',
              fontWeight: 700,
              fontSize: '13px',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>New admin</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>

          <button
            type="button"
            onClick={() => router.push('/admin-mgt/branches/new')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
              color: textColor,
              fontWeight: 600,
              fontSize: '13px',
              border: `1px solid ${borderColor}`,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            New branch
          </button>
        </div>
      </div>

      {/* 2. Decoupled Table Section (Table Decoupling Rule: tabs, search, filter hang cleanly above table) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Decoupled Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          {/* Left Tabs: Admins vs Branches */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admins');
                setActiveMenuId(null);
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                fontSize: '13.5px',
                fontWeight: activeTab === 'admins' ? 700 : 500,
                color: activeTab === 'admins' ? yellowColor : subtextColor,
                cursor: 'pointer',
                transition: 'color 0.15s ease',
              }}
            >
              Admins
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('branches');
                setActiveMenuId(null);
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                fontSize: '13.5px',
                fontWeight: activeTab === 'branches' ? 700 : 500,
                color: activeTab === 'branches' ? yellowColor : subtextColor,
                cursor: 'pointer',
                transition: 'color 0.15s ease',
              }}
            >
              Branches
            </button>
          </div>

          {/* Right Toolbar: Search & (Filter button ONLY on Admins tab) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Search Input */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 12px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: 'transparent',
                width: '210px',
              }}
            >
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setBranchPage(1);
                  setAdminPage(1);
                }}
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: textColor,
                  fontSize: '12.5px',
                  outline: 'none',
                  width: '100%',
                }}
              />
              <Search size={15} color={subtextColor} />
            </div>

            {/* Filter Button (Only present on Admins tab) */}
            {activeTab === 'admins' && (
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: 'transparent',
                  color: textColor,
                  fontSize: '12.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                <span>Filter</span>
                <ChevronDown size={14} color={subtextColor} />
              </button>
            )}
          </div>
        </div>

        {/* Table Container Card (Zero Extra Contrast Rule: transparent background + 1px subtle border) */}
        <div
          style={{
            borderRadius: '16px',
            border: `1px solid ${borderColor}`,
            backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
            overflow: 'visible',
            position: 'relative',
          }}
        >
          {activeTab === 'admins' ? (
            /* TAB 1: Admins Table */
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '12.5px',
                  textAlign: 'left',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: `1px solid ${borderColor}`,
                      color: subtextColor,
                      fontWeight: 500,
                      fontSize: '12px',
                    }}
                  >
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Admin</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Permissions</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Branches</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Status</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Last activity</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Added by</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500, width: '40px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdmins.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ padding: '40px 20px', textAlign: 'center', color: subtextColor }}>
                        {adminsLoading ? (
                          'Loading admins…'
                        ) : adminsError ? (
                          <span>
                            {adminsError}{' '}
                            <button
                              type="button"
                              onClick={reloadAdmins}
                              style={{ background: 'none', border: 'none', color: yellowColor, cursor: 'pointer', fontSize: '12.5px', padding: 0 }}
                            >
                              Try again
                            </button>
                          </span>
                        ) : searchQuery.trim() || statusFilterKey !== 'disabled,offline,online' ? (
                          'No admins match your search or filter.'
                        ) : (
                          'No admins yet. Click "New admin" to invite one.'
                        )}
                      </td>
                    </tr>
                  )}
                  {filteredAdmins.map((admin, index) => {
                    const status = adminStatusLabel(admin);
                    const isDisabled = admin.presence.status === 'disabled';
                    const isLast = index === filteredAdmins.length - 1;
                    const isNearBottom = index >= filteredAdmins.length - 2;

                    return (
                    <tr
                      key={admin.id}
                      style={{
                        borderBottom: isLast ? 'none' : `1px solid ${borderColor}`,
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.backgroundColor = isLightMode
                          ? '#F9FAFB'
                          : 'rgba(255, 255, 255, 0.02)')
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.backgroundColor = 'transparent')
                      }
                    >
                      {/* Admin Info */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: 600, color: textColor }}>{adminDisplayName(admin)}</span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>{admin.phone_number || '—'}</span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>{admin.email}</span>
                        </div>
                      </td>

                      {/* Permissions */}
                      <td style={{ padding: '16px 20px', color: textColor }}>
                        {admin.roles.length > 0
                          ? admin.roles.map((r) => roleLabel(r.name)).join(', ')
                          : admin.permissions.length > 0
                            ? `${admin.permissions.length} permission${admin.permissions.length === 1 ? '' : 's'}`
                            : '—'}
                      </td>

                      {/* Branches */}
                      <td style={{ padding: '16px 20px', color: textColor }}>
                        {admin.branch?.name || '—'}
                      </td>

                      {/* Status Badge Pill */}
                      <td style={{ padding: '16px 20px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            border:
                              status === 'Online'
                                ? '1px solid rgba(34, 197, 94, 0.4)'
                                : status === 'Disabled'
                                ? '1px solid rgba(239, 68, 68, 0.4)'
                                : '1px solid rgba(142, 142, 147, 0.4)',
                            color:
                              status === 'Online'
                                ? '#22C55E'
                                : status === 'Disabled'
                                ? '#EF4444'
                                : '#8E8E93',
                            backgroundColor:
                              status === 'Online'
                                ? 'rgba(34, 197, 94, 0.08)'
                                : status === 'Disabled'
                                ? 'rgba(239, 68, 68, 0.08)'
                                : 'rgba(142, 142, 147, 0.08)',
                          }}
                        >
                          {status}
                        </span>
                      </td>

                      {/* Last Activity */}
                      <td style={{ padding: '16px 20px', color: textColor }}>
                        {formatUnixDateTime(admin.presence.last_heartbeat_at)}
                      </td>

                      {/* Added By */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          {/* The API gives only the id of who added this admin, not their name */}
                          <span style={{ fontWeight: 600, color: textColor }}>—</span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>
                            {formatUnixDateTime(admin.created_at)}
                          </span>
                        </div>
                      </td>

                      {/* Action 3 Dots */}
                      <td style={{ padding: '16px 20px', position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === admin.id ? null : admin.id);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: subtextColor,
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>

                        {/* Action Dropdown Menu (Rule 9: upward on bottom rows) */}
                        {activeMenuId === admin.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              position: 'absolute',
                              right: '20px',
                              top: isNearBottom ? 'auto' : '45px',
                              bottom: isNearBottom ? '32px' : 'auto',
                              backgroundColor: menuBg,
                              border: `1px solid ${borderColor}`,
                              borderRadius: '10px',
                              padding: '6px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                              minWidth: '130px',
                              zIndex: 50,
                              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                router.push(`/admin-mgt/${admin.id}`);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: textColor,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.05)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                router.push(`/admin-mgt/${admin.id}/edit`);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: textColor,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.05)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              Edit
                            </button>

                            {admin.activation_pending && (
                              <button
                                type="button"
                                onClick={() => handleResendInvite(admin)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  textAlign: 'left',
                                  padding: '8px 12px',
                                  fontSize: '12.5px',
                                  color: textColor,
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  transition: 'background-color 0.15s ease',
                                }}
                                onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor = isLightMode
                                    ? '#F3F4F6'
                                    : 'rgba(255, 255, 255, 0.05)')
                                }
                                onMouseOut={(e) =>
                                  (e.currentTarget.style.backgroundColor = 'transparent')
                                }
                              >
                                Resend invite
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleToggleAdminStatus(admin)}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: isDisabled ? '#22C55E' : textColor,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.05)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              <span>{isDisabled ? 'Enable' : 'Disable'}</span>
                              {/* Mini toggle switch */}
                              <div
                                style={{
                                  width: '26px',
                                  height: '14px',
                                  borderRadius: '10px',
                                  backgroundColor: !isDisabled ? '#22C55E' : '#4B5563',
                                  position: 'relative',
                                  transition: 'background-color 0.2s ease',
                                  flexShrink: 0,
                                }}
                              >
                                <div
                                  style={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    backgroundColor: '#FFFFFF',
                                    position: 'absolute',
                                    top: '2px',
                                    left: !isDisabled ? '14px' : '2px',
                                    transition: 'left 0.2s ease',
                                  }}
                                />
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                setDeleteTarget({
                                  id: admin.id,
                                  type: 'admin',
                                  name: adminDisplayName(admin),
                                });
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: '#EF4444',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#FEE2E2'
                                  : 'rgba(239, 68, 68, 0.1)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            /* TAB 2: Branches Table */
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '12.5px',
                  textAlign: 'left',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: `1px solid ${borderColor}`,
                      color: subtextColor,
                      fontWeight: 500,
                      fontSize: '12px',
                    }}
                  >
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Name</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Address</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Location</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Total admins</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500 }}>Added by</th>
                    <th style={{ padding: '16px 20px', fontWeight: 500, width: '40px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBranches.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: '40px 20px', textAlign: 'center', color: subtextColor }}>
                        {branchesLoading ? (
                          'Loading branches…'
                        ) : branchesError ? (
                          <span>
                            {branchesError}{' '}
                            <button
                              type="button"
                              onClick={reloadBranches}
                              style={{ background: 'none', border: 'none', color: yellowColor, cursor: 'pointer', fontSize: '12.5px', padding: 0 }}
                            >
                              Try again
                            </button>
                          </span>
                        ) : searchQuery.trim() ? (
                          'No branches match your search.'
                        ) : (
                          'No branches yet. Click "New branch" to add one.'
                        )}
                      </td>
                    </tr>
                  )}
                  {filteredBranches.map((branch, index) => {
                    const isLast = index === filteredBranches.length - 1;
                    const isNearBottom = index >= filteredBranches.length - 2;

                    return (
                    <tr
                      key={branch.id}
                      style={{
                        borderBottom: isLast ? 'none' : `1px solid ${borderColor}`,
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.backgroundColor = isLightMode
                          ? '#F9FAFB'
                          : 'rgba(255, 255, 255, 0.02)')
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.backgroundColor = 'transparent')
                      }
                    >
                      {/* Name */}
                      <td style={{ padding: '18px 20px', fontWeight: 600, color: textColor }}>
                        {branch.name}
                      </td>

                      {/* Address */}
                      <td style={{ padding: '18px 20px', color: textColor }}>
                        {branch.address}
                      </td>

                      {/* Location */}
                      <td style={{ padding: '18px 20px', color: textColor }}>
                        {[branch.area, branch.state, branch.country].filter(Boolean).join(', ')}
                      </td>

                      {/* Total Admins */}
                      <td style={{ padding: '18px 20px', color: textColor }}>
                        {branch.total_admins}
                      </td>

                      {/* Added By */}
                      <td style={{ padding: '18px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: 600, color: textColor }}>{branch.added_by?.name || '—'}</span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>
                            {formatDateTime(branch.created_at)}
                          </span>
                        </div>
                      </td>

                      {/* Action 3 Dots */}
                      <td style={{ padding: '18px 20px', position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === branch.id ? null : branch.id);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: subtextColor,
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>

                        {/* Action Dropdown Menu (Rule 9: upward on bottom rows) */}
                        {activeMenuId === branch.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              position: 'absolute',
                              right: '20px',
                              top: isNearBottom ? 'auto' : '45px',
                              bottom: isNearBottom ? '32px' : 'auto',
                              backgroundColor: menuBg,
                              border: `1px solid ${borderColor}`,
                              borderRadius: '10px',
                              padding: '6px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                              minWidth: '110px',
                              zIndex: 50,
                              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                router.push(`/admin-mgt/branches/${branch.id}/edit`);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: textColor,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.05)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                setDeleteTarget({
                                  id: branch.id,
                                  type: 'branch',
                                  name: branch.name,
                                });
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: '#EF4444',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#FEE2E2'
                                  : 'rgba(239, 68, 68, 0.1)')
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.backgroundColor = 'transparent')
                              }
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Decoupled Pagination directly under table on page background (Rule 1) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: '14px',
            fontSize: '12px',
            color: subtextColor,
          }}
        >
          <span>
            {pageTotal === 0
              ? '0 of 0'
              : `${(pageNow - 1) * pageSize + 1} - ${Math.min(pageNow * pageSize, pageTotal)} of ${pageTotal.toLocaleString()}`}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              aria-label="Previous page"
              disabled={pageNow <= 1}
              onClick={() => setPageNow(Math.max(1, pageNow - 1))}
              style={{
                opacity: pageNow <= 1 ? 0.4 : 1,
                background: 'none',
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                padding: '4px 6px',
                color: subtextColor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={pageNow * pageSize >= pageTotal}
              onClick={() => setPageNow(pageNow + 1)}
              style={{
                opacity: pageNow * pageSize >= pageTotal ? 0.4 : 1,
                background: 'none',
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                padding: '4px 6px',
                color: textColor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Admin Filter Modal */}
      <AdminFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        isLightMode={isLightMode}
        initialFilters={adminFilters}
        onApplyFilters={(filters) => {
          setAdminFilters(filters);
          setAdminPage(1);
        }}
      />

      {/* Delete Confirmation Modal (Safety locked until 'delete' is typed) */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isLightMode={isLightMode}
        title={deleteTarget?.type === 'branch' ? 'Delete branch' : 'Delete admin'}
        itemType={deleteTarget?.type || 'branch'}
        itemName={deleteTarget?.name}
      />

      {/* Second step for admins: Super Admin password */}
      <ConfirmPasswordModal
        isOpen={!!passwordTarget}
        onClose={() => {
          setPasswordTarget(null);
          setPasswordError(null);
        }}
        onConfirm={handleDeleteAdminWithPassword}
        isLightMode={isLightMode}
        title="Delete admin"
        itemName={passwordTarget?.name}
        error={passwordError}
      />

      {/* Toast Notification */}
      {toast && (
        <ToastNotification
          type={toast.type}
          title={toast.title}
          message={toast.message}
          isLightMode={isLightMode}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
