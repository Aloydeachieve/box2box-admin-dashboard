'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Mail } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { ResolveAlertModal } from './modals/ResolveAlertModal';
import { AlertResolvedToast } from './modals/AlertResolvedToast';

interface AlertDetailViewProps {
  alertId?: string;
  isLightMode?: boolean;
}

export const AlertDetailView: React.FC<AlertDetailViewProps> = ({
  alertId = '12345',
  isLightMode = false,
}) => {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get('status') === 'resolved' ? 'resolved' : 'active';

  const [currentStatus, setCurrentStatus] = useState<'active' | 'resolved'>(initialStatus);
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [isToastVisible, setIsToastVisible] = useState(false);

  const { setOnResolveAlertClick, setIsAlertResolved } = useAdmin();

  const isResolved = currentStatus === 'resolved';

  // Synchronize header button state with AdminContext
  useEffect(() => {
    setIsAlertResolved(isResolved);
    setOnResolveAlertClick(() => () => {
      if (!isResolved) {
        setIsResolveModalOpen(true);
      }
    });

    return () => {
      setIsAlertResolved(false);
      setOnResolveAlertClick(null);
    };
  }, [isResolved, setIsAlertResolved, setOnResolveAlertClick]);

  const handleResolveAlert = (statement: string) => {
    setCurrentStatus('resolved');
    setIsToastVisible(true);
  };

  // Rule 6: Zero extra contrast - natural dark page background
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Middle Content Column (Rule 11: Independent scrolling, vertical scrollbar right at border) */}
      <main
        className="custom-scrollbar"
        style={{
          flex: 1,
          height: '100%',
          overflowY: 'auto',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxSizing: 'border-box',
        }}
      >
        {/* Container 1: Top details matching Figma Image 6 */}
        <section
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '10px',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* Line 1: Alert Name (underlined, not clickable), Category, and Badges in ONE SINGLE LINE */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: textColor,
                textDecoration: 'underline',
                letterSpacing: '-0.01em',
              }}
            >
              Mybox-12345
            </span>

            <span style={{ fontSize: '13px', color: subtextColor }}>
              High Theft Reports
            </span>

            {/* Severity Pill Badge */}
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#EF4444',
                lineHeight: 1.2,
              }}
            >
              Critical
            </span>

            {/* Status Pill Badge */}
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: isResolved
                  ? 'rgba(34, 197, 94, 0.15)'
                  : 'rgba(255, 255, 255, 0.08)',
                color: isResolved ? '#22C55E' : '#A0A0A5',
                lineHeight: 1.2,
              }}
            >
              {isResolved ? 'Resolved' : 'Pending'}
            </span>
          </div>

          {/* Line 2: Trigger Description Text */}
          <div style={{ fontSize: '13px', color: textColor, lineHeight: 1.5 }}>
            This alert was triggered because: Theft reports reached{' '}
            <span style={{ color: '#EF4444', fontWeight: 700 }}>3</span> within{' '}
            <span style={{ color: '#EF4444', fontWeight: 700 }}>24 hours</span>
          </div>

          {/* Line 3: Auto-Event & Date (NO divider lines inside container!) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: subtextColor }}>Auto-Event</span>
              <span style={{ color: textColor, fontWeight: 600 }}>Flagged</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: subtextColor }}>Date</span>
              <span style={{ color: textColor, fontWeight: 600 }}>March 15, 2026 | 11:10 AM</span>
            </div>
          </div>
        </section>

        {/* Container 2: Trigger breakdown matching Figma Image 6 */}
        <section
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '10px',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: textColor, margin: 0 }}>
            Trigger breakdown
          </h4>

          {/* NO divider lines between rows! Clean and compact */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: '1st report', time: 'March 15, 2026 | 11:10 AM' },
              { label: '2nd report', time: 'March 15, 2026 | 11:10 AM' },
              { label: '3rd report', time: 'March 15, 2026 | 11:10 AM' },
            ].map((report, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  // justifyContent: 'space-between',
                  gap: '20px'
                }}
              >
                <span style={{ fontSize: '13px', color: textColor, fontWeight: 500 }}>
                  {report.label}
                </span>
                <span style={{ fontSize: '12px', color: subtextColor }}>{report.time}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Container 3: Linked participants matching Figma Image 6 */}
        <section
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '10px',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: textColor, margin: 0 }}>
            Linked participants
          </h4>

          {/* NO divider lines between participants! Clean, compact and underlined names */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {[
              { role: 'Box Owner', name: 'Benjamin Edward' },
              { role: 'Reporter 1', name: 'Aku Cynthia', ref: 'R-12345' },
              { role: 'Reporter 2', name: 'Mary Akunnaya', ref: 'R-12345' },
              { role: 'Reporter 3', name: 'Glory Eze', ref: 'R-12345' },
              { role: 'Rider', name: 'Benjamin Edward' },
            ].map((p, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12.5px', color: subtextColor }}>{p.role}</span>
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: textColor,
                      textDecoration: 'underline',
                      cursor: 'default',
                    }}
                  >
                    {p.name}
                  </span>
                  {p.ref && (
                    <span style={{ fontSize: '12px', color: subtextColor }}>{p.ref}</span>
                  )}
                </div>

                {/* Right-aligned yellow Send Email button matching Figma Image 6 */}
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: yellowColor,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 4px',
                  }}
                >
                  <Mail size={13} color={yellowColor} />
                  <span>Send email</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Right Sidebar (Rule 11: Static, independent scrollbar at right edge, NO border lines between items!) */}
      <aside
        className="custom-scrollbar"
        style={{
          width: '320px',
          height: '100%',
          overflowY: 'auto',
          borderLeft: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      >
        <h4 style={{ fontSize: '14px', fontWeight: 700, color: textColor, margin: 0 }}>
          Activity history
        </h4>

        {/* Clean feed matching Figma Image 6 - NO border lines dividing items! */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Entry 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
              {isResolved ? 'Alert Resolved' : 'Alert Pending'}
            </div>
            <div style={{ fontSize: '12px', color: subtextColor }}>
              Box has been disabled until further notice
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span>Admin</span>
            </div>
            <div style={{ fontSize: '11px', color: subtextColor }}>March 15, 2026 | 13:25</div>
          </div>

          {/* Entry 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
              Emailed owner
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span>Admin</span>
            </div>
            <div style={{ fontSize: '11px', color: subtextColor }}>March 15, 2026 | 13:25</div>
          </div>

          {/* Entry 3 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
              Emailed reporter 1
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span>Admin</span>
            </div>
            <div style={{ fontSize: '11px', color: subtextColor }}>March 15, 2026 | 13:25</div>
          </div>

          {/* Entry 4 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
              Trigger auto-event action executed
            </div>
            <div style={{ fontSize: '12px', color: subtextColor }}>Box suspended</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
              <span>System</span>
              <span>Auto</span>
            </div>
            <div style={{ fontSize: '11px', color: subtextColor }}>March 15, 2026 | 13:25</div>
          </div>

          {/* Entry 5 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
              Alert triggreed
            </div>
            <div style={{ fontSize: '12px', color: subtextColor }}>
              Theft report reached 3 in 24hrs
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
              <span>System</span>
              <span>Auto</span>
            </div>
            <div style={{ fontSize: '11px', color: subtextColor }}>March 15, 2026 | 13:25</div>
          </div>
        </div>
      </aside>

      {/* Resolve Modal */}
      <ResolveAlertModal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        onResolve={handleResolveAlert}
        isLightMode={isLightMode}
      />

      {/* Toast */}
      <AlertResolvedToast
        isVisible={isToastVisible}
        onClose={() => setIsToastVisible(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
