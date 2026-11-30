'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface ResolveAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResolve: (statement: string) => void;
  isLightMode?: boolean;
}

export const ResolveAlertModal: React.FC<ResolveAlertModalProps> = ({
  isOpen,
  onClose,
  onResolve,
  isLightMode = false,
}) => {
  const [statement, setStatement] = useState('');

  if (!isOpen) return null;

  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const inputBg = isLightMode ? '#F9FAFB' : '#0D0D0E';
  const yellowColor = '#F5C842';

  const isFormValid = statement.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    onResolve(statement.trim());
    setStatement('');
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
        zIndex: 95,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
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
            Resolve alert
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

        {/* Hairline Divider */}
        <div style={{ height: '1px', backgroundColor: borderColor, width: '100%' }} />

        {/* Textarea with Character Counter */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              position: 'relative',
              backgroundColor: inputBg,
              borderRadius: '10px',
              border: `1px solid ${borderColor}`,
              padding: '12px',
            }}
          >
            <textarea
              value={statement}
              onChange={(e) => {
                if (e.target.value.length <= 150) {
                  setStatement(e.target.value);
                }
              }}
              placeholder="Enter concluding statement"
              rows={4}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: textColor,
                fontSize: '13.5px',
                fontFamily: 'inherit',
                resize: 'none',
                boxSizing: 'border-box',
                lineHeight: 1.5,
              }}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                fontSize: '11px',
                color: subtextColor,
                marginTop: '4px',
              }}
            >
              <span>{statement.length}/150</span>
            </div>
          </div>

          {/* Subtext Note */}
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              color: subtextColor,
              lineHeight: 1.4,
            }}
          >
            By resolving this alert you confirm that the issues around this alert have been resolved
          </p>

          {/* Action Buttons Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '12px',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                height: '42px',
                backgroundColor: isLightMode ? '#F3F4F6' : '#1C1C1E',
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              style={{
                flex: 1,
                height: '42px',
                backgroundColor: isFormValid ? yellowColor : '#352F17',
                color: isFormValid ? '#000000' : '#736B42',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: isFormValid ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: isFormValid ? '0 2px 8px rgba(245, 200, 66, 0.25)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Resolve alert</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
