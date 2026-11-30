'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Plus, Video, X } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { SelectAppModal } from './modals/SelectAppModal';

interface UploadTutorialViewProps {
  isLightMode?: boolean;
}

export const UploadTutorialView: React.FC<UploadTutorialViewProps> = ({ isLightMode = false }) => {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedApps, setSelectedApps] = useState<string[]>(['Customer App', 'Owner App']);
  const [showAppModal, setShowAppModal] = useState(false);
  const [videoFile, setVideoFile] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file.name);
    }
  };

  const isValid = title.trim().length > 0 && selectedApps.length > 0;

  const handleUploadAndExit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    router.push('/tutorials');
  };

  const handleUploadAndContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setTitle('');
    setDescription('');
    setVideoFile(null);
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
          maxWidth: '560px', // Strict left-aligned container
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
              Video Details
            </h2>
            <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
              Provide clear information and upload the video asset for the target applications.
            </p>
          </div>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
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

            {/* Video File Dropzone */}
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
                Upload video
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {videoFile ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    backgroundColor: inputBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Video size={18} color="#F5C842" />
                    <span style={{ fontSize: '13px', fontWeight: 500, color: textColor }}>
                      {videoFile}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoFile(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: subtextColor,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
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
                    transition: 'border-color 0.2s',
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
                    Upload video (MP4, max 50MB)
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons with Rule 5 Form Inactive State & Rule 2 Pulsing Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
              <button
                type="button"
                disabled={!isValid}
                onClick={handleUploadAndExit}
                style={{
                  flex: 1,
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
                <span>Upload & exit</span>
                <Box2BoxPulsingBadge size={14} inverted={false} />
              </button>

              <button
                type="button"
                disabled={!isValid}
                onClick={handleUploadAndContinue}
                style={{
                  flex: 1,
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
                <span>Upload & continue</span>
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
