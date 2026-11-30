'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { HistoryItem } from '@/lib/rewardsMockData';

interface HistoryTableProps {
  isLightMode?: boolean;
  history: HistoryItem[];
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  isLightMode = false,
  history,
}) => {
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Table Card Container (Rule 1: rows only, lines touch edges) */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          overflow: 'visible',
          boxShadow: isLightMode ? '0 4px 12px rgba(0, 0, 0, 0.04)' : 'none',
        }}
      >
        <div style={{ width: '100%', overflow: 'visible' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                <th style={{ padding: '12px 14px 12px 20px', fontSize: '11px', color: subtextColor, fontWeight: 600 }}>User</th>
                <th style={{ padding: '12px 14px', fontSize: '11px', color: subtextColor, fontWeight: 600 }}>Action</th>
                <th style={{ padding: '12px 14px', fontSize: '11px', color: subtextColor, fontWeight: 600 }}>Source</th>
                <th style={{ padding: '12px 14px', fontSize: '11px', color: subtextColor, fontWeight: 600 }}>Points</th>
                <th style={{ padding: '12px 20px 12px 14px', fontSize: '11px', color: subtextColor, fontWeight: 600 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item, index) => {
                const isLast = index === history.length - 1;
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: isLast ? 'none' : `1px solid ${borderColor}`,
                  transition: 'background-color 0.15s ease',
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor = isLightMode ? '#F9FAFB' : 'rgba(255, 255, 255, 0.03)')
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor = 'transparent')
                }
              >
                {/* User */}
                <td style={{ padding: '14px 14px 14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#374151',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src="/image/order.svg"
                        alt={item.user.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
                        {item.user.name}
                      </span>
                      <span style={{ fontSize: '11px', color: subtextColor }}>
                        {item.user.phone}
                      </span>
                      <span style={{ fontSize: '11px', color: subtextColor }}>
                        {item.user.email}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Action */}
                <td style={{ padding: '14px 14px', fontSize: '12.5px', color: textColor, fontWeight: 500 }}>
                  {item.action}
                </td>

                {/* Source */}
                <td style={{ padding: '14px 14px', fontSize: '12.5px', color: textColor }}>
                  {item.source}
                </td>

                {/* Points */}
                <td style={{ padding: '14px 14px', fontSize: '12.5px', color: textColor, fontWeight: 600 }}>
                  {item.points}
                </td>

                {/* Date */}
                <td style={{ padding: '14px 20px 14px 14px', fontSize: '12px', color: textColor }}>
                  {item.date}
                </td>
              </tr>
            );
          })}
          </tbody>
        </table>
      </div>
      </div>

      {/* Decoupled Pagination directly under table on page background (Rule 1) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginTop: '14px',
          fontSize: '12px',
          color: subtextColor,
        }}
      >
        <span>1 - 100 of 5,000,045</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            disabled
            style={{
              background: 'none',
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              padding: '4px 6px',
              color: subtextColor,
              opacity: 0.5,
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            style={{
              background: 'none',
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              padding: '4px 6px',
              color: textColor,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
