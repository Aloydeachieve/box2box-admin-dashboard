'use client';

import React, { useState, useRef } from 'react';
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
  Monitor,
  CheckCircle2,
} from 'lucide-react';
import { UpdatePasswordModal } from './modals/UpdatePasswordModal';
import { Setup2FAModalStep1 } from './modals/Setup2FAModalStep1';
import { Setup2FAModalStep2 } from './modals/Setup2FAModalStep2';
import { Disable2FAModal } from './modals/Disable2FAModal';

interface AccountViewProps {
  isLightMode?: boolean;
}

export const AccountView: React.FC<AccountViewProps> = ({ isLightMode = false }) => {
  // Modal states
  const [showUpdatePassword, setShowUpdatePassword] = useState(false);
  const [showSetup2FAStep1, setShowSetup2FAStep1] = useState(false);
  const [showSetup2FAStep2, setShowSetup2FAStep2] = useState(false);
  const [showDisable2FA, setShowDisable2FA] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  // Dropdown filters
  const [summaryFilter, setSummaryFilter] = useState('Daily');
  const [activityDurationFilter, setActivityDurationFilter] = useState('Duration');

  // Active sessions mock state
  const [sessions, setSessions] = useState([
    {
      id: 'sess-1',
      ip: '192.168.1.1',
      location: 'Lagos, Nigeria',
      device: 'Chrome on Windows',
      date: 'Jun 15, 2026 | 13:25',
      isCurrent: true,
      status: 'Current session',
    },
    {
      id: 'sess-2',
      ip: '192.168.1.1',
      location: 'Lagos, Nigeria',
      device: 'Mozilla on Windows',
      date: 'Jun 15, 2026 | 13:25',
      isCurrent: false,
      status: 'Active',
    },
  ]);

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSignOutAll = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    triggerToast('All secondary sessions have been signed out.');
  };

  const handleSignOutSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    triggerToast('Session signed out successfully.');
  };

  // Drag-to-scroll ref for Rule 7 edge-to-edge summary cards
  const statScrollRef = useRef<HTMLDivElement>(null);

  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: isLightMode ? '#F9FAFB' : '#0B0B0C',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Central Content Column - Independently scrollable per Rule 11 */}
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          height: '100%',
          overflowY: 'auto',
          padding: '24px 32px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        {/* Toast Feedback */}
        {toastMessage && (
          <div
            style={{
              padding: '12px 18px',
              backgroundColor: '#1E293B',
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

        {/* 2 Sub-Columns Grid: Left profile card & Right settings/summary */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '360px 1fr',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          {/* Left Sub-Column Card: User info & Active sessions */}
          <div
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '16px',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* User Profile Header */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '84px', height: '84px', marginBottom: '12px' }}>
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                  alt="Aku Cynthia"
                  style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #F5C842',
                  }}
                />
                {/* Active online dot */}
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    border: '2px solid #141416',
                  }}
                />
              </div>

              <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: '0 0 6px 0' }}>
                Aku Cynthia
              </h2>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#10B981',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  padding: '2px 10px',
                  borderRadius: '12px',
                }}
              >
                Active
              </span>
            </div>

            {/* Profile Meta Info List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <Mail size={14} />
                  <span>Email</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>akucynthia@gmail.com</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <Phone size={14} />
                  <span>Phone</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>+2347095635637</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <Shield size={14} />
                  <span>Permissions</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>Inventory | Admin | Orders</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <MapPin size={14} />
                  <span>Branches</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>Awka | Lagos | Onitsha</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <Calendar size={14} />
                  <span>Joined</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>Aug 02, 2024 | 11:56 AM</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: subtextColor, fontSize: '12px', marginBottom: '3px' }}>
                  <Clock size={14} />
                  <span>Last active</span>
                </div>
                <div style={{ color: textColor, fontWeight: 500 }}>Now</div>
              </div>
            </div>

            {/* Horizontal Hairline Divider */}
            <div style={{ height: '1px', backgroundColor: borderColor, margin: '4px 0' }} />

            {/* Active Sessions List */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 600, color: textColor }}>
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
                    fontSize: '12px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: 0,
                  }}
                >
                  <span>Sign out all</span>
                  <LogOut size={13} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: textColor }}>{sess.ip}</div>
                      <div style={{ color: subtextColor }}>{sess.location}</div>
                      <div style={{ color: subtextColor }}>{sess.device}</div>
                      {!sess.isCurrent && (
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
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: subtextColor, fontSize: '11px' }}>{sess.date}</div>
                      <div
                        style={{
                          color: '#10B981',
                          fontWeight: 500,
                          fontSize: '11px',
                          marginTop: '2px',
                        }}
                      >
                        {sess.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sub-Column: Security settings, Summary stat cards, Activity history */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* 1. Security Settings Card */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: textColor, margin: '0 0 4px 0' }}>
                  Security settings
                </h3>
                <p style={{ fontSize: '12px', color: subtextColor, margin: 0 }}>
                  Manage your account preferences
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Password Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '16px',
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(168, 85, 247, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#A855F7',
                      }}
                    >
                      <Lock size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: textColor }}>
                        Password
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>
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
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: '6px 10px',
                    }}
                  >
                    Update password
                  </button>
                </div>

                {/* 2FA Row */}
                <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: is2FAEnabled ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 200, 66, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: is2FAEnabled ? '#10B981' : '#F5C842',
                      }}
                    >
                      <Shield size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: textColor }}>
                        2FA
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>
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
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '6px 10px',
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
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '6px 10px',
                      }}
                    >
                      Set up 2FA
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Summary Stat Cards Track - Rule 7 Edge-to-Edge Scrolling */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '14px',
                }}
              >
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: textColor, margin: 0 }}>
                  Summary
                </h3>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px',
                    color: subtextColor,
                    cursor: 'pointer',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <span>{summaryFilter}</span>
                  <ChevronDown size={14} />
                </div>
              </div>

              {/* Edge-to-edge scrollable track */}
              <div
                ref={statScrollRef}
                className="custom-scrollbar"
                style={{
                  display: 'flex',
                  gap: '16px',
                  overflowX: 'auto',
                  paddingBottom: '8px',
                }}
              >
                <div
                  style={{
                    minWidth: '180px',
                    flex: '1 0 180px',
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                    borderRadius: '14px',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '8px' }}>
                    Active duration
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>
                    4hrs
                  </div>
                </div>

                <div
                  style={{
                    minWidth: '180px',
                    flex: '1 0 180px',
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                    borderRadius: '14px',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '8px' }}>
                    Total actions
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>
                    94
                  </div>
                </div>

                <div
                  style={{
                    minWidth: '180px',
                    flex: '1 0 180px',
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                    borderRadius: '14px',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '8px' }}>
                    Admin Impact
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>
                    20%
                  </div>
                </div>

                <div
                  style={{
                    minWidth: '180px',
                    flex: '1 0 180px',
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                    borderRadius: '14px',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '8px' }}>
                    Inventory Impact
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>
                    45%
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Activity History Card */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: textColor, margin: 0 }}>
                  Activity history
                </h3>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px',
                    color: subtextColor,
                    cursor: 'pointer',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    backgroundColor: isLightMode ? '#F3F4F6' : '#1A1A1E',
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <span>{activityDurationFilter}</span>
                  <ChevronDown size={14} />
                </div>
              </div>

              {/* Internal scrollable feed */}
              <div
                className="custom-scrollbar"
                style={{
                  maxHeight: '320px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  paddingRight: '6px',
                }}
              >
                {/* Date Group 1 */}
                <div>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: textColor,
                      marginBottom: '12px',
                    }}
                  >
                    June 02, 2025
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Admin added</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>Uche Benjamin</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Report resolved</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>R-123456</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Promotion created</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>Weekend discount</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Revenue rule created</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>Delivery fee commission</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>
                  </div>
                </div>

                {/* Date Group 2 */}
                <div>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: textColor,
                      marginBottom: '12px',
                    }}
                  >
                    June 01, 2025
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Admin added</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>Uche Benjamin</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Report resolved</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>R-123456</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div>
                        <div style={{ fontWeight: 500, color: textColor }}>Promotion created</div>
                        <div style={{ fontSize: '12px', color: subtextColor }}>Weekend discount</div>
                      </div>
                      <div style={{ fontSize: '12px', color: subtextColor }}>13:25</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static Right Sidebar - Session Log per Rule 11 */}
      <aside
        className="custom-scrollbar"
        style={{
          width: '300px',
          flexShrink: 0,
          height: '100%',
          borderLeft: `1px solid ${borderColor}`,
          padding: '24px 20px',
          boxSizing: 'border-box',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: textColor, margin: 0 }}>
          Session log
        </h3>

        {/* Date Group: June 03, 2025 */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: textColor, marginBottom: '14px' }}>
            June 03, 2025
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: textColor }}>Logged in</div>
                <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                <div style={{ color: subtextColor }}>Chrome on Windows</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: subtextColor }}>13:25</div>
                <div style={{ color: '#10B981', fontWeight: 600, marginTop: '2px' }}>Active</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: textColor }}>Logged out</div>
                <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                <div style={{ color: subtextColor }}>Mozilla on Windows</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: subtextColor }}>13:25</div>
              </div>
            </div>
          </div>
        </div>

        {/* Date Group: June 01, 2025 */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: textColor, marginBottom: '14px' }}>
            June 01, 2025
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: textColor }}>Logged out</div>
                <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                <div style={{ color: subtextColor }}>Mozilla on Windows</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: subtextColor }}>13:25</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: textColor }}>Logged in</div>
                <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                <div style={{ color: subtextColor }}>Chrome on Windows</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: subtextColor }}>13:25</div>
                <div style={{ color: '#10B981', fontWeight: 600, marginTop: '2px' }}>Active</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: textColor }}>Logged in</div>
                <div style={{ color: subtextColor }}>Lagos, Nigeria</div>
                <div style={{ color: subtextColor }}>Mozilla on Windows</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: subtextColor }}>13:25</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Modals */}
      <UpdatePasswordModal
        isOpen={showUpdatePassword}
        onClose={() => setShowUpdatePassword(false)}
        onSuccess={() => triggerToast('Password updated successfully.')}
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
    </div>
  );
};
