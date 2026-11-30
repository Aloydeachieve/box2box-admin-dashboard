'use client';

import React from 'react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Mail } from 'lucide-react';

export default function SupportEmailPage() {
  const { isLightMode } = useAdmin();
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      <div>
        <h1
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: textColor,
            margin: '0 0 4px 0',
            letterSpacing: '-0.01em',
          }}
        >
          Support Email
        </h1>
        <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
          Manage incoming support email correspondence and messages
        </p>
      </div>

      <div
        style={{
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          padding: '60px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: isLightMode ? '#F3F4F6' : 'rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Mail size={26} color={subtextColor} />
        </div>
        <div style={{ fontSize: '15px', fontWeight: 600, color: textColor }}>
          Support Inboxes
        </div>
        <p style={{ fontSize: '13px', color: subtextColor, maxWidth: '360px', margin: 0, lineHeight: 1.5 }}>
          All customer and rider email tickets sent to support@box2box.ng will be routed and accessible here.
        </p>
      </div>
    </div>
  );
}
