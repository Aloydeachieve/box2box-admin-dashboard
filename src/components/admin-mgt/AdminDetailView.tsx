'use client';

import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  Shield,
  Building2,
  Calendar,
  User,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { getApiErrorMessage } from '@/lib/api/errors';
import {
  getAdmin,
  getAdminSummary,
  getAdminActivity,
  getAdminSessionHistory,
  adminDisplayName,
  roleLabel,
  formatUnixDateTime,
  type AdminAccount,
  type AdminSummary,
  type AdminActivityItem,
  type AdminSessionEvent,
} from '@/services/adminService';
import { formatDuration, groupByDay, timeOf, describeDevice, sessionEventLabel } from '@/lib/displayFormat';

const DAY = 86400;
const nowSec = () => Math.floor(Date.now() / 1000);
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
};

/** Summary dropdown → { from } (until = now) */
const summaryFrom = (period: 'Daily' | 'Weekly' | 'Monthly') =>
  period === 'Daily' ? startOfToday() : nowSec() - (period === 'Weekly' ? 7 : 30) * DAY;

/** Activity "Duration" dropdown → from (undefined = all) */
const activityFrom = (duration: string) =>
  duration === 'Today'
    ? startOfToday()
    : duration === 'This week'
      ? nowSec() - 7 * DAY
      : duration === 'This month'
        ? nowSec() - 30 * DAY
        : undefined;

interface AdminDetailViewProps {
  adminId?: string;
}

