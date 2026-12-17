'use client';

import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

const APP_OPTIONS = ['Owner App', 'Customer App', 'Rider App'];

interface SelectAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedApps: string[];
  onSave: (apps: string[]) => void;
  isLightMode?: boolean;
}

export const SelectAppModal: React.FC<SelectAppModalProps> = ({
  isOpen,
  onClose,
  selectedApps,
  onSave,
  isLightMode = false,
}) => {
  const [tempSelected, setTempSelected] = useState<string[]>(selectedApps);

  useEffect(() => {
    if (isOpen) {
      setTempSelected(selectedApps);
    }
  }, [isOpen, selectedApps]);

  if (!isOpen) return null;

  const isAllSelected =
    APP_OPTIONS.length > 0 && APP_OPTIONS.every((app) => tempSelected.includes(app));

  const handleToggleAll = () => {
    if (isAllSelected) {
      setTempSelected([]);
    } else {
      setTempSelected([...APP_OPTIONS]);
    }
  };

  const handleToggleApp = (app: string) => {
    if (tempSelected.includes(app)) {
      setTempSelected(tempSelected.filter((a) => a !== app));
    } else {
      setTempSelected([...tempSelected, app]);
    }
  };

  const handleSave = () => {
    onSave(tempSelected);
    onClose();
  };

  const bg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: bg,
          border: `1px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Type 1 Modal */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: 0 }}>
            Select app
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: subtextColor,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 1px divider */}
        <div style={{ height: '1px', backgroundColor: borderColor }} />

        {/* Checkbox Options - Rule 8: Right-Aligned Indicators */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* 'All' option */}
          <div
            onClick={handleToggleAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: isAllSelected ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
            }}
          >
            <span style={{ fontSize: '14px', fontWeight: 600, color: textColor }}>All</span>
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '4px',
                border: isAllSelected ? 'none' : `1.5px solid ${borderColor}`,
                backgroundColor: isAllSelected ? '#F5C842' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isAllSelected && <Check size={12} color="#000000" strokeWidth={3} />}
            </div>
          </div>

          {/* Individual App Options */}
          {APP_OPTIONS.map((app) => {
            const isChecked = tempSelected.includes(app);
            return (
              <div
                key={app}
                onClick={() => handleToggleApp(app)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: isChecked ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
                }}
              >
                <span style={{ fontSize: '14px', color: textColor }}>{app}</span>
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '4px',
                    border: isChecked ? 'none' : `1.5px solid ${borderColor}`,
                    backgroundColor: isChecked ? '#F5C842' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isChecked && <Check size={12} color="#000000" strokeWidth={3} />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons - Full-width bottom row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              height: '44px',
              borderRadius: '10px',
              backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontSize: '14px',
              fontWeight: 500,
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
              height: '44px',
              borderRadius: '10px',
              backgroundColor: '#F5C842',
              border: 'none',
              color: '#000000',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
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
