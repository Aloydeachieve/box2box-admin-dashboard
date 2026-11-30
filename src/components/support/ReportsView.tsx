'use client';

import React, { useState } from 'react';
import { Search, ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { ReportsChartsSection } from './ReportsChartsSection';
import { AllReportsTab } from './tabs/AllReportsTab';
import { CleanlinessReportsTab } from './tabs/CleanlinessReportsTab';
import { ParcelMishandlingReportsTab } from './tabs/ParcelMishandlingReportsTab';
import { TheftReportsTab } from './tabs/TheftReportsTab';
import { PaymentReportsTab } from './tabs/PaymentReportsTab';
import { ReportsFilterModal, ReportsFilterState } from './modals/ReportsFilterModal';
import { EscalateReportModal } from './modals/EscalateReportModal';
import { ResolveReportModal } from './modals/ResolveReportModal';
import { ReportResolvedToast } from './modals/ReportResolvedToast';

type SupportReportTab = 'All' | 'Cleanliness' | 'Parcel mishandling' | 'Theft' | 'Payment';

export const ReportsView: React.FC = () => {
  const { isLightMode } = useAdmin();

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const yellowColor = '#F5C842';
  const inputBg = isLightMode ? '#FFFFFF' : '#141416'; // Rule 10 opaque background
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent'; // Rule 6 natural background

  // Active Tab state
  const [activeTab, setActiveTab] = useState<SupportReportTab>('All');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<ReportsFilterState>({
    severity: ['All', 'High', 'Medium', 'Low'],
    status: ['All', 'Pending', 'In progress', 'Resolved'],
    duration: 'Today',
  });

  // Time selector dropdown
  const [timeRange, setTimeRange] = useState('This week');
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  // Modals state
  const [escalateModal, setEscalateModal] = useState<{ isOpen: boolean; reportId: string }>({
    isOpen: false,
    reportId: '',
  });
  const [resolveModal, setResolveModal] = useState<{ isOpen: boolean; reportId: string }>({
    isOpen: false,
    reportId: '',
  });
  const [isResolvedToastOpen, setIsResolvedToastOpen] = useState(false);

  // Global 6 Stat Cards matching Figma Image 3
  const globalStats = [
    { label: 'Total Reports', value: '8,980', change: '+12% today' },
    { label: 'High Severity Reports', value: '2,050', change: '+4% today' },
    { label: 'Resolution Rate', value: '89%', change: '+2% today' },
    { label: 'Avg. Resolution time', value: '7hrs', change: '+2% today' },
    { label: 'Pending Reports', value: '7,935', change: '+12% today' },
    { label: 'Resolved reports', value: '72', change: '+2% today' },
  ];

  // Tab definitions with counts
  const tabs: { id: SupportReportTab; label: string; count: string }[] = [
    { id: 'All', label: 'All', count: '5,000,045' },
    { id: 'Cleanliness', label: 'Cleanliness', count: '1,980' },
    { id: 'Parcel mishandling', label: 'Parcel mishandling', count: '400' },
    { id: 'Theft', label: 'Theft', count: '3,890' },
    { id: 'Payment', label: 'Payment', count: '4,900' },
  ];

  const handleEscalateConfirm = () => {
    // Escalate report feedback
  };

  const handleResolveConfirm = (statement: string) => {
    setIsResolvedToastOpen(true);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
        paddingBottom: '80px',
      }}
    >
      {/* 1. Page Header Title & Subtitle + Time Dropdown (Figma Image 3) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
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
            Reports and Support
          </h1>
          <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
            View and manage user reports
          </p>
        </div>

        {/* Time Selector Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setIsTimeDropdownOpen((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: inputBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              padding: '7px 12px',
              color: textColor,
              fontSize: '12.5px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <span>{timeRange}</span>
            <ChevronDown size={14} color={subtextColor} />
          </button>

          {isTimeDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '6px',
                width: '130px',
                backgroundColor: isLightMode ? '#FFFFFF' : '#141416',
                border: `1px solid ${borderColor}`,
                borderRadius: '8px',
                padding: '4px',
                zIndex: 40,
                boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              {['Today', 'This week', 'This month', 'Last 30 days', 'This year'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTimeRange(t);
                    setIsTimeDropdownOpen(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: textColor,
                    cursor: 'pointer',
                    fontWeight: timeRange === t ? 600 : 400,
                    backgroundColor: timeRange === t ? (isLightMode ? '#F3F4F6' : 'rgba(255,255,255,0.06)') : 'transparent',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Top Charts Carousel Row (Rule 7 Edge-to-Edge scrolling) */}
      <ReportsChartsSection isLightMode={isLightMode} />

      {/* 3. Decoupled Global 6 Stat Cards Row (Rule 7 Edge-to-Edge & Rule 6 Natural page background) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '14px',
          width: '100%',
        }}
      >
        {globalStats.map((stat, idx) => (
          <div
            key={idx}
            style={{
              padding: '16px 18px',
              borderRadius: '12px',
              border: `1px solid ${borderColor}`,
              backgroundColor: cardBg,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '12px', color: subtextColor, fontWeight: 500 }}>
              {stat.label}
            </span>
            <span style={{ fontSize: '18px', fontWeight: 800, color: textColor }}>
              {stat.value}
            </span>
            <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 600 }}>
              {stat.change}
            </span>
          </div>
        ))}
      </div>

      {/* 4. Decoupled Tab Navigation & Toolbar (Rule 1: Never wrap table title/tabs/search in the table container!) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '2px',
        }}
      >
        {/* Clean Text Tabs without bottom underline line */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', overflowX: 'auto' }} className="no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '8px 0',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? yellowColor : subtextColor,
                  cursor: 'pointer',
                  position: 'relative',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    fontSize: '12px',
                    color: isActive ? yellowColor : subtextColor,
                    opacity: 0.9,
                  }}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Toolbar: Search input & Filter button (Rule 1 & Rule 10) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Search Bar with opaque background */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: inputBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              padding: '6px 12px',
              width: '210px',
            }}
          >
            <Search size={14} color={subtextColor} />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                outline: 'none',
                color: textColor,
                fontSize: '12.5px',
              }}
            />
          </div>

          {/* Filter Button */}
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: inputBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              padding: '7px 14px',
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

      {/* 5. Active Tab Table Component */}
      {activeTab === 'All' && (
        <AllReportsTab
          searchQuery={searchQuery}
          filters={filters}
          onOpenEscalate={(id) => setEscalateModal({ isOpen: true, reportId: id })}
          onOpenResolve={(id) => setResolveModal({ isOpen: true, reportId: id })}
          isLightMode={isLightMode}
        />
      )}
      {activeTab === 'Cleanliness' && (
        <CleanlinessReportsTab
          searchQuery={searchQuery}
          filters={filters}
          onOpenEscalate={(id) => setEscalateModal({ isOpen: true, reportId: id })}
          onOpenResolve={(id) => setResolveModal({ isOpen: true, reportId: id })}
          isLightMode={isLightMode}
        />
      )}
      {activeTab === 'Parcel mishandling' && (
        <ParcelMishandlingReportsTab
          searchQuery={searchQuery}
          filters={filters}
          onOpenEscalate={(id) => setEscalateModal({ isOpen: true, reportId: id })}
          onOpenResolve={(id) => setResolveModal({ isOpen: true, reportId: id })}
          isLightMode={isLightMode}
        />
      )}
      {activeTab === 'Theft' && (
        <TheftReportsTab
          searchQuery={searchQuery}
          filters={filters}
          onOpenEscalate={(id) => setEscalateModal({ isOpen: true, reportId: id })}
          onOpenResolve={(id) => setResolveModal({ isOpen: true, reportId: id })}
          isLightMode={isLightMode}
        />
      )}
      {activeTab === 'Payment' && (
        <PaymentReportsTab
          searchQuery={searchQuery}
          filters={filters}
          onOpenEscalate={(id) => setEscalateModal({ isOpen: true, reportId: id })}
          onOpenResolve={(id) => setResolveModal({ isOpen: true, reportId: id })}
          isLightMode={isLightMode}
        />
      )}

      {/* 6. Decoupled Pagination (Rule 1 decoupled from table container) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: subtextColor,
          fontSize: '12px',
          marginTop: '4px',
        }}
      >
        <span>1 - 100 of 5,000,045</span>
        <button
          type="button"
          style={{
            background: 'none',
            border: 'none',
            color: subtextColor,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '2px',
          }}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          style={{
            background: 'none',
            border: 'none',
            color: subtextColor,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '2px',
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* ======================================================== */}
      {/* MODALS */}
      {/* ======================================================== */}
      <ReportsFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onApplyFilters={(f) => setFilters(f)}
        isLightMode={isLightMode}
      />

      <EscalateReportModal
        isOpen={escalateModal.isOpen}
        reportId={escalateModal.reportId}
        onClose={() => setEscalateModal({ isOpen: false, reportId: '' })}
        onConfirm={handleEscalateConfirm}
        isLightMode={isLightMode}
      />

      <ResolveReportModal
        isOpen={resolveModal.isOpen}
        reportId={resolveModal.reportId}
        onClose={() => setResolveModal({ isOpen: false, reportId: '' })}
        onConfirm={handleResolveConfirm}
        isLightMode={isLightMode}
      />

      <ReportResolvedToast
        isOpen={isResolvedToastOpen}
        onClose={() => setIsResolvedToastOpen(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
