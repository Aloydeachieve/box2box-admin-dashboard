'use client';

import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

const APP_OPTIONS = ['All', 'Owner App', 'Customer App', 'Rider App'];
const DURATION_OPTIONS = ['All', 'Under 2 mins', '2 - 5 mins', '5 - 10 mins', 'Over 10 mins'];

interface TutorialFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: { app: string; duration: string }) => void;
  isLightMode?: boolean;
}

export const TutorialFilterModal: React.FC<TutorialFilterModalProps> = ({
  isOpen,
  onClose,
  onApplyFilters,
  isLightMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'app' | 'duration'>('app');
  const [selectedApp, setSelectedApp] = useState('All');
  const [selectedDuration, setSelectedDuration] = useState('All');

  if (!isOpen) return null;

  const handleSave = () => {
    onApplyFilters({ app: selectedApp, duration: selectedDuration });
    onClose();
  };

  const handleDiscard = () => {
    setSelectedApp('All');
    setSelectedDuration('All');
    onClose();
  };

  const bg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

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
          height: '440px', // Rule 8: Fixed container height
          backgroundColor: bg,
          border: `1px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: 0 }}>
            Filter
          </h2>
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

        {/* Clean Underline Category Tabs (Rule 3) */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            borderBottom: `1px solid ${borderColor}`,
            marginBottom: '16px',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('app')}
            style={{
              background: 'none',
              border: 'none',
              padding: '8px 0',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'app' ? '#F5C842' : subtextColor,
              borderBottom: activeTab === 'app' ? '2px solid #F5C842' : '2px solid transparent',
              transition: 'all 0.15s',
            }}
          >
            App
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('duration')}
            style={{
              background: 'none',
              border: 'none',
              padding: '8px 0',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'duration' ? '#F5C842' : subtextColor,
              borderBottom: activeTab === 'duration' ? '2px solid #F5C842' : '2px solid transparent',
              transition: 'all 0.15s',
            }}
          >
            Duration
          </button>
        </div>

        {/* Inner Scrollable Options Area (Rule 8) */}
        <div
          className="custom-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '4px',
          }}
        >
          {activeTab === 'app' ? (
            APP_OPTIONS.map((app) => {
              const isSelected = selectedApp === app;
              return (
                <div
                  key={app}
                  onClick={() => setSelectedApp(app)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
                  }}
                >
                  <span style={{ fontSize: '14px', color: textColor }}>{app}</span>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isSelected ? 'none' : `1.5px solid ${borderColor}`,
                      backgroundColor: isSelected ? '#F5C842' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && <Check size={12} color="#000000" strokeWidth={3} />}
                  </div>
                </div>
              );
            })
          ) : (
            DURATION_OPTIONS.map((dur) => {
              const isSelected = selectedDuration === dur;
              return (
                <div
                  key={dur}
                  onClick={() => setSelectedDuration(dur)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
                  }}
                >
                  <span style={{ fontSize: '14px', color: textColor }}>{dur}</span>
                  {/* Circular radio indicator */}
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? '2px solid #F5C842' : `1.5px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#F5C842',
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Full-width Bottom Action Row (Rule 3) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: `1px solid ${borderColor}`,
          }}
        >
          <button
            type="button"
            onClick={handleDiscard}
            style={{
              flex: 1,
              height: '42px',
              borderRadius: '10px',
              backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              flex: 1,
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#F5C842',
              border: 'none',
              color: '#000000',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <span>Save</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>
      </div>
    </div>
  );
};
