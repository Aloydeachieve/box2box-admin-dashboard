'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, MoreVertical } from 'lucide-react';

/**
 * Shared pieces for the user profile tabs (customer and rider views):
 * stat strip, table card, decoupled pagination and the tables both views share
 * (Rewards, Referrals, Reports). Same Figma tokens as before.
 *
 * Responsiveness: like the box owner tables, each table sits in a sideways-scroll
 * wrapper with a minimum width, and cells never wrap or cut text. On a narrow screen
 * the columns keep their spacing and the table slides instead of squashing.
 */

export type BadgeTone = 'success' | 'warning' | 'error' | 'neutral' | 'info';

// Figma badge tokens (background / text)
export const BADGE_TONES: Record<BadgeTone, { bg: string; color: string }> = {
  success: { bg: 'rgba(183, 223, 185, 0.1)', color: '#4CAF50' },
  warning: { bg: 'rgba(255, 201, 102, 0.1)', color: '#B37300' },
  error: { bg: 'rgba(217, 79, 79, 0.1)', color: '#D32F2F' },
  neutral: { bg: 'rgba(88, 95, 99, 0.1)', color: '#B0BEC5' },
  info: { bg: 'rgba(146, 60, 199, 0.05)', color: '#923CC7' },
};

export const AVATAR_URL =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80';

export function useProfileTableStyles(isLightMode: boolean) {
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(123, 133, 138, 0.1)';
  const headColor = isLightMode ? '#6B7280' : '#585F63';
  const cellColor = isLightMode ? '#111827' : '#DFE5E8';
  const subCellColor = isLightMode ? '#6B7280' : '#9EABB1';
  const cardLabelColor = isLightMode ? '#6B7280' : '#7B858A';
  const cardValueColor = isLightMode ? '#111827' : '#D0D8DC';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#141416';

  const thStyle: React.CSSProperties = {
    padding: '8px 12px',
    height: '60px',
    boxSizing: 'border-box',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '14px',
    color: headColor,
    textAlign: 'left',
    whiteSpace: 'nowrap',
  };
  const tdStyle: React.CSSProperties = {
    padding: '8px 12px',
    height: '60px',
    boxSizing: 'border-box',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: '14px',
    color: cellColor,
    textAlign: 'left',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  };
  // First/last cells carry the 20px row inset from Figma
  const edge = (i: number, total: number): React.CSSProperties => ({
    paddingLeft: i === 0 ? '20px' : '12px',
    paddingRight: i === total - 1 ? '20px' : '12px',
  });
  const ellipsis: React.CSSProperties = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };
  // Row lines run the full table width; the last row has none (the card border closes it)
  const rowBorder = (idx: number, total: number) => (idx === total - 1 ? 'none' : `1px solid ${borderColor}`);

  return {
    borderColor,
    headColor,
    cellColor,
    subCellColor,
    cardLabelColor,
    cardValueColor,
    dropdownBg,
    thStyle,
    tdStyle,
    edge,
    ellipsis,
    rowBorder,
  };
}

export const Badge = ({ label, tone }: { label: string; tone: BadgeTone }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2px 8px 2px 6px',
      borderRadius: '16px',
      backgroundColor: BADGE_TONES[tone].bg,
      color: BADGE_TONES[tone].color,
      fontFamily: 'var(--font-inter), Inter, sans-serif',
      fontSize: '12px',
      fontWeight: 500,
      lineHeight: '18px',
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </span>
);

