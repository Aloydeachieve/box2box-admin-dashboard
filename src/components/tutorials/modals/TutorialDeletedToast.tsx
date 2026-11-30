'use client';

import React, { useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface TutorialDeletedToastProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  isLightMode?: boolean;
}

export const TutorialDeletedToast: React.FC<TutorialDeletedToastProps> = ({
  isOpen,
  onClose,
  message = 'Tutorial video successfully deleted',
  isLightMode = false,
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '32px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1100,
        backgroundColor: isLightMode ? '#FFFFFF' : '#141416',
        border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '12px',
        padding: '12px 20px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: isLightMode ? '#111827' : '#FFFFFF',
        fontSize: '13px',
        fontWeight: 500,
      }}
    >
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#EF4444',
          flexShrink: 0,
        }}
      >
        <Trash2 size={15} />
      </div>
      <span>{message}</span>
    </div>
  );
};
