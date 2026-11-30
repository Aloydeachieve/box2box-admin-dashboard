'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Play, X, Plus } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { SelectAppModal } from './modals/SelectAppModal';

interface EditTutorialViewProps {
  tutorialId?: string;
  isLightMode?: boolean;
}

export const EditTutorialView: React.FC<EditTutorialViewProps> = ({
  tutorialId = '1',
  isLightMode = false,
}) => {
  const router = useRouter();

  const [title, setTitle] = useState('How to use Bpts');
  const [description, setDescription] = useState(
    'Comprehensive walkthrough of points accumulation and redemption within the customer application.'
  );
  const [selectedApps, setSelectedApps] = useState<string[]>(['Customer App', 'Owner App']);
  const [showAppModal, setShowAppModal] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);

  const isValid = title.trim().length > 0 && selectedApps.length > 0;

  const handleUpdateVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    router.push('/tutorials');
  };

  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const inputBg = isLightMode ? '#F9FAFB' : '#1A1A1E';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '28px 32px',
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: isLightMode ? '#F9FAFB' : '#0B0B0C',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Form Container - STRICTLY Left-aligned per user specification */}
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '16px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: '0 0 6px 0' }}>
              Edit video
            </h2>
            <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
              Update tutorial video information, app distribution, and assets.
            </p>
          </div>

          <form onSubmit={handleUpdateVideo} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Title */}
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
                Title
              </label>
              <input
                type="text"
                placeholder="e.g. How to use Bpts"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  width: '100%',
                  height: '44px',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '10px',
                  padding: '0 14px',
                  fontSize: '14px',
                  color: textColor,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Description */}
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
                Description
              </label>
              <textarea
                rows={3}
                placeholder="Brief description of the tutorial video..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '10px',
                  padding: '12px 14px',
                  fontSize: '14px',
                  color: textColor,
                  outline: 'none',
                  boxSizing: 'border-box',
                  resize: 'none',
                }}
              />
            </div>

            {/* App Select Dropdown */}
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
                Select App
              </label>
              <div
                onClick={() => setShowAppModal(true)}
                style={{
                  width: '100%',
                  height: '44px',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '10px',
                  padding: '0 14px',
                  fontSize: '14px',
                  color: textColor,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box',
                }}
              >
                <span>{selectedApps.length > 0 ? selectedApps.join(', ') : 'Select App'}</span>
                <ChevronDown size={16} color={subtextColor} />
              </div>
            </div>

            {/* Video Preview Thumbnail / Dropzone */}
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
                Video preview
              </label>

              {hasVideo ? (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '200px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: '#1E293B',
                  }}
                >
                  <img
                    src="/image/transaction-successful.svg"
                    alt="Tutorial preview"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  {/* Central Play Icon Overlay */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0, 0, 0, 0.65)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    <Play size={22} fill="#FFFFFF" style={{ marginLeft: '3px' }} />
                  </div>

                  {/* Top-Right Remove/Replace Button */}
                  <button
                    type="button"
                    onClick={() => setHasVideo(false)}
                    title="Remove video"
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      border: 'none',
                      color: '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setHasVideo(true)}
                  style={{
                    height: '140px',
                    border: `1.5px dashed ${borderColor}`,
                    borderRadius: '12px',
                    backgroundColor: inputBg,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(245, 200, 66, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#F5C842',
                    }}
                  >
                    <Plus size={20} strokeWidth={2.5} />
                  </div>
                  <div style={{ fontSize: '13px', color: subtextColor }}>
                    Click to upload replacement video
                  </div>
                </div>
              )}
            </div>

            {/* Action Button: Update video with pulsing badge */}
            <div style={{ marginTop: '12px' }}>
              <button
                type="submit"
                disabled={!isValid}
                style={{
                  width: '100%',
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
                <span>Update video</span>
                <Box2BoxPulsingBadge size={14} inverted={false} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Select App Modal */}
      <SelectAppModal
        isOpen={showAppModal}
        onClose={() => setShowAppModal(false)}
        selectedApps={selectedApps}
        onSave={(apps) => setSelectedApps(apps)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
