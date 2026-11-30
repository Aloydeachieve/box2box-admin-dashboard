'use client';

import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

export interface ReportsFilterState {
  severity: string[];
  status: string[];
  duration: string;
}

interface ReportsFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: ReportsFilterState;
  onApplyFilters: (filters: ReportsFilterState) => void;
  isLightMode?: boolean;
}

export const ReportsFilterModal: React.FC<ReportsFilterModalProps> = ({
  isOpen,
  onClose,
  filters,
  onApplyFilters,
  isLightMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'Severity' | 'Status' | 'Duration'>('Severity');
  const [localSeverity, setLocalSeverity] = useState<string[]>(filters.severity);
  const [localStatus, setLocalStatus] = useState<string[]>(filters.status);
  const [localDuration, setLocalDuration] = useState<string>(filters.duration);

  useEffect(() => {
    if (isOpen) {
      setLocalSeverity(filters.severity);
      setLocalStatus(filters.status);
      setLocalDuration(filters.duration);
    }
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const yellowColor = '#F5C842';

  const severityOptions = ['All', 'High', 'Medium', 'Low'];
  const statusOptions = ['All', 'Pending', 'In progress', 'Resolved'];
  const durationOptions = ['Today', 'Last 7 days', 'Last 30 days', 'Last 60 days', 'Custom'];

  const handleSeverityToggle = (opt: string) => {
    if (opt === 'All') {
      if (localSeverity.includes('All')) {
        setLocalSeverity([]);
      } else {
        setLocalSeverity(['All', 'High', 'Medium', 'Low']);
      }
      return;
    }

    let updated = localSeverity.filter((s) => s !== 'All');
    if (updated.includes(opt)) {
      updated = updated.filter((s) => s !== opt);
    } else {
      updated.push(opt);
    }

    if (updated.length === severityOptions.length - 1) {
      updated = ['All', ...updated];
    }
    setLocalSeverity(updated);
  };

  const handleStatusToggle = (opt: string) => {
    if (opt === 'All') {
      if (localStatus.includes('All')) {
        setLocalStatus([]);
      } else {
        setLocalStatus(['All', 'Pending', 'In progress', 'Resolved']);
      }
      return;
    }

    let updated = localStatus.filter((s) => s !== 'All');
    if (updated.includes(opt)) {
      updated = updated.filter((s) => s !== opt);
    } else {
      updated.push(opt);
    }

    if (updated.length === statusOptions.length - 1) {
      updated = ['All', ...updated];
    }
    setLocalStatus(updated);
  };

  const handleSave = () => {
    onApplyFilters({
      severity: localSeverity,
      status: localStatus,
      duration: localDuration,
    });
    onClose();
  };

  const handleDiscard = () => {
    setLocalSeverity(['All', 'High', 'Medium', 'Low']);
    setLocalStatus(['All', 'Pending', 'In progress', 'Resolved']);
    setLocalDuration('Today');
    onApplyFilters({
      severity: ['All', 'High', 'Medium', 'Low'],
      status: ['All', 'Pending', 'In progress', 'Resolved'],
      duration: 'Today',
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '420px',
          maxWidth: '100%',
          height: '440px', // Rule 8 Fixed Container Height
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: modalBg,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Header: Title and Close button (NO hairline divider below, tabs follow directly) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
          }}
        >
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
            Filter Table
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: isLightMode ? '#F3F4F6' : 'rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: subtextColor,
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Clean Underline Tabs: Severity, Status, Duration (Rule 3 Type 4) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            padding: '0 20px',
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          {(['Severity', 'Status', 'Duration'] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '12px 0',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? yellowColor : subtextColor,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'color 0.15s ease',
                }}
              >
                {tab}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-1px',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: yellowColor,
                      borderRadius: '2px',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Body: Scrollable area with Right-Aligned Controls (Rule 8) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {activeTab === 'Severity' &&
            severityOptions.map((opt) => {
              const isChecked = localSeverity.includes(opt);
              return (
                <div
                  key={opt}
                  onClick={() => handleSeverityToggle(opt)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // Rule 8: Right-Aligned Indicators
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = isLightMode
                      ? '#F9FAFB'
                      : 'rgba(255, 255, 255, 0.03)')
                  }
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: 500 }}>{opt}</span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isChecked ? 'none' : `1.5px solid ${borderColor}`,
                      backgroundColor: isChecked ? yellowColor : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isChecked && <Check size={12} color="#000000" strokeWidth={3} />}
                  </div>
                </div>
              );
            })}

          {activeTab === 'Status' &&
            statusOptions.map((opt) => {
              const isChecked = localStatus.includes(opt);
              return (
                <div
                  key={opt}
                  onClick={() => handleStatusToggle(opt)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // Rule 8: Right-Aligned Indicators
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = isLightMode
                      ? '#F9FAFB'
                      : 'rgba(255, 255, 255, 0.03)')
                  }
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: 500 }}>{opt}</span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isChecked ? 'none' : `1.5px solid ${borderColor}`,
                      backgroundColor: isChecked ? yellowColor : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isChecked && <Check size={12} color="#000000" strokeWidth={3} />}
                  </div>
                </div>
              );
            })}

          {activeTab === 'Duration' &&
            durationOptions.map((opt) => {
              const isSelected = localDuration === opt;
              return (
                <div
                  key={opt}
                  onClick={() => setLocalDuration(opt)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // Rule 8: Right-Aligned Indicators
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = isLightMode
                      ? '#F9FAFB'
                      : 'rgba(255, 255, 255, 0.03)')
                  }
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: 500 }}>{opt}</span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1.5px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: yellowColor,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Modal Actions Footer: Discard & Save with Box2BoxPulsingBadge (Rule 2) */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <button
            type="button"
            onClick={handleDiscard}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '8px',
              border: `1px solid ${borderColor}`,
              backgroundColor: isLightMode ? '#F3F4F6' : '#1C1C1E',
              color: textColor,
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: yellowColor,
              color: '#000000',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>Save</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>
      </div>
    </div>
  );
};
