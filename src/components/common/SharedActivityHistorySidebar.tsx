'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

interface SharedActivityHistorySidebarProps {
  isLightMode?: boolean;
}

export const SharedActivityHistorySidebar: React.FC<SharedActivityHistorySidebarProps> = ({
  isLightMode = false,
}) => {
  const router = useRouter();

  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <aside
      className="custom-scrollbar"
      style={{
        width: '320px',
        height: '100%',
        overflowY: 'auto',
        borderLeft: `1px solid ${borderColor}`,
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        boxSizing: 'border-box',
        flexShrink: 0,
        backgroundColor: isLightMode ? '#F9FAFB' : 'transparent',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Header Row: Functions as interactive button to open full activity history */}
      <div
        onClick={() => router.push('/transactions/revenue-configuration/activity')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            router.push('/transactions/revenue-configuration/activity');
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          padding: '4px 6px',
          margin: '0 -6px',
          borderRadius: '8px',
          transition: 'background-color 0.15s ease',
        }}
        onMouseOver={(e) =>
          (e.currentTarget.style.backgroundColor = isLightMode
            ? 'rgba(0, 0, 0, 0.04)'
            : 'rgba(255, 255, 255, 0.04)')
        }
        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        <h3
          style={{
            fontSize: '15px',
            fontWeight: 700,
            color: textColor,
            margin: 0,
          }}
        >
          Activity history
        </h3>

        <span
          style={{
            color: subtextColor,
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          See more
        </span>
      </div>

      {/* Activity items directly on page background */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {/* Group 1: June 03, 2025 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: textColor,
              letterSpacing: '-0.01em',
            }}
          >
            June 03, 2025
          </span>

          {/* Item 1 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Basic plan</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Uche Oduah</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>

          {/* Item 2 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Promotion started
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Black friday</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>System</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Auto</span>
            </div>
          </div>

          {/* Item 3 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Promotion created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Weekend discount</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Blessing Abang</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>

          {/* Item 4 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Revenue rule created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>
                Delivery fee commission
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Anthony Joshua</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>
        </div>

        {/* Group 2: June 02, 2025 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '8px' }}>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: textColor,
              letterSpacing: '-0.01em',
            }}
          >
            June 02, 2025
          </span>

          {/* Item 1 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Basic plan</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Uche Oduah</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>

          {/* Item 2 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Promotion started
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Black friday</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>System</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Auto</span>
            </div>
          </div>

          {/* Item 3 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Promotion created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Weekend discount</span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Blessing Abang</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>

          {/* Item 4 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Revenue rule created
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>
                Delivery fee commission
              </span>
              <span style={{ fontSize: '11.5px', color: subtextColor }}>Anthony Joshua</span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>13:25</span>
              <span style={{ fontSize: '11px', color: subtextColor }}>Admin</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
