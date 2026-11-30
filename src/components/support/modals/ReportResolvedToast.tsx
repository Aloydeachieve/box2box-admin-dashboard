'use client';

import React, { useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface ReportResolvedToastProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode?: boolean;
}

export const ReportResolvedToast: React.FC<ReportResolvedToastProps> = ({
  isOpen,
  onClose,
  isLightMode = false,
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const modalBg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';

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
        zIndex: 120,
        padding: '20px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '360px',
          maxWidth: '100%',
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: modalBg,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
          padding: '20px',
          gap: '24px',
          boxSizing: 'border-box',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {/* Header: Title and Close button */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
            Report resolved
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

        {/* Center Circular Icon matching Figma Image 5 Card 4 */}
        <div
          style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            backgroundColor: '#0F766E', // Deep teal / sea green circular badge
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(15, 118, 110, 0.35)',
          }}
        >
          <Check size={40} color="#FFFFFF" strokeWidth={3} />
        </div>

        {/* Confirmation Message */}
        <div
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: textColor,
            paddingBottom: '8px',
          }}
        >
          Report resolved successfully
        </div>
      </div>
    </div>
  );
};