/** 4 stat cards above the table, border only */
export const ProfileStatStrip = ({
  cards,
  isLightMode,
}: {
  cards: { label: string; value: string }[];
  isLightMode: boolean;
}) => {
  const s = useProfileTableStyles(isLightMode);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
      {cards.map((card) => (
        <div
          key={card.label}
          style={{
            border: `1px solid ${s.borderColor}`,
            borderRadius: '8px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 500, lineHeight: '14px', color: s.cardLabelColor }}>{card.label}</span>
          <span style={{ fontSize: '16px', fontWeight: 500, lineHeight: '22px', color: s.cardValueColor, ...s.ellipsis }}>
            {card.value}
          </span>
        </div>
      ))}
    </div>
  );
};

/** Table card: border only, rows only (Rules 1, 6). The inner wrapper slides sideways on small screens. */
export const ProfileTableCard = ({
  isLightMode,
  minWidth,
  children,
}: {
  isLightMode: boolean;
  minWidth: number;
  children: React.ReactNode;
}) => {
  const s = useProfileTableStyles(isLightMode);
  return (
    <div style={{ border: `1px solid ${s.borderColor}`, borderRadius: '12px', width: '100%', overflow: 'hidden' }}>
      <div className="custom-scrollbar" style={{ width: '100%', overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: `${minWidth}px`, borderCollapse: 'collapse' }}>{children}</table>
      </div>
    </div>
  );
};

export const ProfileTableHead = ({ cols, isLightMode }: { cols: string[]; isLightMode: boolean }) => {
  const s = useProfileTableStyles(isLightMode);
  return (
    <thead>
      <tr style={{ borderBottom: `1px solid ${s.borderColor}` }}>
        {cols.map((c, i) => (
          <th key={c} style={{ ...s.thStyle, ...s.edge(i, cols.length) }}>
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
};

/** Decoupled pagination directly under the table, chevrons next to the count (Rule 1) */
export const ProfilePagination = ({ isLightMode }: { isLightMode: boolean }) => {
  const s = useProfileTableStyles(isLightMode);
  const chevron: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: '4px',
    borderRadius: '4px',
    border: 'none',
    backgroundColor: 'rgba(123, 133, 138, 0.2)',
    color: s.cellColor,
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
      <span style={{ fontSize: '14px', lineHeight: '22px', color: s.headColor }}>1 - 100 of 5,000,045</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button type="button" aria-label="Previous page" disabled style={{ ...chevron, opacity: 0.2, cursor: 'not-allowed' }}>
          <ChevronLeft size={18} />
        </button>
        <button type="button" aria-label="Next page" style={{ ...chevron, cursor: 'pointer' }}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

// ---------------- Shared tables (same in the customer and rider Figma views) ----------------

const REWARDS = [
  { id: 'r1', action: 'Completed Delivery', points: '+2', date: 'Jun 12, 2025' },
  { id: 'r2', action: 'Redeemed for Free Delivery', points: '-50', date: 'Jun 12, 2025' },
  { id: 'r3', action: 'Referral Bonus', points: '+5', date: 'Jun 12, 2025' },
  { id: 'r4', action: 'Unlocked starter badge', points: '-5', date: 'Jun 12, 2025' },
];

export const RewardsTable = ({ isLightMode }: { isLightMode: boolean }) => {
  const s = useProfileTableStyles(isLightMode);
  return (
    <ProfileTableCard isLightMode={isLightMode} minWidth={480}>
      <ProfileTableHead cols={['Action', 'Points', 'Date']} isLightMode={isLightMode} />
      <tbody>
        {REWARDS.map((r, idx) => (
          <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, REWARDS.length) }}>
            <td style={{ ...s.tdStyle, ...s.edge(0, 3) }}>{r.action}</td>
            <td style={{ ...s.tdStyle, ...s.edge(1, 3), color: r.points.startsWith('-') ? '#D32F2F' : '#4CAF50' }}>{r.points}</td>
            <td style={{ ...s.tdStyle, ...s.edge(2, 3), width: '120px' }}>{r.date}</td>
          </tr>
        ))}
      </tbody>
    </ProfileTableCard>
  );
};

const REFERRALS = [
  { id: 'f1', name: 'Akuagwuagwu Mmerichukwu', phone: '08156724568', email: 'ae@gmail.com', userType: 'Customer', date: 'Jun 12, 2025', balance: '₦300,000,000,000', status: 'Signed up', tone: 'neutral' as BadgeTone },
  { id: 'f2', name: 'Akuagwuagwu Mmerichukwu', phone: '08156724568', email: 'ae@gmail.com', userType: 'Rider', date: 'Jun 12, 2025', balance: '₦300,000,000,000', status: 'Active', tone: 'success' as BadgeTone },
  { id: 'f3', name: 'Akuagwuagwu Mmerichukwu', phone: '08156724568', email: 'ae@gmail.com', userType: 'Owner', date: 'Jun 12, 2025', balance: '₦300,000,000,000', status: 'High value', tone: 'info' as BadgeTone },
];

export const ReferralsTable = ({ isLightMode }: { isLightMode: boolean }) => {
  const s = useProfileTableStyles(isLightMode);
  return (
    <ProfileTableCard isLightMode={isLightMode} minWidth={820}>
      <ProfileTableHead cols={['User', 'User type', 'Date joined', 'Wallet balance', 'Status']} isLightMode={isLightMode} />
      <tbody>
        {REFERRALS.map((r, idx) => (
          <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, REFERRALS.length) }}>
            <td style={{ ...s.tdStyle, ...s.edge(0, 5) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ position: 'relative', width: '40px', height: '40px', flexShrink: 0 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={AVATAR_URL}
                    alt={r.name}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#BEA887' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      right: 0,
                      bottom: 0,
                      width: '10px',
                      height: '10px',
                      borderRadius: '5px',
                      backgroundColor: '#4CAF50',
                      border: '1.5px solid #F7F9F9',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: s.cellColor, textDecoration: 'underline' }}>{r.name}</span>
                  <span style={{ fontSize: '10px', fontWeight: 400, color: s.subCellColor }}>{r.phone}</span>
                  <span style={{ fontSize: '10px', fontWeight: 400, color: s.subCellColor }}>{r.email}</span>
                </div>
              </div>
            </td>
            <td style={{ ...s.tdStyle, ...s.edge(1, 5) }}>{r.userType}</td>
            <td style={{ ...s.tdStyle, ...s.edge(2, 5) }}>{r.date}</td>
            <td style={{ ...s.tdStyle, ...s.edge(3, 5) }}>{r.balance}</td>
            <td style={{ ...s.tdStyle, ...s.edge(4, 5) }}>
              <Badge label={r.status} tone={r.tone} />
            </td>
          </tr>
        ))}
      </tbody>
    </ProfileTableCard>
  );
};

