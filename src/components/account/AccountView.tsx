'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Mail,
  Phone,
  Shield,
  MapPin,
  Calendar,
  Clock,
  LogOut,
  Lock,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/layout/AdminContext';
import { UpdatePasswordModal } from './modals/UpdatePasswordModal';
import { Setup2FAModalStep1 } from './modals/Setup2FAModalStep1';
import { Setup2FAModalStep2 } from './modals/Setup2FAModalStep2';
import { Disable2FAModal } from './modals/Disable2FAModal';
import { FilterDurationModal } from '@/components/transactions/revenue/modals/FilterDurationModal';
import {
  getOwnAccount,
  listOwnSessions,
  revokeOwnSession,
  revokeOtherSessions,
  listOwnActivity,
  listOwnSessionHistory,
  changeOwnPassword,
  type OwnAccount,
  type OwnSession,
  type OwnActivityItem,
  type OwnSessionEvent,
} from '@/services/accountService';
import { getAdminSummary, adminDisplayName, roleLabel, formatUnixDateTime, type AdminSummary } from '@/services/adminService';
import { formatDuration, groupByDay, timeOf, describeDevice, sessionEventLabel } from '@/lib/displayFormat';
import { getApiErrorMessage } from '@/lib/api/errors';
import { clearSession } from '@/lib/auth/session';

const subtextColorFor = (isLight: boolean) => (isLight ? '#6B7280' : '#8E8E93');

const DAY = 86400;
const nowSec = () => Math.floor(Date.now() / 1000);
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
};

/** Summary dropdown → start of the period */
const summaryFrom = (period: 'Daily' | 'Weekly' | 'Monthly') =>
  period === 'Daily' ? startOfToday() : nowSec() - (period === 'Weekly' ? 7 : 30) * DAY;

/** Activity "Duration" choice → start time (undefined = everything). The API has no date filter
 *  for own activity, so the loaded items are filtered here. */
const activityFrom = (duration: string) =>
  duration === 'Today'
    ? startOfToday()
    : duration === 'Last 7 days'
      ? nowSec() - 7 * DAY
      : duration === 'Last 30 days'
        ? nowSec() - 30 * DAY
        : duration === 'Last 60 days'
          ? nowSec() - 60 * DAY
          : undefined;

/** Unix seconds → "Jun 15, 2026 | 13:25" (format used by the sessions list) */
const sessionDate = (unixSeconds: number) => {
  const d = new Date(unixSeconds * 1000);
  return `${d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} | ${timeOf(unixSeconds)}`;
};

interface AccountViewProps {
  isLightMode?: boolean;
}

