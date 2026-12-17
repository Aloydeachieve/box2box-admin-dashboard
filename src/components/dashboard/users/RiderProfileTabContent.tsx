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
 * Rider profile tab content (Figma: rider view profile — Deliveries, Wallet, Rewards, Referrals, Reports).
 * Renders, for the active tab: the stat strip, the table card and the decoupled pagination.
 * The tab row, Search and Filter stay in UserProfileDetailView, above this (Rule 1). Static data for now.
 */

export type RiderSubTab = 'deliveries' | 'wallet' | 'rewards' | 'referrals' | 'reports';

interface RiderProfileTabContentProps {
  activeSubTab: RiderSubTab;
  isLightMode?: boolean;
}

// ---- Figma data per tab ----
const STAT_CARDS: Record<RiderSubTab, { label: string; value: string }[]> = {
  deliveries: [
    { label: 'Total Deliveries', value: '7,935' },
    { label: 'Failed Deliveries', value: '8' },
    { label: 'Completion Rate', value: '78%' },
    { label: 'Amount earned', value: '₦300,000' },
  ],
  wallet: [
    { label: 'Total Earnings', value: '₦230,000' },
    { label: 'Avg Earnings per Delivery', value: '₦2,300' },
    { label: 'Total withdrawals', value: '₦78,000' },
    { label: 'Withdrawal Rate', value: '43%' },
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

const DELIVERIES = [
  { id: '#198096', pickup: 'J3 2910 MyBox locker 90WEX7', dropoff: 'A5 9201 MyBox locker 136YR6', date: 'Jun 12, 2025', earnings: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
  { id: '#109456', pickup: 'K8 7435 MyBox locker 29HYU6', dropoff: 'A5 9201 MyBox locker 136YR6', date: 'Jun 12, 2025', earnings: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
  { id: '#105677', pickup: 'D1 6593 MyBox locker 52MJX4', dropoff: 'A5 9201 MyBox locker 136YR6', date: 'Jun 12, 2025', earnings: '₦300,000,000,000', status: 'In progress', tone: 'warning' as BadgeTone },
  { id: '#124897', pickup: 'E4 3307 MyBox locker 85NBR1', dropoff: 'A5 9201 MyBox locker 136YR6', date: 'Jun 12, 2025', earnings: '₦300,000,000,000', status: 'Cancelled', tone: 'error' as BadgeTone },
  { id: '#108567', pickup: 'C7 2189 MyBox locker 77PLD9', dropoff: 'A5 9201 MyBox locker 136YR6', date: 'Jun 12, 2025', earnings: '₦300,000,000,000', status: 'Delivered', tone: 'success' as BadgeTone },
];

const WALLET = [
  { id: '#198096', type: 'Earnings', date: 'Jun 12, 2025', amount: '+₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
  { id: '#196723', type: 'Withdrawal', date: 'Jun 12, 2025', amount: '-₦300,000,000,000', status: 'Failed', tone: 'error' as BadgeTone },
  { id: '#109456', type: 'Earnings', date: 'Jun 12, 2025', amount: '+₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
  { id: '#124897', type: 'Withdrawal', date: 'Jun 12, 2025', amount: '-₦300,000,000,000', status: 'Pending', tone: 'warning' as BadgeTone },
  { id: '#105677', type: 'Earnings', date: 'Jun 12, 2025', amount: '+₦300,000,000,000', status: 'Successful', tone: 'success' as BadgeTone },
];

export const RiderProfileTabContent: React.FC<RiderProfileTabContentProps> = ({
  activeSubTab,
  isLightMode = false,
}) => {
  const s = useProfileTableStyles(isLightMode);

  const renderTable = () => {
    if (activeSubTab === 'deliveries') {
      return (
        <ProfileTableCard isLightMode={isLightMode} minWidth={860}>
          <ProfileTableHead cols={['Order ID', 'Pick up', 'Drop off', 'Date', 'Earnings', 'Status']} isLightMode={isLightMode} />
          <tbody>
            {DELIVERIES.map((r, idx) => (
              <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, DELIVERIES.length) }}>
                <td style={{ ...s.tdStyle, ...s.edge(0, 6), textDecoration: 'underline' }}>{r.id}</td>
                <td style={{ ...s.tdStyle, ...s.edge(1, 6), textDecoration: 'underline' }}>{r.pickup}</td>
                <td style={{ ...s.tdStyle, ...s.edge(2, 6), textDecoration: 'underline' }}>{r.dropoff}</td>
                <td style={{ ...s.tdStyle, ...s.edge(3, 6) }}>{r.date}</td>
                <td style={{ ...s.tdStyle, ...s.edge(4, 6) }}>{r.earnings}</td>
                <td style={{ ...s.tdStyle, ...s.edge(5, 6) }}>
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
        <ProfileTableCard isLightMode={isLightMode} minWidth={720}>
          <ProfileTableHead cols={['Txn ID', 'Type', 'Date', 'Amount', 'Status']} isLightMode={isLightMode} />
          <tbody>
            {WALLET.map((r, idx) => (
              <tr key={r.id} style={{ borderBottom: s.rowBorder(idx, WALLET.length) }}>
                <td style={{ ...s.tdStyle, ...s.edge(0, 5), textDecoration: 'underline' }}>{r.id}</td>
                <td style={{ ...s.tdStyle, ...s.edge(1, 5) }}>{r.type}</td>
                <td style={{ ...s.tdStyle, ...s.edge(2, 5) }}>{r.date}</td>
                <td style={{ ...s.tdStyle, ...s.edge(3, 5), color: r.amount.startsWith('-') ? '#D32F2F' : '#4CAF50' }}>{r.amount}</td>
                <td style={{ ...s.tdStyle, ...s.edge(4, 5) }}>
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
