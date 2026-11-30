'use client';

import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface Setup2FAModalStep1Props {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  isLightMode?: boolean;
}

export const Setup2FAModalStep1: React.FC<Setup2FAModalStep1Props> = ({
  isOpen,
  onClose,
  onContinue,
  isLightMode = false,
}) => {
  const [copied, setCopied] = useState(false);
  const secretCode = 'A2B3-C4D5-E6F7-G8H9';

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(secretCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const bg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const boxBg = isLightMode ? '#F9FAFB' : '#1A1A1E';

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
              Step 1 of 2: Authenticator configuration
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

        {/* Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <p style={{ fontSize: '13px', color: subtextColor, textAlign: 'center', margin: 0, lineHeight: 1.5 }}>
            Scan the QR code below with your authenticator app (Google Authenticator, Authy, 1Password) or copy the secret key.
          </p>

          {/* QR Code Container */}
          <div
            style={{
              width: '180px',
              height: '180px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              border: `1px solid ${borderColor}`,
            }}
          >
            {/* SVG stylized QR code */}
            <svg width="156" height="156" viewBox="0 0 100 100" fill="#000000">
              {/* Corner 1 */}
              <rect x="5" y="5" width="28" height="28" rx="4" fill="#000000" />
              <rect x="9" y="9" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="13" y="13" width="12" height="12" rx="2" fill="#000000" />
              {/* Corner 2 */}
              <rect x="67" y="5" width="28" height="28" rx="4" fill="#000000" />
              <rect x="71" y="9" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="75" y="13" width="12" height="12" rx="2" fill="#000000" />
              {/* Corner 3 */}
              <rect x="5" y="67" width="28" height="28" rx="4" fill="#000000" />
              <rect x="9" y="71" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="13" y="75" width="12" height="12" rx="2" fill="#000000" />
              {/* Data dots pattern */}
              <rect x="38" y="10" width="6" height="6" rx="1" />
              <rect x="48" y="10" width="6" height="6" rx="1" />
              <rect x="40" y="22" width="6" height="6" rx="1" />
              <rect x="50" y="24" width="8" height="6" rx="1" />
              <rect x="10" y="40" width="6" height="6" rx="1" />
              <rect x="22" y="44" width="6" height="6" rx="1" />
              <rect x="38" y="38" width="8" height="8" rx="2" fill="#F5C842" />
              <rect x="52" y="42" width="6" height="6" rx="1" />
              <rect x="64" y="40" width="6" height="6" rx="1" />
              <rect x="78" y="42" width="6" height="6" rx="1" />
              <rect x="40" y="54" width="6" height="6" rx="1" />
              <rect x="52" y="56" width="6" height="6" rx="1" />
              <rect x="66" y="54" width="6" height="6" rx="1" />
              <rect x="38" y="68" width="6" height="6" rx="1" />
              <rect x="48" y="74" width="8" height="6" rx="1" />
              <rect x="64" y="68" width="8" height="8" rx="2" fill="#F5C842" />
              <rect x="78" y="72" width="6" height="6" rx="1" />
              <rect x="40" y="84" width="6" height="6" rx="1" />
              <rect x="52" y="86" width="6" height="6" rx="1" />
              <rect x="70" y="84" width="8" height="6" rx="1" />
              <rect x="84" y="84" width="6" height="6" rx="1" />
            </svg>
          </div>

          {/* Secret Code with Copy Button */}
          <div style={{ width: '100%' }}>
            <label style={{ display: 'block', fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>
              Secret code
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: boxBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                padding: '10px 14px',
              }}
            >
              <span style={{ fontSize: '14px', fontWeight: 600, color: textColor, letterSpacing: '1px' }}>
                {secretCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  background: 'none',
                  border: 'none',
                  color: copied ? '#10B981' : '#F5C842',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: 0,
                }}
              >
                {copied ? (
                  <>
                    <Check size={14} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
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
            onClick={onContinue}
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
            <span>Continue set up</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>
      </div>
    </div>
  );
};
