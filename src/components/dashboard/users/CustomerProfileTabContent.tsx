'use client';

import React from 'react';
import {
  Badge,
  type BadgeTone,
  ProfileStatStrip,
  ProfileTableCard,
  ProfileTableHead,
  ProfilePagination,
  RewardsTable,
  ReferralsTable,
  ReportsTable,
  useProfileTableStyles,
} from './ProfileTabKit';

/**
 * Customer profile tab content (Figma: "Desktop - User - customer - view profile").
 * Renders, for the active tab: the stat strip, the table card and the decoupled pagination.
 * The tab row, Search and Filter stay in UserProfileDetailView, above this (Rule 1).
 */

export type CustomerSubTab = 'bookings' | 'wallet' | 'rewards' | 'referrals' | 'reports';

interface CustomerProfileTabContentProps {
  activeSubTab: CustomerSubTab;
  isLightMode?: boolean;
}

// ---- Figma data per tab ----
const STAT_CARDS: Record<CustomerSubTab, { label: string; value: string }[]> = {
  bookings: [
    { label: 'Cancelled Bookings', value: '7,935' },
    { label: 'Failed Deliveries', value: '8' },
    { label: 'Avg Booking Value', value: '₦2,050' },
    { label: 'Booking Completion Time', value: '43s' },
  ],
  wallet: [
    { label: 'Total Deposited', value: '₦2,050' },
    { label: 'Total Spent', value: '₦7,935' },
    { label: 'Transaction Success Rate', value: '98%' },
    { label: 'Average Transaction', value: '₦1,200' },
  ],
  rewards: [
    { label: 'Total Points Earned', value: '12 Pts.' },
    { label: 'Total Points Spent', value: '7 Pts' },
    { label: 'Total Badges Unlocked', value: '12' },
    { label: 'Point redemption rate', value: '89%' },
  ],
  referrals: [
    { label: 'Total Referrals', value: '12' },
    { label: 'Active Referrals', value: '7' },
    { label: 'Points earned', value: '320 Pts' },
    { label: 'Conversion rate', value: '89%' },
  ],
  reports: [
    { label: 'Total Reports', value: '12' },
    { label: 'Open Reports', value: '7' },
    { label: 'Resolved Reports', value: '5' },
    { label: 'Escalated Reports', value: '4' },
  ],
};

const BOOKINGS = [
  { id: '#196723', pickup: 'A5 9201 MyBox locker 136YR6', dropoff: '-', type: 'Storage', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'In storage', tone: 'neutral' as BadgeTone },
  { id: '#198096', pickup: 'J3 2910 MyBox locker 90WEX7', dropoff: 'A5 9201 MyBox locker 136YR6', type: 'Delivery', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
  { id: '#109456', pickup: 'K8 7435 MyBox locker 29HYU6', dropoff: 'A5 9201 MyBox locker 136YR6', type: 'Delivery', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
  { id: '#124897', pickup: 'E4 3307 MyBox locker 85NBR1', dropoff: '-', type: 'Storage', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Picked up', tone: 'success' as BadgeTone },
  { id: '#105677', pickup: 'D1 6593 MyBox locker 52MJX4', dropoff: 'A5 9201 MyBox locker 136YR6', type: 'Delivery', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'In progress', tone: 'warning' as BadgeTone },
  { id: '#108567', pickup: 'C7 2189 MyBox locker 77PLD9', dropoff: 'A5 9201 MyBox locker 136YR6', type: 'Delivery', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
];

const WALLET = [
  { id: '#196723', method: 'Card', type: 'Deposit', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Failed', tone: 'error' as BadgeTone },
  { id: '#198096', method: 'Bank transfer', type: 'Deposit', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
  { id: '#109456', method: 'Wallet balance', type: 'Booking fee', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
  { id: '#124897', method: 'Bank transfer', type: 'Deposit', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
  { id: '#105677', method: 'Card', type: 'Deposit', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Pending', tone: 'warning' as BadgeTone },
  { id: '#108567', method: 'Card', type: 'Deposit', date: 'Jun 12, 2025', amount: '₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
];

export const CustomerProfileTabContent: React.FC<CustomerProfileTabContentProps> = ({
  activeSubTab,
  isLightMode = false,
}) => {
  const s = useProfileTableStyles(isLightMode);

  const renderTable = () => {
    if (activeSubTab === 'bookings') {
      return (
        <ProfileTableCard isLightMode={isLightMode} minWidth={900}>
          <ProfileTableHead cols={['Order ID', 'Pick up', 'Drop off', 'Type', 'Date', 'Amount', 'Status']} isLightMode={isLightMode} />
          <tbody>
            {BOOKINGS.map((r, idx) => (
              <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, BOOKINGS.length) }}>
                <td style={{ ...s.tdStyle, ...s.edge(0, 7), textDecoration: 'underline' }}>{r.id}</td>
                <td style={{ ...s.tdStyle, ...s.edge(1, 7), textDecoration: 'underline' }}>{r.pickup}</td>
                <td style={{ ...s.tdStyle, ...s.edge(2, 7), textDecoration: r.dropoff === '-' ? 'none' : 'underline' }}>{r.dropoff}</td>
                <td style={{ ...s.tdStyle, ...s.edge(3, 7) }}>{r.type}</td>
                <td style={{ ...s.tdStyle, ...s.edge(4, 7) }}>{r.date}</td>
                <td style={{ ...s.tdStyle, ...s.edge(5, 7) }}>{r.amount}</td>
                <td style={{ ...s.tdStyle, ...s.edge(6, 7) }}>
                  <Badge label={r.status} tone={r.tone} />
                </td>
              </tr>
            ))}
          </tbody>
        </ProfileTableCard>
      );
    }

    if (activeSubTab === 'wallet') {
      return (
        <ProfileTableCard isLightMode={isLightMode} minWidth={760}>
          <ProfileTableHead cols={['Txn ID', 'Method', 'Type', 'Date', 'Amount', 'Status']} isLightMode={isLightMode} />
          <tbody>
            {WALLET.map((r, idx) => (
              <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, WALLET.length) }}>
                <td style={{ ...s.tdStyle, ...s.edge(0, 6), textDecoration: 'underline' }}>{r.id}</td>
                <td style={{ ...s.tdStyle, ...s.edge(1, 6) }}>{r.method}</td>
                <td style={{ ...s.tdStyle, ...s.edge(2, 6) }}>{r.type}</td>
                <td style={{ ...s.tdStyle, ...s.edge(3, 6) }}>{r.date}</td>
                <td style={{ ...s.tdStyle, ...s.edge(4, 6) }}>{r.amount}</td>
                <td style={{ ...s.tdStyle, ...s.edge(5, 6) }}>
                  <Badge label={r.status} tone={r.tone} />
                </td>
              </tr>
            ))}
          </tbody>
        </ProfileTableCard>
      );
    }

    if (activeSubTab === 'rewards') return <RewardsTable isLightMode={isLightMode} />;
    if (activeSubTab === 'referrals') return <ReferralsTable isLightMode={isLightMode} />;
    return <ReportsTable isLightMode={isLightMode} />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      <ProfileStatStrip cards={STAT_CARDS[activeSubTab]} isLightMode={isLightMode} />
      {renderTable()}
      <ProfilePagination isLightMode={isLightMode} />
    </div>
  );
};