const REPORTS = [
  { key: 'p1', id: '#196723', title: 'Missing package', description: 'I can’t find my package in the cabinet', category: 'Theft', ref: '#196723', date: 'Jun 12, 2025', severity: 'High', severityTone: 'error' as BadgeTone, status: 'Pending' },
  { key: 'p2', id: '#196723', title: 'Dirty box', description: 'My food was kept in an unclean cabinet', category: 'Cleanliness', ref: '#196723', date: 'Jun 12, 2025', severity: 'Low', severityTone: 'neutral' as BadgeTone, status: 'Pending' },
  { key: 'p3', id: '#196723', title: 'Dirty box', description: 'My food was kept in an unclean cabinet', category: 'Cleanliness', ref: '#196723', date: 'Jun 12, 2025', severity: 'Medium', severityTone: 'warning' as BadgeTone, status: 'Pending' },
];

export const ReportsTable = ({ isLightMode }: { isLightMode: boolean }) => {
  const router = useRouter();
  const s = useProfileTableStyles(isLightMode);
  // Open menu + where to draw it. Drawn with position: fixed so the sideways-scroll
  // wrapper can never clip it (Rule 9); last rows open upward.
  const [menu, setMenu] = useState<{ key: string; id: string; category: string; right: number; top?: number; bottom?: number } | null>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    document.addEventListener('click', close);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('click', close);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [menu]);

  const cols = ['Report ID', 'Title / Description', 'Category', 'Booking / Txn ID', 'Date', 'Severity', 'Status', 'Action'];
  return (
    <>
      <ProfileTableCard isLightMode={isLightMode} minWidth={960}>
        <ProfileTableHead cols={cols} isLightMode={isLightMode} />
        <tbody>
          {REPORTS.map((r, idx) => {
            const isNearBottom = idx >= REPORTS.length - 2;
            return (
              <tr key={r.key} style={{ borderBottom: s.rowBorder(idx, REPORTS.length) }}>
                <td style={{ ...s.tdStyle, ...s.edge(0, 8), textDecoration: 'underline' }}>{r.id}</td>
                <td style={{ ...s.tdStyle, ...s.edge(1, 8) }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '170px' }}>
                    <span style={{ ...s.ellipsis, fontSize: '12px', fontWeight: 600, color: s.cellColor }}>{r.title}</span>
                    <span style={{ ...s.ellipsis, fontSize: '10px', fontWeight: 400, color: s.subCellColor }}>{r.description}</span>
                  </div>
                </td>
                <td style={{ ...s.tdStyle, ...s.edge(2, 8) }}>{r.category}</td>
                <td style={{ ...s.tdStyle, ...s.edge(3, 8), textDecoration: 'underline' }}>{r.ref}</td>
                <td style={{ ...s.tdStyle, ...s.edge(4, 8) }}>{r.date}</td>
                <td style={{ ...s.tdStyle, ...s.edge(5, 8) }}>
                  <Badge label={r.severity} tone={r.severityTone} />
                </td>
                <td style={{ ...s.tdStyle, ...s.edge(6, 8) }}>
                  <Badge label={r.status} tone="neutral" />
                </td>
                <td style={{ ...s.tdStyle, ...s.edge(7, 8) }}>
                  <button
                    type="button"
                    aria-label="Report actions"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (menu?.key === r.key) {
                        setMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      setMenu({
                        key: r.key,
                        id: r.id,
                        category: r.category,
                        right: window.innerWidth - rect.right,
                        ...(isNearBottom ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
                      });
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: s.cellColor,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <MoreVertical size={24} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </ProfileTableCard>

      {menu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            right: `${menu.right}px`,
            top: menu.top !== undefined ? `${menu.top}px` : 'auto',
            bottom: menu.bottom !== undefined ? `${menu.bottom}px` : 'auto',
            width: '130px',
            backgroundColor: s.dropdownBg,
            borderRadius: '10px',
            border: `1px solid ${isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)'}`,
            padding: '6px',
            zIndex: 60,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMenu(null);
              router.push(`/support/reports/${encodeURIComponent(menu.id)}?category=${encodeURIComponent(menu.category)}`);
            }}
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              padding: '8px 10px',
              textAlign: 'left',
              color: s.cellColor,
              fontSize: '12.5px',
              fontWeight: 500,
              cursor: 'pointer',
              borderRadius: '6px',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : 'rgba(255, 255, 255, 0.05)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            View
          </button>
        </div>
      )}
    </>
  );
};
