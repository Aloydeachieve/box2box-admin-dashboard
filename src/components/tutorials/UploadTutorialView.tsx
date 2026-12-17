'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Plus, Video, X } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { SelectAppModal } from './modals/SelectAppModal';

interface UploadTutorialViewProps {
  isLightMode?: boolean;
}

export const UploadTutorialView: React.FC<UploadTutorialViewProps> = ({ isLightMode: propLightMode }) => {
  const router = useRouter();
  const adminContext = useAdmin();
  const isLightMode = propLightMode ?? adminContext.isLightMode;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedApps, setSelectedApps] = useState<string[]>([]);
  const [showAppModal, setShowAppModal] = useState(false);
  const [videoFile, setVideoFile] = useState<string | null>(null);

  const [titleFocused, setTitleFocused] = useState(false);
  const [descriptionFocused, setDescriptionFocused] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file.name);
    }
  };

  const isTitleFloating = titleFocused || title.length > 0;
  const isDescriptionFloating = descriptionFocused || description.length > 0;
  const formattedApps = selectedApps.map((a) => a.replace(' App', '')).join(', ');
  const isValid = title.trim().length > 0 && description.trim().length > 0 && selectedApps.length > 0;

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
    setSelectedApps([]);
    setVideoFile(null);
  };

  // Rule 6 & Rule 10 design tokens
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent'; // Rule 6: natural transparent container
  const inputBg = isLightMode ? '#F9FAFB' : '#141416'; // Rule 10: opaque form inputs
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: 'transparent',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* STRICTLY Left-Aligned Form Wrapper matching Figma Image 9 */}
      <form
        onSubmit={handleUploadAndExit}
        style={{
          width: '100%',
          maxWidth: '760px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Rule Overview Card - Rule 6 Natural Background */}
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
            Rule Overview
          </h2>

          {/* Row 1: Title & Description side by side with floating inside labels (NO external labels, NO textarea) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* Title Input */}
            <div
              style={{
                height: '54px',
                backgroundColor: inputBg,
                border: `1px solid ${titleFocused ? yellowColor : borderColor}`,
                borderRadius: '8px',
                padding: '6px 14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              {isTitleFloating && (
                <label style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                  Title
                </label>
              )}
              <input
                type="text"
                placeholder={isTitleFloating ? '' : 'Title'}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onFocus={() => setTitleFocused(true)}
                onBlur={() => setTitleFocused(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: textColor,
                  fontSize: '13.5px',
                  fontWeight: isTitleFloating ? 500 : 400,
                  width: '100%',
                  padding: 0,
                  marginTop: isTitleFloating ? '2px' : 0,
                }}
              />
            </div>

            {/* Description Input (Single-line input field matching Figma Image 9 & 10) */}
            <div
              style={{
                height: '54px',
                backgroundColor: inputBg,
                border: `1px solid ${descriptionFocused ? yellowColor : borderColor}`,
                borderRadius: '8px',
                padding: '6px 14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              {isDescriptionFloating && (
                <label style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                  Description
                </label>
              )}
              <input
                type="text"
                placeholder={isDescriptionFloating ? '' : 'Description'}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onFocus={() => setDescriptionFocused(true)}
                onBlur={() => setDescriptionFocused(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: textColor,
                  fontSize: '13.5px',
                  fontWeight: isDescriptionFloating ? 500 : 400,
                  width: '100%',
                  padding: 0,
                  marginTop: isDescriptionFloating ? '2px' : 0,
                }}
              />
            </div>
          </div>

          {/* Row 2: Left Column Only (App dropdown + Video upload box aligned cleanly under Title) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* App Selector Input with floating label */}
              <div
                onClick={() => setShowAppModal(true)}
                style={{
                  height: '54px',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '8px',
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  userSelect: 'none',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
                  {selectedApps.length > 0 ? (
                    <>
                      <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                        App
                      </span>
                      <span
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 500,
                          color: textColor,
                          marginTop: '2px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {formattedApps}
                      </span>
                    </>
                  ) : (
                    <span style={{ fontSize: '13.5px', color: subtextColor }}>App</span>
                  )}
                </div>
                <ChevronDown size={16} color={subtextColor} style={{ flexShrink: 0 }} />
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {/* Video Dropzone Box matching Figma Image 9 */}
              {videoFile ? (
                <div
                  style={{
                    position: 'relative',
                    height: '185px',
                    borderRadius: '10px',
                    backgroundColor: isLightMode ? '#F3F4F6' : '#26262A',
                    border: `1px solid ${borderColor}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '16px',
                    boxSizing: 'border-box',
                  }}
                >
                  <Video size={28} color="#F5C842" />
                  <span style={{ fontSize: '13px', fontWeight: 500, color: textColor, textAlign: 'center', wordBreak: 'break-word' }}>
                    {videoFile}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVideoFile(null)}
                    title="Remove video"
                    style={{
                      position: 'absolute',
                      top: '-8px',
                      right: '-8px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      border: 'none',
                      color: '#000000',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
                    }}
                  >
                    <X size={13} strokeWidth={2.5} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    height: '185px',
                    borderRadius: '10px',
                    backgroundColor: isLightMode ? '#E5E7EB' : '#323236',
                    border: `1px solid ${borderColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'opacity 0.15s',
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: isLightMode ? '#D1D5DB' : '#222225',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isLightMode ? '#4B5563' : '#9CA3AF',
                    }}
                  >
                    <Plus size={18} strokeWidth={2} />
                  </div>
                </div>
              )}
            </div>

            {/* Right half column intentionally empty */}
            <div />
          </div>
        </div>

        {/* Action Buttons OUTSIDE and directly BELOW container, left-aligned (Rule 5 & Rule 2 & Figma Image 9) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="submit"
            disabled={!isValid}
            style={{
              height: '42px',
              padding: '0 22px',
              borderRadius: '8px',
              backgroundColor: isValid ? '#F5C842' : '#352F17',
              border: 'none',
              color: isValid ? '#000000' : '#736B42',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: isValid ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background-color 0.2s',
            }}
          >
            <span>Upload &amp; exit</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>

          <button
            type="button"
            disabled={!isValid}
            onClick={handleUploadAndContinue}
            style={{
              height: '42px',
              padding: '0 22px',
              borderRadius: '8px',
              backgroundColor: isValid ? '#F5C842' : '#352F17',
              border: 'none',
              color: isValid ? '#000000' : '#736B42',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: isValid ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background-color 0.2s',
            }}
          >
            <span>Upload &amp; continue</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>
      </form>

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
