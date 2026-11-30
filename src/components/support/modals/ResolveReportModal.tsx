'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface ResolveReportModalProps {
  isOpen: boolean;
  reportId?: string;
  onClose: () => void;
  onConfirm: (statement: string) => void;
  isLightMode?: boolean;
}

export const ResolveReportModal: React.FC<ResolveReportModalProps> = ({
  isOpen,
  reportId,
  onClose,
  onConfirm,
  isLightMode = false,
}) => {
  const [statement, setStatement] = useState('');
  const maxLength = 150;

  if (!isOpen) return null;

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const inputBg = isLightMode ? '#F9FAFB' : '#141416'; // Rule 10 opaque background
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const yellowColor = '#F5C842';

  const isValid = statement.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onConfirm(statement);
    setStatement('');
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
        zIndex: 110,
        padding: '20px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '420px',
          maxWidth: '100%',
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: modalBg,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
          padding: '20px',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header: Title and Close button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
            Resolve report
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

        {/* Textarea Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                color: subtextColor,
                marginBottom: '8px',
                fontWeight: 500,
              }}
            >
              Enter concluding statement
            </label>
            <div
              style={{
                position: 'relative',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                padding: '12px 14px',
              }}
            >
              <textarea
                value={statement}
                onChange={(e) => {
                  if (e.target.value.length <= maxLength) {
                    setStatement(e.target.value);
                  }
                }}
                placeholder="Enter concluding statement..."
                rows={3}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: textColor,
                  fontSize: '13px',
                  resize: 'none',
                  fontFamily: 'inherit',
                  lineHeight: 1.4,
                }}
              />
              <div
                style={{
                  textAlign: 'left',
                  fontSize: '11px',
                  color: subtextColor,
                  marginTop: '6px',
                }}
              >
                {statement.length}/{maxLength}
              </div>
            </div>
          </div>

          {/* Confirmation note matching Figma Image 5 */}
          <div
            style={{
              fontSize: '12px',
              color: subtextColor,
              lineHeight: 1.4,
            }}
          >
            By resolving this report you confirm that the issues around this report have been resolved
          </div>

          {/* Action Buttons: Cancel & Resolve report */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '4px',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isLightMode ? '#F3F4F6' : '#FFFFFF',
                color: '#000000',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'opacity 0.15s ease',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid}
              style={{
                flex: 1.2,
                padding: '10px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isValid ? yellowColor : '#352F17',
                color: isValid ? '#000000' : '#736B42',
                fontSize: '13px',
                fontWeight: 700,
                cursor: isValid ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: isValid ? '0 2px 8px rgba(245, 200, 66, 0.25)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Resolve report</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
