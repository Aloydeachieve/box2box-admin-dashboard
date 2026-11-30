'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface FilterDurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDuration: string;
  onSave: (duration: string) => void;
  isLightMode?: boolean;
}

const DURATION_OPTIONS = [
  'Today',
  'Last 7 days',
  'Last 30 days',
  'Last 60 days',
  'Custom',
];

export const FilterDurationModal: React.FC<FilterDurationModalProps> = ({
  isOpen,
  onClose,
  selectedDuration,
  onSave,
  isLightMode = false,
}) => {
  const [tempDuration, setTempDuration] = useState<string>(selectedDuration || 'Last 7 days');

  if (!isOpen) return null;

  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  const handleSave = () => {
    onSave(tempDuration);
    onClose();
  };

  const handleDiscard = () => {
    setTempDuration(selectedDuration || 'Last 7 days');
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
        zIndex: 100,
        padding: '16px',
      }}
      onClick={handleDiscard}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: modalBg,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          fontFamily: 'var(--font-outfit), sans-serif',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: textColor, margin: 0 }}>
            Filter duration
          </h3>
          <button
            type="button"
            onClick={handleDiscard}
            aria-label="Close"
            style={{
              background: 'none',
              border: `1px solid ${subtextColor}40`,
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: subtextColor,
              cursor: 'pointer',
            }}
          >
            <X size={13} />
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', backgroundColor: borderColor, margin: '-4px 0 0 0' }} />

        {/* Radio List (Rule 8: right-aligned indicators) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = tempDuration === opt;
            return (
              <div
                key={opt}
                onClick={() => setTempDuration(opt)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  padding: '4px 0',
                }}
              >
                <span
                  style={{
                    fontSize: '13.5px',
                    color: isSelected ? textColor : subtextColor,
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  {opt}
                </span>

                {/* Circular Radio Indicator */}
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    border: isSelected ? `2px solid ${yellowColor}` : `1.5px solid ${subtextColor}60`,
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

        {/* Action Buttons: Full-width row with Discard and Save (Rule 2 & 3) */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
          <button
            type="button"
            onClick={handleDiscard}
            style={{
              flex: 1,
              padding: '11px',
              backgroundColor: isLightMode ? '#F3F4F6' : '#222226',
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              color: textColor,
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
              padding: '11px',
              backgroundColor: yellowColor,
              border: 'none',
              borderRadius: '8px',
              color: '#000000',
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
