'use client';

import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface AlertResolvedToastProps {
  isVisible: boolean;
  onClose: () => void;
  isLightMode?: boolean;
}

export const AlertResolvedToast: React.FC<AlertResolvedToastProps> = ({
  isVisible,
  onClose,
  isLightMode = false,
}) => {
  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        backgroundColor: isLightMode ? '#FFFFFF' : '#18181B',
        border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '12px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        zIndex: 100,
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
        fontFamily: 'var(--font-outfit), sans-serif',
        animation: 'fadeIn 0.2s ease-out',
        minWidth: '260px',
      }}
    >
      {/* Green circular icon with checkmark */}
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          backgroundColor: '#22C55E',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Check size={16} color="#FFFFFF" strokeWidth={3} />
      </div>

      {/* Toast Content */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: '13.5px',
            fontWeight: 700,
            color: isLightMode ? '#111827' : '#FFFFFF',
            lineHeight: 1.2,
          }}
        >
          Alert resolved
        </div>
        <div
          style={{
            fontSize: '12px',
            color: isLightMode ? '#6B7280' : '#8E8E93',
            marginTop: '2px',
          }}
        >
          Alert resolved successfully
        </div>
      </div>

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: isLightMode ? '#9CA3AF' : '#71717A',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
};
