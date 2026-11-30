'use client';

import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

export interface FraudFilters {
  triggerTypes: string[];
  duration: string;
}

interface FraudFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode?: boolean;
  onApplyFilters: (filters: FraudFilters) => void;
  initialFilters?: FraudFilters;
}

const TRIGGER_TYPE_OPTIONS = [
  'All',
  'Reports',
  'Transactions',
  'Box access',
  'Battery',
  'Rating',
  'Location',
];

const DURATION_OPTIONS = [
  'All',
  'Last 7 days',
  'Last 30 days',
  'Last 60 days',
  'Custom',
];

export const FraudFilterModal: React.FC<FraudFilterModalProps> = ({
  isOpen,
  onClose,
  isLightMode = false,
  onApplyFilters,
  initialFilters = {
    triggerTypes: ['All'],
    duration: 'All',
  },
}) => {
  const [activeTab, setActiveTab] = useState<'trigger' | 'duration'>('trigger');
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>(initialFilters.triggerTypes);
  const [selectedDuration, setSelectedDuration] = useState<string>(initialFilters.duration);

  if (!isOpen) return null;

  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  const handleToggleTrigger = (option: string) => {
    if (option === 'All') {
      if (selectedTriggers.includes('All')) {
        setSelectedTriggers([]);
      } else {
        setSelectedTriggers([...TRIGGER_TYPE_OPTIONS]);
      }
      return;
    }

    let updated: string[];
    if (selectedTriggers.includes(option)) {
      updated = selectedTriggers.filter((item) => item !== option && item !== 'All');
    } else {
      updated = [...selectedTriggers.filter((item) => item !== 'All'), option];
      // If all individual items selected, include 'All'
      const nonAllOptions = TRIGGER_TYPE_OPTIONS.filter((o) => o !== 'All');
      if (nonAllOptions.every((opt) => updated.includes(opt))) {
        updated = [...TRIGGER_TYPE_OPTIONS];
      }
    }
    setSelectedTriggers(updated);
  };

  const handleSave = () => {
    onApplyFilters({
      triggerTypes: selectedTriggers,
      duration: selectedDuration,
    });
    onClose();
  };

  const handleDiscard = () => {
    setSelectedTriggers(initialFilters.triggerTypes);
    setSelectedDuration(initialFilters.duration);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 90,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          height: '440px',
          boxSizing: 'border-box',
          backgroundColor: modalBg,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          fontFamily: 'var(--font-outfit), sans-serif',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: textColor, margin: 0 }}>
            Filter
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'none',
              border: `1px solid ${subtextColor}`,
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: subtextColor,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* 2 Underline Tabs (Rule 3 Type 4: Never wrapped in a pill background) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            borderBottom: `1px solid ${borderColor}`,
            paddingBottom: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('trigger')}
            style={{
              background: 'none',
              border: 'none',
              padding: '4px 2px',
              color: activeTab === 'trigger' ? yellowColor : subtextColor,
              fontWeight: activeTab === 'trigger' ? 700 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              position: 'relative',
              transition: 'color 0.15s ease',
            }}
          >
            <span>Trigger type</span>
            {activeTab === 'trigger' && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-9px',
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
            onClick={() => setActiveTab('duration')}
            style={{
              background: 'none',
              border: 'none',
              padding: '4px 2px',
              color: activeTab === 'duration' ? yellowColor : subtextColor,
              fontWeight: activeTab === 'duration' ? 700 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              position: 'relative',
              transition: 'color 0.15s ease',
            }}
          >
            <span>Duration</span>
            {activeTab === 'duration' && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-9px',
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

        {/* Options List with Right-Aligned Controls (Rule 8) */}
        <div
          className="custom-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '4px',
          }}
        >
          {activeTab === 'trigger' &&
            TRIGGER_TYPE_OPTIONS.map((opt) => {
              const isChecked = selectedTriggers.includes(opt);
              return (
                <div
                  key={opt}
                  onClick={() => handleToggleTrigger(opt)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <span style={{ fontSize: '13.5px', color: textColor, fontWeight: 500 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isChecked ? `1px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      backgroundColor: isChecked ? yellowColor : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isChecked && <Check size={13} color="#000000" strokeWidth={3} />}
                  </div>
                </div>
              );
            })}

          {activeTab === 'duration' &&
            DURATION_OPTIONS.map((opt) => {
              const isSelected = selectedDuration === opt;
              return (
                <div
                  key={opt}
                  onClick={() => setSelectedDuration(opt)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <span style={{ fontSize: '13.5px', color: textColor, fontWeight: 500 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '9px',
                          height: '9px',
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

        {/* Action Buttons Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: 'auto',
            paddingTop: '8px',
            borderTop: `1px solid ${borderColor}`,
          }}
        >
          <button
            type="button"
            onClick={handleDiscard}
            style={{
              flex: 1,
              height: '40px',
              backgroundColor: isLightMode ? '#F3F4F6' : '#1C1C1E',
              color: textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              flex: 1,
              height: '40px',
              backgroundColor: yellowColor,
              color: '#000000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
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
