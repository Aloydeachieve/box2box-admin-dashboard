'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Volume2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  MoreVertical,
  TrendingUp,
} from 'lucide-react';
import { FraudFilterModal, FraudFilters } from './modals/FraudFilterModal';
import { ResolveAlertModal } from './modals/ResolveAlertModal';
import { AlertResolvedToast } from './modals/AlertResolvedToast';

interface FraudLogViewProps {
  isLightMode?: boolean;
}

interface ActiveAlertRecord {
  id: string;
  time: string;
  entity: string;
  issue: string;
  ruleTriggered: string;
  location: string;
  severity: 'Critical' | 'Medium';
  autoEvent: string;
}

interface ResolvedAlertRecord {
  id: string;
  resolvedBy: string;
  resolvedTime: string;
  entity: string;
  issue: string;
  ruleTriggered: string;
  location: string;
  autoEvent: string;
}

const INITIAL_ACTIVE_ALERTS: ActiveAlertRecord[] = [
  {
    id: 'AL-1001',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'MyBox-123456',
    issue: 'High Theft Reports',
    ruleTriggered: 'Theft reports ≥ 3 in 24 hrs',
    location: 'Lekki, Lagos',
    severity: 'Critical',
    autoEvent: 'Flagged',
  },
  {
    id: 'AL-1002',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'MyBox-123456',
    issue: 'Low Ratings',
    ruleTriggered: 'Avg rating < 3 in 7 days',
    location: 'Wuse II, Abuja',
    severity: 'Medium',
    autoEvent: 'Suspended',
  },
  {
    id: 'AL-1003',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'Aku Cynthia',
    issue: 'Suspicious Withdrawals',
    ruleTriggered: '≥ 3 withdrawals in 5 mins',
    location: 'Ikeja, Lagos',
    severity: 'Critical',
    autoEvent: 'Wallet Frozen',
  },
  {
    id: 'AL-1004',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'MyBox-123456',
    issue: 'Low Battery Health',
    ruleTriggered: 'Battery health < 10% (real-time)',
    location: 'Gwarinpa, Abuja',
    severity: 'Critical',
    autoEvent: 'Made unavailable',
  },
  {
    id: 'AL-1005',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'Lekki Zone',
    issue: 'Low Availability Cluster',
    ruleTriggered: 'Availability < 30% in Lekki',
    location: 'Lekki, Lagos',
    severity: 'Critical',
    autoEvent: 'Flagged',
  },
  {
    id: 'AL-1006',
    time: 'Jun 12, 2025 | 10:32 AM',
    entity: 'MyBox-123456',
    issue: 'Forced Access Detected',
    ruleTriggered: 'Forced access event detected',
    location: 'Ikeja, Lagos',
    severity: 'Critical',
    autoEvent: 'Suspended',
  },
];

const INITIAL_RESOLVED_ALERTS: ResolvedAlertRecord[] = [
  {
    id: 'AL-2001',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'MyBox-123456',
    issue: 'High Theft Reports',
    ruleTriggered: 'Theft reports ≥ 3 in 24 hrs',
    location: 'Lekki, Lagos',
    autoEvent: 'Flagged',
  },
  {
    id: 'AL-2002',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'MyBox-123456',
    issue: 'Low Ratings',
    ruleTriggered: 'Avg rating < 3 in 7 days',
    location: 'Wuse II, Abuja',
    autoEvent: 'Suspended',
  },
  {
    id: 'AL-2003',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'Aku Cynthia',
    issue: 'Suspicious Withdrawals',
    ruleTriggered: '≥ 3 withdrawals in 5 mins',
    location: 'Ikeja, Lagos',
    autoEvent: 'Wallet Frozen',
  },
  {
    id: 'AL-2004',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'MyBox-123456',
    issue: 'Low Battery Health',
    ruleTriggered: 'Battery health < 10% (real-time)',
    location: 'Gwarinpa, Abuja',
    autoEvent: 'Made unavailable',
  },
  {
    id: 'AL-2005',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'Lekki Zone',
    issue: 'Low Availability Cluster',
    ruleTriggered: 'Availability < 30% in Lekki',
    location: 'Lekki, Lagos',
    autoEvent: 'Flagged',
  },
  {
    id: 'AL-2006',
    resolvedBy: 'Chioma Elijah',
    resolvedTime: 'Jun 12, 2025 | 11:15 AM',
    entity: 'MyBox-123456',
    issue: 'Forced Access Detected',
    ruleTriggered: 'Forced access event detected',
    location: 'Ikeja, Lagos',
    autoEvent: 'Suspended',
  },
];