export const AdminDetailView: React.FC<AdminDetailViewProps> = ({ adminId = '' }) => {
  const { isLightMode } = useAdmin();

  // Data from the API
  const [admin, setAdmin] = useState<AdminAccount | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [activity, setActivity] = useState<AdminActivityItem[] | null>(null);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<AdminSessionEvent[] | null>(null);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [summaryPeriod, setSummaryPeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [isSummaryDropdownOpen, setIsSummaryDropdownOpen] = useState(false);

  const [activityDuration, setActivityDuration] = useState('All');
  const [isActivityDropdownOpen, setIsActivityDropdownOpen] = useState(false);

  // Design Tokens (Rule 6: Zero Extra Contrast & Natural Background)
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#1C1C20';

  // GET /v1/admin/admins/{id} and the session log (GET …/session-history)
  useEffect(() => {
    if (!adminId) return;
    const controller = new AbortController();
    getAdmin(adminId, controller.signal)
      .then(setAdmin)
      .catch((err) => !controller.signal.aborted && setAdminError(getApiErrorMessage(err, 'Could not load this admin.')));
    getAdminSessionHistory(adminId, { per_page: 50 }, controller.signal)
      .then((d) => setSessions(d.items))
      .catch((err) => !controller.signal.aborted && setSessionsError(getApiErrorMessage(err, 'Could not load the session log.')));
    return () => controller.abort();
  }, [adminId]);

  // GET …/summary for the chosen period
  useEffect(() => {
    if (!adminId) return;
    const controller = new AbortController();
    getAdminSummary(adminId, { from: summaryFrom(summaryPeriod), until: nowSec() }, controller.signal)
      .then((d) => {
        setSummary(d);
        setSummaryError(null);
      })
      .catch((err) => !controller.signal.aborted && setSummaryError(getApiErrorMessage(err, 'Could not load the summary.')));
    return () => controller.abort();
  }, [adminId, summaryPeriod]);

  // GET …/activity for the chosen duration
  useEffect(() => {
    if (!adminId) return;
    const controller = new AbortController();
    const from = activityFrom(activityDuration);
    getAdminActivity(adminId, { from, until: from ? nowSec() : undefined, per_page: 50 }, controller.signal)
      .then((d) => {
        setActivity(d.items);
        setActivityError(null);
      })
      .catch((err) => !controller.signal.aborted && setActivityError(getApiErrorMessage(err, 'Could not load activity.')));
    return () => controller.abort();
  }, [adminId, activityDuration]);

  // Header values
  const name = admin ? adminDisplayName(admin) : adminError ? 'Admin' : 'Loading…';
  const statusLabel = !admin
    ? ''
    : admin.activation_pending
      ? 'Invited'
      : admin.presence.status === 'disabled'
        ? 'Disabled'
        : 'Active';
  const statusColor = statusLabel === 'Active' ? '#22C55E' : statusLabel === 'Disabled' ? '#EF4444' : '#8E8E93';
  const isOnline = admin?.presence.status === 'online';
  const roleText = admin && admin.roles.length > 0 ? admin.roles.map((r) => roleLabel(r.name)) : [];
  const sep = <span style={{ color: borderColor }}>|</span>;

  // Impact figures are null until the backend produces them
  const impactText = (v: number | null | undefined) => (v === null || v === undefined ? '—' : `${v}%`);
  const stats = [
    { label: 'Active duration', value: admin ? formatDuration(admin.presence.connected_duration_seconds) : '—' },
    { label: 'Total actions', value: summary ? summary.total_actions.toLocaleString() : '—' },
    { label: 'Admin impact', value: impactText(summary?.admin_impact), hint: summary?.impact_unavailable_reason },
    { label: 'Inventory impact', value: impactText(summary?.inventory_impact), hint: summary?.impact_unavailable_reason },
  ];

  // A login is "Active" while its session has no logout/end event after it
  const endedSessions = new Set(
    (sessions ?? []).filter((e) => sessionEventLabel(e.event_type) !== 'Logged in').map((e) => e.session_id)
  );

  const emptyNote = (text: string) => (
    <span style={{ fontSize: '12.5px', color: subtextColor }}>{text}</span>
  );

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
      onClick={() => {
        setIsSummaryDropdownOpen(false);
        setIsActivityDropdownOpen(false);
      }}
    >
      {/* Main Middle Column: Scrollable on its own, scrollbar at separating line */}
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          overflowY: 'auto',
          padding: '20px 24px 80px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
          {/* 1. Admin Profile Card (Figma Image 4) */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Profile Header Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Profile Avatar with Green Dot */}
              <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                <img
                  src="/image/admin-mgt.svg"
                  alt={name}
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: `2px solid ${borderColor}`,
                  }}
                />
                {/* Active indicator dot */}
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: '2px',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: isOnline ? '#22C55E' : '#6B7280',
                    border: '2px solid #0D0D0E',
                  }}
                  title={admin ? `Presence: ${admin.presence.status}` : undefined}
                />
              </div>

              {/* Name & Active Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h1
                  style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: textColor,
                    margin: 0,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {name}
                </h1>

                {statusLabel && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 600,
                      border: `1px solid ${statusColor}66`,
                      color: statusColor,
                      backgroundColor: `${statusColor}14`,
                    }}
                  >
                    {statusLabel}
                  </span>
                )}
              </div>
            </div>

            {adminError && (
              <span role="alert" style={{ fontSize: '12.5px', color: '#F87171' }}>
                {adminError}
              </span>
            )}

            {/* Admin Metadata Details Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '14px 24px',
                fontSize: '12.5px',
              }}
            >
              {/* Email */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Email</span>
                <span style={{ fontWeight: 600, color: textColor }}>{admin?.email ?? '—'}</span>
              </div>

              {/* Phone */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Phone</span>
                <span style={{ fontWeight: 600, color: textColor }}>{admin?.phone_number || '—'}</span>
              </div>

              {/* Permissions */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Permissions</span>
                <span style={{ fontWeight: 600, color: textColor }}>
                  {roleText.length > 0
                    ? roleText.map((r, i) => (
                        <React.Fragment key={r}>
                          {i > 0 && <> {sep} </>}
                          {r}
                        </React.Fragment>
                      ))
                    : '—'}
                </span>
              </div>

              {/* Branches */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Branches</span>
                <span style={{ fontWeight: 600, color: textColor }}>
                  {admin?.branch?.name || '—'}
                </span>
              </div>

              {/* Joined */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Joined</span>
                <span style={{ fontWeight: 500, color: textColor }}>{formatUnixDateTime(admin?.created_at)}</span>
              </div>

              {/* Added By (the API gives only an id, not a name) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Added by</span>
                <span style={{ fontWeight: 600, color: textColor }}>—</span>
              </div>

              {/* Last active */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={15} color={subtextColor} />
                <span style={{ color: subtextColor }}>Last active</span>
                <span style={{ fontWeight: 500, color: textColor }}>
                  {formatUnixDateTime(admin?.presence.last_heartbeat_at)}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Summary Stats Section (Wrapped in container card matching profile section) */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Header + Dropdown */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: textColor,
                  margin: 0,
                }}
              >
                Summary
              </h2>

              {/* Daily / Weekly / Monthly Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsSummaryDropdownOpen(!isSummaryDropdownOpen);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: 'transparent',
                    color: textColor,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <span>{summaryPeriod}</span>
                  <ChevronDown size={14} color={subtextColor} />
                </button>

                {isSummaryDropdownOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '38px',
                      backgroundColor: dropdownBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '8px',
                      padding: '4px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      minWidth: '100px',
                      zIndex: 30,
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
                    }}
                  >
                    {(['Daily', 'Weekly', 'Monthly'] as const).map((period) => (
                      <button
                        key={period}
                        type="button"
                        onClick={() => {
                          setSummaryPeriod(period);
                          setIsSummaryDropdownOpen(false);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          padding: '6px 10px',
                          fontSize: '12px',
                          color: summaryPeriod === period ? yellowColor : textColor,
                          fontWeight: summaryPeriod === period ? 600 : 400,
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {summaryError && <span style={{ fontSize: '12px', color: '#F87171' }}>{summaryError}</span>}

            {/* 4 Summary Stat Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '14px',
              }}
            >
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  title={stat.hint ?? undefined}
                  style={{
                    borderRadius: '12px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: subtextColor }}>{stat.label}</span>
                  <span
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: textColor,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Activity History Section (Wrapped in container card matching profile section) */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Header + Duration Dropdown */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: textColor,
                  margin: 0,
                }}
              >
                Activity history
              </h2>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsActivityDropdownOpen(!isActivityDropdownOpen);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: 'transparent',
                    color: textColor,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Duration</span>
                  <ChevronDown size={14} color={subtextColor} />
                </button>

                {isActivityDropdownOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '38px',
                      backgroundColor: dropdownBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '8px',
                      padding: '4px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      minWidth: '110px',
                      zIndex: 30,
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
                    }}
                  >
                    {['Today', 'This week', 'This month', 'All'].map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => {
                          setActivityDuration(dur);
                          setIsActivityDropdownOpen(false);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          padding: '6px 10px',
                          fontSize: '12px',
                          color: activityDuration === dur ? yellowColor : textColor,
                          fontWeight: activityDuration === dur ? 600 : 400,
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        {dur}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Activity Groups (GET …/activity, grouped by day) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              {activityError
                ? emptyNote(activityError)
                : activity === null
                  ? emptyNote('Loading activity…')
                  : activity.length === 0
                    ? emptyNote('No activity recorded for this period.')
                    : groupByDay(activity).map((group) => (
                        <div key={group.day} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>{group.day}</span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {group.items.map((act) => (
                              <div
                                key={act.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  paddingRight: '12px',
                                  gap: '12px',
                                }}
                              >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
                                    {roleLabel(act.action)}
                                  </span>
                                  <span style={{ fontSize: '11.5px', color: subtextColor }}>{act.description}</span>
                                </div>
                                <span style={{ fontSize: '11.5px', color: subtextColor, flexShrink: 0 }}>
                                  {timeOf(act.created_at)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
            </div>
          </div>
      </div>

      {/* Right Column: Session Log (Rule 11 Split Layout) */}
      <aside
        className="custom-scrollbar hide-on-mobile"
        style={{
          width: '340px',
          flexShrink: 0,
          height: '100%',
          overflowY: 'auto',
          borderLeft: `1px solid ${borderColor}`,
          padding: '20px 24px 80px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px',
          backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
        }}
      >
        <h2
          style={{
            fontSize: '15px',
            fontWeight: 700,
            color: textColor,
            margin: 0,
          }}
        >
          Session log
        </h2>

        {/* Session log (GET …/session-history, grouped by day) */}
        {sessionsError
          ? emptyNote(sessionsError)
          : sessions === null
            ? emptyNote('Loading session log…')
            : sessions.length === 0
              ? emptyNote('No sessions recorded yet.')
              : groupByDay(sessions).map((group) => (
                  <div key={group.day} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>{group.day}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {group.items.map((ev) => {
                        const label = sessionEventLabel(ev.event_type);
                        const isActive = label === 'Logged in' && !endedSessions.has(ev.session_id);
                        return (
                          <div
                            key={ev.id}
                            style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>{label}</span>
                              {ev.location_label && (
                                <span style={{ fontSize: '11px', color: subtextColor }}>{ev.location_label}</span>
                              )}
                              {ev.user_agent && (
                                <span style={{ fontSize: '11px', color: subtextColor }}>
                                  {describeDevice(ev.user_agent)}
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                              <span style={{ fontSize: '11.5px', color: subtextColor }}>{timeOf(ev.created_at)}</span>
                              {isActive && (
                                <span style={{ fontSize: '11px', fontWeight: 600, color: '#22C55E' }}>Active</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
        </aside>
      </div>
  );
};
