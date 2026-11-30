'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, MoreVertical } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { SharedActivityHistorySidebar } from '@/components/common/SharedActivityHistorySidebar';
import { DeleteTriggerModal } from './modals/DeleteTriggerModal';
import { TriggerDeletedModal } from './modals/TriggerDeletedModal';

interface TriggerItem {
  id: string;
  triggerType: string;
  scope: string;
  metric: string;
  condition: string;
  threshold: string;
  time: string;
  autoEvent: string;
  status: boolean;
}

const INITIAL_TRIGGERS: TriggerItem[] = [
  {
    id: 'TR-1',
    triggerType: 'Reports',
    scope: 'Per Box',
    metric: 'Theft',
    condition: 'Greater than',
    threshold: '3',
    time: '24 hrs',
    autoEvent: 'Flag',
    status: true,
  },
  {
    id: 'TR-2',
    triggerType: 'Reports',
    scope: 'Per Box',
    metric: 'Parcel mishandled',
    condition: 'Greater than',
    threshold: '3',
    time: '48 hrs',
    autoEvent: 'Alert',
    status: true,
  },
  {
    id: 'TR-3',
    triggerType: 'Ratings',
    scope: 'Per Box',
    metric: 'Stars',
    condition: 'Less than',
    threshold: '3',
    time: '7 days',
    autoEvent: 'Suspend',
    status: true,
  },
  {
    id: 'TR-4',
    triggerType: 'Transactions',
    scope: 'Per User',
    metric: 'Withdrawal',
    condition: 'Equal to',
    threshold: '3',
    time: '5mins',
    autoEvent: 'Freeze',
    status: true,
  },
  {
    id: 'TR-5',
    triggerType: 'Battery',
    scope: 'Per Box',
    metric: 'Health',
    condition: 'Less than',
    threshold: '20',
    time: 'Real time',
    autoEvent: 'Alert',
    status: true,
  },
];

interface FraudConfigurationViewProps {
  isLightMode?: boolean;
}