export const AccountView: React.FC<AccountViewProps> = ({ isLightMode: propLightMode }) => {
  const router = useRouter();
  const adminContext = useAdmin();
  const isLightMode = propLightMode ?? adminContext.isLightMode;

  // Modal states
  const [showUpdatePassword, setShowUpdatePassword] = useState(false);
  const [showSetup2FAStep1, setShowSetup2FAStep1] = useState(false);
  const [showSetup2FAStep2, setShowSetup2FAStep2] = useState(false);
  const [showDisable2FA, setShowDisable2FA] = useState(false);
  const [showDurationModal, setShowDurationModal] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  // Dropdown filters
  const [summaryFilter, setSummaryFilter] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [showSummaryMenu, setShowSummaryMenu] = useState(false);
  const [activityDuration, setActivityDuration] = useState<string>('Duration');

  // Data from the API (GET /v1/admin/account and friends)
  const [account, setAccount] = useState<OwnAccount | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<OwnSession[] | null>(null);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [activity, setActivity] = useState<OwnActivityItem[] | null>(null);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [sessionLog, setSessionLog] = useState<OwnSessionEvent[] | null>(null);
  const [sessionLogError, setSessionLogError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [sessionsReloadKey, setSessionsReloadKey] = useState(0);
  const reloadSessions = useCallback(() => setSessionsReloadKey((k) => k + 1), []);

  // Profile, activity and session log: once
  useEffect(() => {
    const controller = new AbortController();
    const fail = (set: (m: string) => void, fallback: string) => (err: unknown) => {
      if (!controller.signal.aborted) set(getApiErrorMessage(err, fallback));
    };
    getOwnAccount(controller.signal)
      .then(setAccount)
      .catch(fail(setAccountError, 'Could not load your account.'));
    listOwnActivity({ per_page: 100 }, controller.signal)
      .then((d) => setActivity(d.items))
      .catch(fail(setActivityError, 'Could not load your activity.'));
    listOwnSessionHistory({ per_page: 100 }, controller.signal)
      .then((d) => setSessionLog(d.items))
      .catch(fail(setSessionLogError, 'Could not load your session log.'));
    return () => controller.abort();
  }, []);

  // Active sessions: on load and after a sign out
  useEffect(() => {
    const controller = new AbortController();
    listOwnSessions({ per_page: 50 }, controller.signal)
      .then((d) => {
        setSessions(d.items);
        setSessionsError(null);
      })
      .catch((err) => !controller.signal.aborted && setSessionsError(getApiErrorMessage(err, 'Could not load sessions.')));
    return () => controller.abort();
  }, [sessionsReloadKey]);

  // Summary: the own-account API has none, so the Admin management summary is read for this admin's id
  const adminId = account?.profile.id;
  useEffect(() => {
    if (!adminId) return;
    const controller = new AbortController();
    getAdminSummary(adminId, { from: summaryFrom(summaryFilter), until: nowSec() }, controller.signal)
      .then(setSummary)
      .catch(() => !controller.signal.aborted && setSummary(null));
    return () => controller.abort();
  }, [adminId, summaryFilter]);

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // "Sign out all" keeps this browser signed in (DELETE /v1/admin/account/sessions/others)
  const handleSignOutAll = () => {
    revokeOtherSessions()
      .then(() => {
        triggerToast('All secondary sessions have been signed out.');
        reloadSessions();
      })
      .catch((err) => setSessionsError(getApiErrorMessage(err, 'Could not sign out the other sessions.')));
  };

  const handleSignOutSession = (id: string) => {
    revokeOwnSession(id)
      .then(() => {
        triggerToast('Session signed out successfully.');
        reloadSessions();
      })
      .catch((err) => setSessionsError(getApiErrorMessage(err, 'Could not sign out this session.')));
  };

  // PUT /v1/admin/account/password: every session ends, so go back to login afterwards
  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    await changeOwnPassword(currentPassword, newPassword);
    triggerToast('Password updated successfully. Please log in again.');
    setTimeout(() => {
      clearSession();
      router.replace('/login');
    }, 1500);
  };

  // Values for the screen
  const profile = account?.profile;
  const displayName = profile ? adminDisplayName(profile) : accountError ? 'My account' : 'Loading…';
  const isOnline = profile?.presence.status === 'online';
  const statusLabel = !profile
    ? ''
    : profile.presence.status === 'disabled'
      ? 'Disabled'
      : profile.activation_pending
        ? 'Invited'
        : 'Active';
  const roleText = profile && profile.roles.length > 0 ? profile.roles.map((r) => roleLabel(r.name)).join(' | ') : '—';
  const sessionLabel = (sess: OwnSession) => (sess.current ? 'Current session' : 'Active');
  const activityStart = activityFrom(activityDuration);
  const visibleActivity =
    activity && activityStart ? activity.filter((a) => a.created_at >= activityStart) : activity;
  // A login is "Active" only while its session is still open (in the Active session list).
  // Timed-out sessions get no "expired" event, so the log alone can't tell.
  const openSessionIds = new Set((sessions ?? []).map((sess) => sess.id));
  const emptyNote = (text: string) => <div style={{ fontSize: '12px', color: subtextColorFor(isLightMode) }}>{text}</div>;

  // Rule 7: Drag-to-scroll edge-to-edge mechanism matching SlidableStats.tsx
  const statScrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!statScrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - statScrollRef.current.offsetLeft);
    setScrollLeftState(statScrollRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !statScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - statScrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    statScrollRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Admin impact / Inventory impact come back empty from the API until the backend provides them
  const impactText = (v: number | null | undefined) => (v === null || v === undefined ? '—' : `${v}%`);
  const summaryStats: { label: string; value: string }[] = [
    { label: 'Active duration', value: profile ? formatDuration(profile.presence.connected_duration_seconds) : '—' },
    { label: 'Total actions', value: summary ? summary.total_actions.toLocaleString() : '—' },
    { label: 'Admin Impact', value: impactText(summary?.admin_impact) },
    { label: 'Inventory Impact', value: impactText(summary?.inventory_impact) },
  ];

  // Rule 6: Zero Extra Contrast & Natural Background Tokens
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#18181B';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div
      onClick={() => setShowSummaryMenu(false)}
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: 'transparent',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Central Content Column - Independently scrollable per Rule 11 */}
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          overflowY: 'auto',
          padding: '20px 24px 80px 24px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Toast Feedback */}
        {toastMessage && (
          <div
            style={{
              padding: '10px 16px',
              backgroundColor: isLightMode ? '#ECFDF5' : 'rgba(16, 185, 129, 0.1)',
              border: '1px solid #10B981',
              borderRadius: '10px',
              color: '#10B981',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: 'fit-content',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 2 Sub-Columns Grid: Left profile card & Right settings/summary (Strict minmax(0,1fr) to prevent clipping) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(250px, 276px) minmax(0, 1fr)',
            gap: '20px',
            alignItems: 'start',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Left Sub-Column Card: User info & Active sessions (Rule 6 transparent card) */}
          <div
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '22px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            {/* User Profile Header */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '74px', height: '74px', marginBottom: '10px' }}>
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                  alt={displayName}
                  style={{
                    width: '74px',
                    height: '74px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: `1px solid ${borderColor}`,
                  }}
                />
                {/* Active online dot top-left */}
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: '2px',
                    width: '13px',
                    height: '13px',
                    borderRadius: '50%',
                    backgroundColor: isOnline ? '#22C55E' : '#6B7280',
                    border: `2px solid ${isLightMode ? '#FFFFFF' : '#0D0D0E'}`,
                  }}
                />
              </div>

              <h2 style={{ fontSize: '17px', fontWeight: 700, color: textColor, margin: '0 0 6px 0' }}>
                {displayName}
              </h2>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#22C55E',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  backgroundColor: 'rgba(34, 197, 94, 0.08)',
                  padding: '2px 10px',
                  borderRadius: '12px',
                }}
              >
                {statusLabel || 'Active'}
              </span>
              {accountError && (
                <div role="alert" style={{ fontSize: '11.5px', color: '#F87171', marginTop: '6px' }}>
                  {accountError}
                </div>
              )}
            </div>

            {/* Profile Meta Info List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12.5px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <Mail size={13} />
                  <span>Email</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500, wordBreak: 'break-word' }}>{profile?.email || '—'}</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <Phone size={13} />
                  <span>Phone</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>{profile?.phone_number || '—'}</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <Shield size={13} />
                  <span>Permissions</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>{roleText}</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <MapPin size={13} />
                  <span>Branches</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>{profile?.branch?.name || '—'}</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <Calendar size={13} />
                  <span>Joined</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>{formatUnixDateTime(profile?.created_at)}</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: subtextColor, fontSize: '11.5px', marginBottom: '2px' }}>
                  <Clock size={13} />
                  <span>Last active</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>
                  {isOnline ? 'Now' : formatUnixDateTime(profile?.presence.last_heartbeat_at)}
                </div>
              </div>
            </div>

            {/* Horizontal Hairline Divider */}
            <div style={{ height: '1px', backgroundColor: borderColor, margin: '2px 0' }} />

            {/* Active Sessions List */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor }}>
                  Active session
                </span>
                <button
                  type="button"
                  onClick={handleSignOutAll}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#EF4444',
                    cursor: 'pointer',
                    fontSize: '11.5px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: 0,
                  }}
                >
                  <span>Sign out all</span>
                  <LogOut size={12} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sessionsError && emptyNote(sessionsError)}
                {!sessionsError && sessions === null && emptyNote('Loading sessions…')}
                {(sessions ?? []).map((sess) => (
                  <div
                    key={sess.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '8px',
                      fontSize: '11.5px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: textColor }}>{sess.ip_address || '—'}</div>
                      {/* Static until the API sends a session location */}
                      <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                      <div style={{ color: subtextColor }}>{describeDevice(sess.user_agent)}</div>
                      {!sess.current && (
                        <button
                          type="button"
                          onClick={() => handleSignOutSession(sess.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 500,
                            padding: 0,
                            marginTop: '2px',
                          }}
                        >
                          Sign out
                        </button>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ color: subtextColor, fontSize: '10.5px' }}>{sessionDate(sess.created_at)}</div>
                      <div
                        style={{
                          color: '#22C55E',
                          fontWeight: 500,
                          fontSize: '11px',
                          marginTop: '2px',
                        }}
                      >
                        {sessionLabel(sess)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sub-Column: Security settings, Summary container, Activity history (strictly constrained width) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              minWidth: 0,
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            {/* 1. Security Settings Card (Rule 6 transparent card) */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                minWidth: 0,
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: '0 0 2px 0' }}>
                  Security settings
                </h3>
                <p style={{ fontSize: '12px', color: subtextColor, margin: 0 }}>
                  Manage your account preferences
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Password Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: '14px',
                    borderBottom: `1px solid ${borderColor}`,
                    minWidth: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(168, 85, 247, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#A855F7',
                        flexShrink: 0,
                      }}
                    >
                      <Lock size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: textColor }}>
                        Password
                      </div>
                      <div style={{ fontSize: '11.5px', color: subtextColor, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        Manage your account password
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowUpdatePassword(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#F5C842',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: '4px 0',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    Update password
                  </button>
                </div>

                {/* 2FA Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    minWidth: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(34, 197, 94, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#22C55E',
                        flexShrink: 0,
                      }}
                    >
                      <Shield size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: textColor }}>
                        2FA
                      </div>
                      <div style={{ fontSize: '11.5px', color: subtextColor, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {is2FAEnabled ? 'Two-factor authentication is active' : 'Add an Extra layer of security to your account'}
                      </div>
                    </div>
                  </div>
                  {is2FAEnabled ? (
                    <button
                      type="button"
                      onClick={() => setShowDisable2FA(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#EF4444',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 0',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      Disable 2FA
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSetup2FAStep1(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#F5C842',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 0',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      Set up 2FA
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Summary Container with Edge-to-Edge Scrolling matching SlidableStats.tsx & Figma Image 2 */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '16px',
                padding: '20px 0',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                width: '100%',
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              {/* Header row inside container with horizontal padding */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '14px',
                  padding: '0 20px',
                }}
              >
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
                  Summary
                </h3>

                {/* Daily / Weekly / Monthly Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSummaryMenu(!showSummaryMenu);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: textColor,
                      cursor: 'pointer',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      backgroundColor: 'transparent',
                      border: `1px solid ${borderColor}`,
                      fontWeight: 500,
                    }}
                  >
                    <span>{summaryFilter}</span>
                    <ChevronDown size={13} color={subtextColor} />
                  </button>

                  {showSummaryMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        top: '100%',
                        right: 0,
                        marginTop: '4px',
                        width: '110px',
                        backgroundColor: dropdownBg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: '8px',
                        padding: '4px',
                        zIndex: 30,
                        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
                      }}
                    >
                      {(['Daily', 'Weekly', 'Monthly'] as const).map((period) => (
                        <div
                          key={period}
                          onClick={() => {
                            setSummaryFilter(period);
                            setShowSummaryMenu(false);
                          }}
                          style={{
                            padding: '6px 10px',
                            fontSize: '12px',
                            borderRadius: '6px',
                            color: summaryFilter === period ? '#F5C842' : textColor,
                            fontWeight: summaryFilter === period ? 600 : 400,
                            cursor: 'pointer',
                          }}
                        >
                          {period}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Edge-to-edge scrollable track inside container (cards touch container edges mid-drag, padded 20px at start/end) */}
              <div
                ref={statScrollRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                className="no-scrollbar"
                style={{
                  width: '100%',
                  overflowX: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  cursor: isDragging ? 'grabbing' : 'grab',
                  userSelect: isDragging ? 'none' : 'auto',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    paddingLeft: '20px',
                    paddingRight: '20px',
                    minWidth: 'max-content',
                  }}
                >
                  {summaryStats.map((stat) => (
                    <div
                      key={stat.label}
                      style={{
                        width: '148px',
                        flexShrink: 0,
                        backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
                        border: `1px solid ${borderColor}`,
                        borderRadius: '12px',
                        padding: '14px 16px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ fontSize: '11.5px', color: subtextColor, marginBottom: '8px' }}>
                        {stat.label}
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: textColor }}>
                        {stat.value}
                      </div>
                    </div>
                  ))}
                  {/* Guaranteed 20px trailing padding at right scroll end */}
                  <div aria-hidden="true" style={{ width: '8px', flexShrink: 0, pointerEvents: 'none' }} />
                </div>
              </div>
            </div>

            {/* 3. Activity History Card (Rule 6 transparent card + FilterDurationModal trigger) */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: 0,
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
                  Activity history
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDurationModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    color: textColor,
                    cursor: 'pointer',
                    padding: '5px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'transparent',
                    border: `1px solid ${borderColor}`,
                    fontWeight: 500,
                  }}
                >
                  <span>{activityDuration}</span>
                  <ChevronDown size={13} color={subtextColor} />
                </button>
              </div>

              {/* Internal scrollable feed */}
              <div
                className="custom-scrollbar"
                style={{
                  maxHeight: '300px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px',
                  paddingRight: '6px',
                }}
              >
                {/* Grouped by day (GET /v1/admin/account/activity) */}
                {activityError
                  ? emptyNote(activityError)
                  : visibleActivity === null
                    ? emptyNote('Loading activity…')
                    : visibleActivity.length === 0
                      ? emptyNote('No activity recorded for this period.')
                      : groupByDay(visibleActivity).map((group) => (
                          <div key={group.day}>
                            <div
                              style={{
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: textColor,
                                marginBottom: '10px',
                              }}
                            >
                              {group.day}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {group.items.map((act) => (
                                <div
                                  key={act.id}
                                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', fontSize: '12.5px' }}
                                >
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontWeight: 500, color: textColor }}>{roleLabel(act.action)}</div>
                                    <div style={{ fontSize: '11.5px', color: subtextColor }}>{act.description}</div>
                                  </div>
                                  <div style={{ fontSize: '11.5px', color: subtextColor, flexShrink: 0 }}>{timeOf(act.created_at)}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static Right Sidebar - Session Log per Rule 11 */}
      <aside
        className="custom-scrollbar"
        style={{
          width: '275px',
          flexShrink: 0,
          height: '100%',
          borderLeft: `1px solid ${borderColor}`,
          padding: '20px 18px 80px 18px',
          boxSizing: 'border-box',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
        }}
      >
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
          Session log
        </h3>

        {/* Grouped by day (GET /v1/admin/account/session-history) */}
        {sessionLogError
          ? emptyNote(sessionLogError)
          : sessionLog === null
            ? emptyNote('Loading session log…')
            : sessionLog.length === 0
              ? emptyNote('No sessions recorded yet.')
              : groupByDay(sessionLog).map((group) => (
                  <div key={group.day}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor, marginBottom: '12px' }}>
                      {group.day}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {group.items.map((ev) => {
                        const label = sessionEventLabel(ev.event_type);
                        const isActive = label === 'Logged in' && openSessionIds.has(ev.session_id);
                        return (
                          <div
                            key={ev.id}
                            style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', fontSize: '11.5px' }}
                          >
                            <div>
                              <div style={{ fontWeight: 600, color: textColor }}>{label}</div>
                              {ev.location_label && <div style={{ color: subtextColor }}>{ev.location_label}</div>}
                              {ev.user_agent && <div style={{ color: subtextColor }}>{describeDevice(ev.user_agent)}</div>}
                            </div>
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                              <div style={{ color: subtextColor }}>{timeOf(ev.created_at)}</div>
                              {isActive && (
                                <div style={{ color: '#22C55E', fontWeight: 600, marginTop: '2px' }}>Active</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
      </aside>

      {/* Modals */}
      <UpdatePasswordModal
        isOpen={showUpdatePassword}
        onClose={() => setShowUpdatePassword(false)}
        onSubmit={handleChangePassword}
        isLightMode={isLightMode}
      />

      <Setup2FAModalStep1
        isOpen={showSetup2FAStep1}
        onClose={() => setShowSetup2FAStep1(false)}
        onContinue={() => {
          setShowSetup2FAStep1(false);
          setShowSetup2FAStep2(true);
        }}
        isLightMode={isLightMode}
      />

      <Setup2FAModalStep2
        isOpen={showSetup2FAStep2}
        onClose={() => setShowSetup2FAStep2(false)}
        onComplete={() => {
          setIs2FAEnabled(true);
          triggerToast('Two-factor authentication successfully enabled.');
        }}
        isLightMode={isLightMode}
      />

      <Disable2FAModal
        isOpen={showDisable2FA}
        onClose={() => setShowDisable2FA(false)}
        onConfirm={() => {
          setIs2FAEnabled(false);
          triggerToast('Two-factor authentication has been disabled.');
        }}
        isLightMode={isLightMode}
      />

      <FilterDurationModal
        isOpen={showDurationModal}
        onClose={() => setShowDurationModal(false)}
        selectedDuration={activityDuration === 'Duration' ? 'Today' : activityDuration}
        onSave={(dur) => setActivityDuration(dur)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