export const FraudLogView: React.FC<FraudLogViewProps> = ({ isLightMode = false }) => {
  const router = useRouter();

  const [tableTab, setTableTab] = useState<'active' | 'resolved'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [openActionDropdown, setOpenActionDropdown] = useState<string | null>(null);

  // Time Period Dropdown state
  const [selectedPeriod, setSelectedPeriod] = useState('This week');
  const [isPeriodMenuOpen, setIsPeriodMenuOpen] = useState(false);

  // Modals & toast states
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<FraudFilters>({
    triggerTypes: ['All'],
    duration: 'All',
  });
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [targetResolveId, setTargetResolveId] = useState<string | null>(null);
  const [isToastVisible, setIsToastVisible] = useState(false);

  // Data states
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlertRecord[]>(INITIAL_ACTIVE_ALERTS);
  const [resolvedAlerts, setResolvedAlerts] = useState<ResolvedAlertRecord[]>(INITIAL_RESOLVED_ALERTS);

  // Zero extra contrast: inherit dark page background (Rule 6)
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#18181B';

  const handleResolveAlert = (statement: string) => {
    if (!targetResolveId) return;
    const alertToResolve = activeAlerts.find((a) => a.id === targetResolveId);
    if (alertToResolve) {
      setActiveAlerts((prev) => prev.filter((a) => a.id !== targetResolveId));
      setResolvedAlerts((prev) => [
        {
          id: alertToResolve.id,
          resolvedBy: 'Chioma Elijah',
          resolvedTime: 'Just now',
          entity: alertToResolve.entity,
          issue: alertToResolve.issue,
          ruleTriggered: alertToResolve.ruleTriggered,
          location: alertToResolve.location,
          autoEvent: alertToResolve.autoEvent,
        },
        ...prev,
      ]);
    }
    setTargetResolveId(null);
    setIsToastVisible(true);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        maxWidth: '1440px',
        margin: '0 auto',
        paddingBottom: '40px',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
      onClick={() => {
        setOpenActionDropdown(null);
        setIsPeriodMenuOpen(false);
      }}
    >
      {/* 1. Header Info Bar matching Figma Image 2 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h2
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: textColor,
              margin: '0 0 4px 0',
              letterSpacing: '-0.01em',
            }}
          >
            System fraud alert configuration
          </h2>
          <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
            Detect system abuse using behavioral data
          </p>
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
          {/* Sound / Speaker Button */}
          <button
            type="button"
            title="Notification sound"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: subtextColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Volume2 size={16} />
          </button>

          {/* Last updated: Live */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '8px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              fontSize: '12.5px',
              color: subtextColor,
            }}
          >
            <span>Last updated: Live</span>
            <div
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: yellowColor,
                boxShadow: `0 0 6px ${yellowColor}`,
              }}
            />
          </div>

          {/* This week ▾ Dropdown Trigger */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPeriodMenuOpen(!isPeriodMenuOpen);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '8px',
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                fontSize: '12.5px',
                color: textColor,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <span>{selectedPeriod}</span>
              <ChevronDown size={14} color={subtextColor} />
            </button>

            {/* Opaque Dropdown Menu (Today, This week, This month, This year) */}
            {isPeriodMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  width: '130px',
                  backgroundColor: dropdownBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '8px',
                  padding: '4px',
                  zIndex: 70,
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)',
                }}
              >
                {['Today', 'This week', 'This month', 'This year'].map((period) => (
                  <div
                    key={period}
                    onClick={() => {
                      setSelectedPeriod(period);
                      setIsPeriodMenuOpen(false);
                    }}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      color: selectedPeriod === period ? yellowColor : textColor,
                      fontWeight: selectedPeriod === period ? 600 : 500,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = isLightMode
                        ? '#F3F4F6'
                        : 'rgba(255, 255, 255, 0.08)')
                    }
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {period}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. 5 Fraud Statistics Cards (Natural Background Rule 6) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '14px',
        }}
      >
        {[
          { label: 'Total Active Alerts', value: '5', change: '+12% today' },
          { label: 'Flagged Boxes', value: '7,935', change: '+12% today' },
          { label: 'Flagged Users', value: '30,908', change: '+2% today' },
          { label: 'High-risk Locations', value: '2,050', change: '+4% today' },
          { label: 'Critical Alerts', value: '2', change: '+2% today' },
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '12px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '12px', color: subtextColor, fontWeight: 500 }}>
              {stat.label}
            </span>
            <span
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: textColor,
                letterSpacing: '-0.02em',
              }}
            >
              {stat.value}
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11.5px',
                color: '#22C55E',
                fontWeight: 600,
              }}
            >
              <TrendingUp size={12} />
              <span>{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Charts Row: Alert Trend (Pointed line chart) & Alert Distribution matching Figma Image 2 */}
      <div
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'stretch',
        }}
      >
        {/* Card 1: Alert Trend with Pointed/Bent Edges and Legend UNDER the Title */}
        <div
          style={{
            flex: 1,
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Header Title & Legend Placed Directly UNDER Title matching Figma Image 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: textColor }}>
              Alert Trend
            </h4>

            {/* Legend UNDER Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              {[
                { label: 'High Theft Report', color: '#F5C842' },
                { label: 'Low Ratings', color: '#F97316' },
                { label: 'Suspicious Withdrawals', color: '#06B6D4' },
                { label: 'Low Battery Health', color: '#A855F7' },
                { label: 'Forced Access', color: '#EF4444' },
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: item.color,
                    }}
                  />
                  <span style={{ fontSize: '11.5px', color: subtextColor }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SVG Line Chart with SHARP BENT / POINTED EDGES matching Figma Image 2 */}
          <div style={{ width: '100%', height: '170px', position: 'relative', marginTop: '6px' }}>
            <svg
              viewBox="0 0 680 160"
              style={{ width: '100%', height: '100%', overflow: 'visible' }}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="fraudPurpleArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="fraudYellowArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5C842" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#F5C842" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="fraudRedArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Dotted Gridlines & Y-Axis Scale */}
              {[
                { label: '2000', y: 15 },
                { label: '1500', y: 50 },
                { label: '1000', y: 85 },
                { label: '500', y: 120 },
                { label: '0', y: 155 },
              ].map((grid, idx) => (
                <g key={idx}>
                  <text
                    x="0"
                    y={grid.y + 4}
                    fill={subtextColor}
                    fontSize="10"
                    fontFamily="inherit"
                  >
                    {grid.label}
                  </text>
                  <line
                    x1="35"
                    y1={grid.y}
                    x2="680"
                    y2={grid.y}
                    stroke={borderColor}
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                </g>
              ))}

              {/* Pointed Shading Area (straight lines with downward gradient matching Figma Image 4) */}
              <polygon
                points="35,125 105,105 175,100 245,85 315,75 385,95 455,65 525,35 595,25 680,90 680,155 35,155"
                fill="url(#fraudPurpleArea)"
              />
              <polygon
                points="35,135 105,118 175,110 245,92 315,90 385,108 455,80 525,55 595,48 680,115 680,155 35,155"
                fill="url(#fraudYellowArea)"
              />
              <polygon
                points="35,150 105,140 175,135 245,125 315,120 385,145 455,105 525,120 595,135 680,148 680,155 35,155"
                fill="url(#fraudRedArea)"
              />

              {/* 5 Distinct, Independent Series Lines with Sharp Pointed/Bent Peaks matching Figma Image 4 */}
              {/* 1. Low Battery Health (Purple) - Peaks highest near 1900 */}
              <polyline
                points="35,125 105,105 175,100 245,85 315,75 385,95 455,65 525,35 595,25 680,90"
                fill="none"
                stroke="#A855F7"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* 2. High Theft Report (Yellow) */}
              <polyline
                points="35,135 105,118 175,110 245,92 315,90 385,108 455,80 525,55 595,48 680,115"
                fill="none"
                stroke="#F5C842"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* 3. Suspicious Withdrawals (Teal) */}
              <polyline
                points="35,145 105,132 175,126 245,112 315,110 385,128 455,102 525,82 595,75 680,138"
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* 4. Low Ratings (Orange) */}
              <polyline
                points="35,142 105,128 175,120 245,102 315,100 385,118 455,92 525,70 595,62 680,128"
                fill="none"
                stroke="#F97316"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* 5. Forced Access (Red) - Dips to 145 then surges up to 105 */}
              <polyline
                points="35,150 105,140 175,135 245,125 315,120 385,145 455,105 525,120 595,135 680,148"
                fill="none"
                stroke="#EF4444"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Card 2: Alert Distribution with proportional staggered bars matching Figma Image 4 */}
        <div
          style={{
            width: '330px',
            flexShrink: 0,
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div>
            <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 700, color: textColor }}>
              Alert Distribution
            </h4>
            <p style={{ margin: 0, fontSize: '12px', color: subtextColor }}>
              Track threat level
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
            {[
              { label: 'High Theft Report', count: '180', percent: '18%', color: '#F5C842', barWidth: '55%' },
              { label: 'Low Ratings', count: '580', percent: '30%', color: '#F97316', barWidth: '72%' },
              { label: 'Suspicious Withdrawals', count: '30', percent: '2%', color: '#06B6D4', barWidth: '30%' },
              { label: 'Low Battery Health', count: '125', percent: '22%', color: '#A855F7', barWidth: '65%' },
              { label: 'Forced Access', count: '450', percent: '42%', color: '#EF4444', barWidth: '88%' },
            ].map((dist, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11.5px', color: textColor, fontWeight: 500 }}>
                    {dist.label}
                  </span>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '11px', color: subtextColor }}>
                    <span>{dist.count}</span>
                    <span>{dist.percent}</span>
                  </div>
                </div>
                {/* Horizontal Progress Bar Track */}
                <div
                  style={{
                    height: '5px',
                    width: '100%',
                    backgroundColor: isLightMode ? '#F3F4F6' : 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: dist.barWidth,
                      backgroundColor: dist.color,
                      borderRadius: '3px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Table Section: Decoupled Tabs & Toolbar (Rule 1) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginTop: '6px',
        }}
      >
        {/* Table Tabs on Page Background */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button
            type="button"
            onClick={() => setTableTab('active')}
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 2px',
              fontSize: '13.5px',
              fontWeight: tableTab === 'active' ? 700 : 500,
              color: tableTab === 'active' ? yellowColor : subtextColor,
              cursor: 'pointer',
              position: 'relative',
              transition: 'color 0.15s ease',
            }}
          >
            <span>Active alerts ({activeAlerts.length})</span>
            {tableTab === 'active' && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: yellowColor,
                  borderRadius: '2px',
                }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTableTab('resolved')}
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 2px',
              fontSize: '13.5px',
              fontWeight: tableTab === 'resolved' ? 700 : 500,
              color: tableTab === 'resolved' ? yellowColor : subtextColor,
              cursor: 'pointer',
              position: 'relative',
              transition: 'color 0.15s ease',
            }}
          >
            <span>Resolved alerts (34)</span>
            {tableTab === 'resolved' && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: yellowColor,
                  borderRadius: '2px',
                }}
              />
            )}
          </button>
        </div>

        {/* Toolbar: Search & Filter on Page Background */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              padding: '6px 12px',
              width: '220px',
            }}
          >
            <Search size={14} color={subtextColor} />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: textColor,
                fontSize: '12.5px',
                width: '100%',
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '8px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontSize: '12.5px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <span>Filter</span>
            <ChevronDown size={14} color={subtextColor} />
          </button>
        </div>
      </div>

      {/* 5. Data Table Card Container (Rule 6: Natural transparent background, overflow visible for clean dropdowns) */}
      <div
        style={{
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          borderRadius: '12px',
          overflow: 'visible',
          position: 'relative',
        }}
      >
        {tableTab === 'active' ? (
          /* ACTIVE ALERTS TABLE (Image 2 & 4: 6 rows) */
          <div style={{ width: '100%', overflow: 'visible' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                  <th style={{ width: '17%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Time</th>
                  <th style={{ width: '14%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Entity</th>
                  <th style={{ width: '16%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Issue</th>
                  <th style={{ width: '18%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Rule Triggered</th>
                  <th style={{ width: '13%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Location</th>
                  <th style={{ width: '10%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Severity</th>
                  <th style={{ width: '12%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Auto-Event</th>
                  <th style={{ width: '6%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeAlerts
                  .filter((item) =>
                    searchQuery
                      ? item.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.issue.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.location.toLowerCase().includes(searchQuery.toLowerCase())
                      : true
                  )
                  .map((row, index, arr) => {
                    const isDropdownOpen = openActionDropdown === row.id;
                    const isBottomRow = index >= arr.length - 2;

                    return (
                      <tr
                        key={row.id}
                        style={{
                          borderBottom:
                            index === arr.length - 1 ? 'none' : `1px solid ${borderColor}`,
                          fontSize: '12.5px',
                          color: textColor,
                        }}
                      >
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.time}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <Link
                            href={`/fraud-alert/${row.id}?status=active`}
                            style={{
                              color: textColor,
                              textDecoration: 'underline',
                              fontWeight: 600,
                            }}
                          >
                            {row.entity}
                          </Link>
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.issue}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap', color: subtextColor }}>
                          {row.ruleTriggered}
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.location}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: 700,
                              backgroundColor:
                                row.severity === 'Critical'
                                  ? 'rgba(239, 68, 68, 0.15)'
                                  : 'rgba(245, 158, 11, 0.15)',
                              color: row.severity === 'Critical' ? '#EF4444' : '#F59E0B',
                            }}
                          >
                            {row.severity}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.autoEvent}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap', textAlign: 'center', position: 'relative' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionDropdown(isDropdownOpen ? null : row.id);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: subtextColor,
                              cursor: 'pointer',
                              padding: '4px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <MoreVertical size={16} />
                          </button>

                          {/* Action Dropdown Menu (Vertically stacked, clean white text, Rule 9 upward placement near bottom) */}
                          {isDropdownOpen && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                position: 'absolute',
                                right: '12px',
                                top: isBottomRow ? 'auto' : '28px',
                                bottom: isBottomRow ? '28px' : 'auto',
                                width: '130px',
                                backgroundColor: dropdownBg,
                                border: `1px solid ${borderColor}`,
                                borderRadius: '8px',
                                padding: '4px',
                                zIndex: 80,
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionDropdown(null);
                                  router.push(`/fraud-alert/${row.id}?status=active`);
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  background: 'none',
                                  border: 'none',
                                  padding: '8px 12px',
                                  fontSize: '12.5px',
                                  color: textColor,
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  borderRadius: '4px',
                                }}
                                onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor = isLightMode
                                    ? '#F3F4F6'
                                    : 'rgba(255, 255, 255, 0.08)')
                                }
                                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionDropdown(null);
                                  setTargetResolveId(row.id);
                                  setIsResolveModalOpen(true);
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  background: 'none',
                                  border: 'none',
                                  padding: '8px 12px',
                                  fontSize: '12.5px',
                                  color: textColor,
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  borderRadius: '4px',
                                }}
                                onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor = isLightMode
                                    ? '#F3F4F6'
                                    : 'rgba(255, 255, 255, 0.08)')
                                }
                                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                              >
                                Mark resolved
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
          /* RESOLVED ALERTS TABLE (Image 2: Severity column omitted, first col is Resolved By) */
          <div style={{ width: '100%', overflow: 'visible' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                  <th style={{ width: '18%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Resolved By</th>
                  <th style={{ width: '16%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Entity</th>
                  <th style={{ width: '18%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Issue</th>
                  <th style={{ width: '20%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Rule Triggered</th>
                  <th style={{ width: '14%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Location</th>
                  <th style={{ width: '12%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Auto-Event</th>
                  <th style={{ width: '6%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {resolvedAlerts
                  .filter((item) =>
                    searchQuery
                      ? item.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.issue.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.location.toLowerCase().includes(searchQuery.toLowerCase())
                      : true
                  )
                  .map((row, index, arr) => {
                    const isDropdownOpen = openActionDropdown === row.id;
                    const isBottomRow = index >= arr.length - 2;

                    return (
                      <tr
                        key={row.id}
                        style={{
                          borderBottom:
                            index === arr.length - 1 ? 'none' : `1px solid ${borderColor}`,
                          fontSize: '12.5px',
                          color: textColor,
                        }}
                      >
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 600, color: textColor }}>{row.resolvedBy}</div>
                          <div style={{ fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
                            {row.resolvedTime}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                          <Link
                            href={`/fraud-alert/${row.id}?status=resolved`}
                            style={{
                              color: textColor,
                              textDecoration: 'underline',
                              fontWeight: 600,
                            }}
                          >
                            {row.entity}
                          </Link>
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.issue}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap', color: subtextColor }}>
                          {row.ruleTriggered}
                        </td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.location}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.autoEvent}</td>
                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap', textAlign: 'center', position: 'relative' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionDropdown(isDropdownOpen ? null : row.id);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: subtextColor,
                              cursor: 'pointer',
                              padding: '4px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <MoreVertical size={16} />
                          </button>

                          {/* Action Dropdown Menu for Resolved: Mark resolved is inactive/incognito */}
                          {isDropdownOpen && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                position: 'absolute',
                                right: '12px',
                                top: isBottomRow ? 'auto' : '28px',
                                bottom: isBottomRow ? '28px' : 'auto',
                                width: '130px',
                                backgroundColor: dropdownBg,
                                border: `1px solid ${borderColor}`,
                                borderRadius: '8px',
                                padding: '4px',
                                zIndex: 80,
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionDropdown(null);
                                  router.push(`/fraud-alert/${row.id}?status=resolved`);
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  background: 'none',
                                  border: 'none',
                                  padding: '8px 12px',
                                  fontSize: '12.5px',
                                  color: textColor,
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  borderRadius: '4px',
                                }}
                                onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor = isLightMode
                                    ? '#F3F4F6'
                                    : 'rgba(255, 255, 255, 0.08)')
                                }
                                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                disabled
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  background: 'none',
                                  border: 'none',
                                  padding: '8px 12px',
                                  fontSize: '12.5px',
                                  color: '#71717A',
                                  cursor: 'not-allowed',
                                  borderRadius: '4px',
                                }}
                              >
                                Mark resolved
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

      {/* 6. Decoupled Pagination (Rule 1: Standing on its own under the table card matching Figma Image 4) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '12px',
          color: subtextColor,
          marginTop: '2px',
        }}
      >
        <span>1 - 100 of 5,000,045</span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            title="Previous"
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
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            title="Next"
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
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Filter Modal */}
      <FraudFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        isLightMode={isLightMode}
        initialFilters={filters}
        onApplyFilters={(f) => setFilters(f)}
      />

      {/* Resolve Alert Modal */}
      <ResolveAlertModal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        onResolve={handleResolveAlert}
        isLightMode={isLightMode}
      />

      {/* Alert Resolved Toast */}
      <AlertResolvedToast
        isVisible={isToastVisible}
        onClose={() => setIsToastVisible(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
