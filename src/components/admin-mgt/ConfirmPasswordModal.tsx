'use client';

import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

/**
 * Step 2 of deleting an admin: after "delete" is typed in DeleteConfirmModal,
 * this pop-up asks for the Super Admin's own password (the API requires it).
 * Same layout and styles as DeleteConfirmModal.
 */
interface ConfirmPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called with the typed password. Resolve to close; reject/throw to keep it open. */
  onConfirm: (password: string) => Promise<void>;
  isLightMode?: boolean;
  title?: string;
  itemName?: string;
  /** Error from the last attempt (e.g. wrong password), shown under the input. */
  error?: string | null;
  confirmLabel?: string;
  /** What is being deleted when there is no name, e.g. "this admin" or "3 users". */
  fallbackName?: string;
}

export const ConfirmPasswordModal: React.FC<ConfirmPasswordModalProps> = (props) => {
  if (!props.isOpen) return null;
  // Mounted fresh each time it opens, so the password box always starts empty
  return <ConfirmPasswordModalBody {...props} />;
};

const ConfirmPasswordModalBody: React.FC<ConfirmPasswordModalProps> = ({
  onClose,
  onConfirm,
  isLightMode = false,
  title = 'Confirm with your password',
  itemName,
  error,
  confirmLabel = 'Delete admin',
  fallbackName = 'this admin',
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEnabled = password.length > 0 && !isSubmitting;

  const modalBg = isLightMode ? '#FFFFFF' : '#1C1C20';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  const handleConfirm = async () => {
    if (!isEnabled) return;
    setIsSubmitting(true);
    try {
      await onConfirm(password);
    } catch {
      // Stay open so the password can be typed again; the parent passes the error message.
      setPassword('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 120,
        padding: '16px',
      }}
      onClick={isSubmitting ? undefined : onClose}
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
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          fontFamily: 'var(--font-outfit), sans-serif',
        }}
      >
        {/* Header: Title & Close Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: textColor, margin: 0 }}>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: subtextColor,
              transition: 'all 0.15s ease',
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Big Red Circular X Icon (same as the delete pop-up) */}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(239, 68, 68, 0.35)',
            }}
          >
            <X size={32} color="#FFFFFF" strokeWidth={3} />
          </div>
        </div>

        {/* Password Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: `1px solid ${error ? 'rgba(239, 68, 68, 0.6)' : borderColor}`,
              backgroundColor: isLightMode ? '#F9FAFB' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleConfirm();
              }}
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                color: textColor,
                fontSize: '13px',
                outline: 'none',
                width: '100%',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', color: subtextColor }}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {error && (
            <span role="alert" style={{ fontSize: '12px', color: '#F87171', lineHeight: '16px' }}>
              {error}
            </span>
          )}
        </div>

        {/* Explanation Copy */}
        <p style={{ fontSize: '12.5px', color: subtextColor, margin: 0, lineHeight: '18px' }}>
          For security, enter your Super Admin password to finish deleting
          {itemName ? ` "${itemName}"` : ` ${fallbackName}`}.
        </p>

        {/* Action Buttons: Cancel and Delete (Inactive until a password is typed) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{
              flex: 1,
              padding: '11px',
              borderRadius: '8px',
              backgroundColor: isLightMode ? '#E5E7EB' : '#27272A',
              color: textColor,
              border: 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!isEnabled}
            onClick={() => void handleConfirm()}
            style={{
              flex: 1,
              padding: '11px',
              borderRadius: '8px',
              backgroundColor: isEnabled ? '#DC2626' : isLightMode ? '#FEE2E2' : '#3F1D1D',
              color: isEnabled ? '#FFFFFF' : isLightMode ? '#F87171' : '#7F2D2D',
              border: 'none',
              fontWeight: 700,
              fontSize: '13px',
              cursor: isEnabled ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.15s ease',
              boxShadow: isEnabled ? '0 2px 8px rgba(220, 38, 38, 0.4)' : 'none',
            }}
          >
            <span>{isSubmitting ? 'Deleting…' : confirmLabel}</span>
            <Box2BoxPulsingBadge size={14} inverted={true} />
          </button>
        </div>
      </div>
    </div>
  );
};