export const FraudConfigurationView: React.FC<FraudConfigurationViewProps> = ({
  isLightMode = false,
}) => {
  const router = useRouter();

  const [triggers, setTriggers] = useState<TriggerItem[]>(INITIAL_TRIGGERS);
  const [openActionDropdown, setOpenActionDropdown] = useState<string | null>(null);

  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);
  const [isDeletedToastOpen, setIsDeletedToastOpen] = useState(false);

  // Rule 6: Zero extra contrast - natural dark page background
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#18181B';

  const handleToggleStatus = (id: string) => {
    setTriggers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: !item.status } : item))
    );
  };

  const handleConfirmDelete = () => {
    if (!targetDeleteId) return;
    setTriggers((prev) => prev.filter((item) => item.id !== targetDeleteId));
    setIsDeleteModalOpen(false);
    setTargetDeleteId(null);
    setIsDeletedToastOpen(true);
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
      onClick={() => setOpenActionDropdown(null)}
    >
      {/* Central Content Column (Rule 11: scrolls independently, vertical scrollbar right at divider) */}
      <main
        className="custom-scrollbar"
        style={{
          flex: 1,
          height: '100%',
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header Row: Title & + New Trigger Action Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h2
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: textColor,
                margin: '0 0 4px 0',
                letterSpacing: '-0.01em',
              }}
            >
              Alert triggers
            </h2>
            <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
              Detect system abuse using behavioral data
            </p>
          </div>

          {/* + New Trigger Action Button (Rule 2: Pulsing Badge) */}
          <button
            type="button"
            onClick={() => router.push('/fraud-alert/configuration/new')}
            style={{
              backgroundColor: yellowColor,
              color: '#000000',
              fontWeight: 700,
              fontSize: '13px',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
              transition: 'transform 0.15s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>New Trigger</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>

        {/* Configuration Triggers Table Card Container (Rule 6 natural background, overflow visible) */}
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            overflow: 'visible',
            position: 'relative',
          }}
        >
          <div style={{ width: '100%', overflow: 'visible' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                  <th style={{ width: '14%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Trigger Type</th>
                  <th style={{ width: '12%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Scope</th>
                  <th style={{ width: '15%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Metric</th>
                  <th style={{ width: '13%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Condition</th>
                  <th style={{ width: '10%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Threshold</th>
                  <th style={{ width: '11%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Time</th>
                  <th style={{ width: '11%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor }}>Auto-Event</th>
                  <th style={{ width: '8%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor, textAlign: 'center' }}>Status</th>
                  <th style={{ width: '6%', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: subtextColor, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {triggers.map((row, index, arr) => {
                  const isDropdownOpen = openActionDropdown === row.id;
                  const isBottomRow = index >= arr.length - 2;

                  return (
                    <tr
                      key={row.id}
                      style={{
                        borderBottom: index === arr.length - 1 ? 'none' : `1px solid ${borderColor}`,
                        fontSize: '12.5px',
                        color: textColor,
                      }}
                    >
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.triggerType}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.scope}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.metric}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.condition}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.threshold}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.time}</td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{row.autoEvent}</td>

                      {/* Status Column: Yellow Switch Toggle */}
                      <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div
                          onClick={() => handleToggleStatus(row.id)}
                          style={{
                            width: '36px',
                            height: '20px',
                            borderRadius: '10px',
                            backgroundColor: row.status ? yellowColor : isLightMode ? '#E5E7EB' : '#27272A',
                            position: 'relative',
                            cursor: 'pointer',
                            display: 'inline-block',
                            transition: 'background-color 0.2s ease',
                          }}
                        >
                          <div
                            style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              backgroundColor: row.status ? '#000000' : '#FFFFFF',
                              position: 'absolute',
                              top: '2px',
                              left: row.status ? '18px' : '2px',
                              transition: 'left 0.2s ease',
                              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
                            }}
                          />
                        </div>
                      </td>

                      {/* Action Column: 3-dots Dropdown */}
                      <td style={{ padding: '14px 16px', textAlign: 'center', position: 'relative', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenActionDropdown(isDropdownOpen ? null : row.id);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: subtextColor,
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>

                        {/* Dropdown Menu (Vertically stacked: View, Edit, Delete) */}
                        {isDropdownOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              position: 'absolute',
                              right: '12px',
                              top: isBottomRow ? 'auto' : '28px',
                              bottom: isBottomRow ? '28px' : 'auto',
                              width: '120px',
                              backgroundColor: dropdownBg,
                              border: `1px solid ${borderColor}`,
                              borderRadius: '8px',
                              padding: '4px',
                              zIndex: 80,
                              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionDropdown(null);
                                router.push(``);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                background: 'none',
                                border: 'none',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: textColor,
                                fontWeight: 500,
                                cursor: 'pointer',
                                borderRadius: '4px',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.08)')
                              }
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionDropdown(null);
                                router.push(`/fraud-alert/configuration/edit`);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                background: 'none',
                                border: 'none',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: textColor,
                                fontWeight: 500,
                                cursor: 'pointer',
                                borderRadius: '4px',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#F3F4F6'
                                  : 'rgba(255, 255, 255, 0.08)')
                              }
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionDropdown(null);
                                setTargetDeleteId(row.id);
                                setIsDeleteModalOpen(true);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                background: 'none',
                                border: 'none',
                                padding: '8px 12px',
                                fontSize: '12.5px',
                                color: '#EF4444',
                                fontWeight: 500,
                                cursor: 'pointer',
                                borderRadius: '4px',
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.backgroundColor = isLightMode
                                  ? '#FEE2E2'
                                  : 'rgba(239, 68, 68, 0.12)')
                              }
                              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom breathing space */}
        <div style={{ height: '32px', flexShrink: 0 }} />
      </main>

      {/* Shared Activity History Right Sidebar (Rule 11) */}
      <SharedActivityHistorySidebar isLightMode={isLightMode} />

      {/* Delete Trigger Confirmation Modal */}
      <DeleteTriggerModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isLightMode={isLightMode}
      />

      {/* Centered Trigger Deleted Toast / Modal matching Figma Image 6 */}
      <TriggerDeletedModal
        isOpen={isDeletedToastOpen}
        onClose={() => setIsDeletedToastOpen(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
