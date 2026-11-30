'use client';

import React, { useState } from 'react';
import { X, ClipboardPaste } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface Setup2FAModalStep2Props {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  isLightMode?: boolean;
}

export const Setup2FAModalStep2: React.FC<Setup2FAModalStep2Props> = ({
  isOpen,
  onClose,
  onComplete,
  isLightMode = false,
}) => {
  const [code, setCode] = useState('');

  if (!isOpen) return null;

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard?.readText();
      if (text) {
        setCode(text.trim().slice(0, 6));
      }
    } catch {
      // Fallback
    }
  };

  const isValid = code.trim().length >= 4;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onComplete();
    onClose();
  };

  const bg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const inputBg = isLightMode ? '#F9FAFB' : '#1A1A1E';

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
          maxWidth: '440px',
          backgroundColor: bg,
          border: `1px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: 0 }}>
              Set up 2FA
            </h2>
            <p style={{ fontSize: '12px', color: subtextColor, margin: '4px 0 0' }}>
              Step 2 of 2: Verify authenticator code
            </p>
          </div>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 500,
                color: subtextColor,
                marginBottom: '6px',
              }}
            >
              Enter 6-digit verification code
            </label>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <input
                type="text"
                placeholder="e.g. 123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                maxLength={6}
                autoFocus
                style={{
                  width: '100%',
                  height: '46px',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '10px',
                  padding: '0 44px 0 14px',
                  fontSize: '16px',
                  fontWeight: 600,
                  letterSpacing: '2px',
                  color: textColor,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={handlePaste}
                title="Paste code"
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'none',
                  border: 'none',
                  color: '#F5C842',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0,
                }}
              >
                <ClipboardPaste size={18} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '8px',
            }}
          >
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
              type="submit"
              disabled={!isValid}
              style={{
                flex: 1,
                height: '44px',
                borderRadius: '10px',
                backgroundColor: isValid ? '#F5C842' : '#352F17',
                border: 'none',
                color: isValid ? '#000000' : '#736B42',
                fontSize: '14px',
                fontWeight: 600,
                cursor: isValid ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.2s',
              }}
            >
              <span>Complete set up</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
