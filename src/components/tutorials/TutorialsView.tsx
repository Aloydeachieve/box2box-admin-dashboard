'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  MoreVertical,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { TutorialFilterModal } from './modals/TutorialFilterModal';
import { DeleteTutorialModal } from './modals/DeleteTutorialModal';
import { TutorialDeletedToast } from './modals/TutorialDeletedToast';

interface TutorialVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  uploaderName: string;
  uploadedAt: string;
  apps: string[];
  visibility: boolean;
  views: number;
  engagementRate: string;
  lastViewed: string;
  duration: string;
}

const INITIAL_VIDEOS: TutorialVideo[] = [
  {
    id: '1',
    title: 'How to use your points',
    description: 'This video explains what you can use your Bpts to do on the...',
    thumbnail: '/image/box1.png',
    uploaderName: 'James Moses',
    uploadedAt: 'Jun 12, 2025 | 11:15 AM',
    apps: ['Customer', 'Box owner', 'Rider'],
    visibility: true,
    views: 1086908,
    engagementRate: '100%',
    lastViewed: 'Jun 12, 2025 | 11:24 AM',
    duration: '2 - 5 mins',
  },
  {
    id: '2',
    title: 'How to use your points',
    description: 'This video explains what you can use your Bpts to do on the...',
    thumbnail: '/image/box1.png',
    uploaderName: 'James Moses',
    uploadedAt: 'Jun 12, 2025 | 11:15 AM',
    apps: ['Box owner'],
    visibility: true,
    views: 109890,
    engagementRate: '30%',
    lastViewed: 'Jun 12, 2025 | 11:24 AM',
    duration: 'Under 2 mins',
  },
  {
    id: '3',
    title: 'How to use your points',
    description: 'This video explains what you can use your Bpts to do on the...',
    thumbnail: '/image/box1.png',
    uploaderName: 'James Moses',
    uploadedAt: 'Jun 12, 2025 | 11:15 AM',
    apps: ['Rider'],
    visibility: true,
    views: 78098,
    engagementRate: '87%',
    lastViewed: 'Jun 12, 2025 | 11:24 AM',
    duration: '2 - 5 mins',
  },
];

interface TutorialsViewProps {
  isLightMode?: boolean;
}

export const TutorialsView: React.FC<TutorialsViewProps> = ({ isLightMode: propLightMode }) => {
  const router = useRouter();
  const adminContext = useAdmin();
  const isLightMode = propLightMode ?? adminContext.isLightMode;

  const [videos, setVideos] = useState<TutorialVideo[]>(INITIAL_VIDEOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<{ app: string; duration: string }>({
    app: 'All',
    duration: 'All',
  });

  // Action menu & deletion states
  const [actionMenuOpenId, setActionMenuOpenId] = useState<string | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<TutorialVideo | null>(null);
  const [showDeleteToast, setShowDeleteToast] = useState(false);

  const handleToggleVisibility = (id: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, visibility: !v.visibility } : v))
    );
  };

  const handleConfirmDelete = () => {
    if (!videoToDelete) return;
    setVideos((prev) => prev.filter((v) => v.id !== videoToDelete.id));
    setVideoToDelete(null);
    setShowDeleteToast(true);
  };

  const filteredVideos = videos.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.uploaderName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesApp =
      appliedFilters.app === 'All' ||
      v.apps.some((a) =>
        a.toLowerCase().includes(appliedFilters.app.toLowerCase().replace(' app', ''))
      );

    const matchesDuration =
      appliedFilters.duration === 'All' || v.duration === appliedFilters.duration;

    return matchesSearch && matchesApp && matchesDuration;
  });

  // Rule 6: Zero Extra Contrast & Natural Background
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  const statCards = [
    { title: 'Total Videos', value: '5', change: '+0% today' },
    { title: 'User Engagement', value: '12,000,000', change: '+12% today' },
    { title: 'Engagement rate', value: '80%', change: '+12% today' },
    { title: 'Customer App Videos', value: '1', change: '+12% today' },
    { title: 'Owner App Videos', value: '3', change: '+2% today' },
    { title: 'Rider App Videos', value: '1', change: '+4% today' },
  ];

  return (
    <div
      onClick={() => setActionMenuOpenId(null)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '22px',
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: 'transparent',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Top Header Row matching Figma Image 7: Upload video button WITHOUT '+' sign */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: textColor, margin: '0 0 4px 0' }}>
            Manage tutorials
          </h1>
          <p style={{ fontSize: '12.5px', color: subtextColor, margin: 0 }}>
            Upload and manage video tutorials
          </p>
        </div>

        {/* Upload video yellow button (NO '+' icon) with pulsing badge */}
        <button
          type="button"
          onClick={() => router.push('/tutorials/new')}
          style={{
            height: '40px',
            padding: '0 18px',
            backgroundColor: '#F5C842',
            border: 'none',
            borderRadius: '8px',
            color: '#000000',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
          }}
        >
          <span>Upload video</span>
          <Box2BoxPulsingBadge size={14} inverted={false} />
        </button>
      </div>

      {/* 6 Stat Cards Grid - Rule 6 Natural Transparent Background + +X% today deltas */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '14px',
        }}
      >
        {statCards.map((stat) => (
          <div
            key={stat.title}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '14px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ fontSize: '11.5px', color: subtextColor }}>{stat.title}</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: textColor }}>{stat.value}</div>
            <div style={{ fontSize: '11px', fontWeight: 500, color: '#22C55E' }}>{stat.change}</div>
          </div>
        ))}
      </div>

      {/* Rule 1: Decoupled Tab, Search & Filter hanging cleanly above table card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Table Title - NO bottom underline per Figma Image 7 */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '14.5px',
              fontWeight: 600,
              color: '#F5C842',
            }}
          >
            Box Models ({filteredVideos.length})
          </span>
        </div>

        {/* Right Search & Filter buttons - Rule 6 Natural Transparent Background */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              width: '230px',
            }}
          >
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '38px',
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '8px',
                padding: '0 34px 0 12px',
                fontSize: '13px',
                color: textColor,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <Search
              size={14}
              color={subtextColor}
              style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }}
            />
          </div>

          <button
            type="button"
            onClick={() => setFilterModalOpen(true)}
            style={{
              height: '38px',
              padding: '0 14px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              color: textColor,
              fontSize: '13px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <Filter size={14} color={subtextColor} />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Rule 1 & Rule 6 & Rule 9: Decoupled Table Container, transparent bg, overflow: visible */}
      <div
        style={{
          width: '100%',
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          borderRadius: '16px',
          overflow: 'visible',
          boxSizing: 'border-box',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '12.5px',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: `1px solid ${borderColor}`,
                color: subtextColor,
                fontSize: '11.5px',
                fontWeight: 500,
              }}
            >
              <th style={{ padding: '14px 20px', fontWeight: 500 }}>Video</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>Uploaded by</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>App</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>Visibility</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>Views</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>Engagement rate</th>
              <th style={{ padding: '14px 16px', fontWeight: 500 }}>Last viewed</th>
              <th style={{ padding: '14px 20px', fontWeight: 500, textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredVideos.map((video, index) => {
              const isLast = index === filteredVideos.length - 1;
              const isNearBottom = index >= filteredVideos.length - 2;
              const isMenuOpen = actionMenuOpenId === video.id;

              return (
                <tr
                  key={video.id}
                  style={{
                    borderBottom: isLast ? 'none' : `1px solid ${borderColor}`,
                    color: textColor,
                    transition: 'background-color 0.15s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F9FAFB' : 'rgba(255, 255, 255, 0.02)')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {/* Video Thumbnail + Title + Description (matching Figma Image 7) */}
                  <td style={{ padding: '15px 20px', maxWidth: '280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          flexShrink: 0,
                        }}
                      />

                      <div style={{ overflow: 'hidden', minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {video.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: subtextColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                          {video.description}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Uploaded by (NO avatar, underlined name + timestamp underneath matching Figma Image 7) */}
                  <td style={{ padding: '15px 16px', whiteSpace: 'nowrap' }}>
                    <div style={{ fontWeight: 500, color: textColor, textDecoration: 'underline' }}>
                      {video.uploaderName}
                    </div>
                    <div style={{ fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
                      {video.uploadedAt}
                    </div>
                  </td>

                  {/* App: Plain comma-separated text ONLY, NO badges (Figma Image 7) */}
                  <td style={{ padding: '15px 16px', color: textColor, maxWidth: '170px' }}>
                    <span>{video.apps.join(', ')}</span>
                  </td>

                  {/* Visibility Toggle (Yellow pill with white thumb matching Figma Image 7) */}
                  <td style={{ padding: '15px 16px' }}>
                    <div
                      onClick={() => handleToggleVisibility(video.id)}
                      style={{
                        width: '38px',
                        height: '22px',
                        borderRadius: '11px',
                        backgroundColor: video.visibility ? '#F5C842' : (isLightMode ? '#E5E7EB' : '#27272A'),
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <div
                        style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          backgroundColor: '#FFFFFF',
                          position: 'absolute',
                          top: '3px',
                          left: video.visibility ? '19px' : '3px',
                          transition: 'left 0.2s',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
                        }}
                      />
                    </div>
                  </td>

                  {/* Views */}
                  <td style={{ padding: '15px 16px', fontWeight: 500 }}>
                    {video.views.toLocaleString()}
                  </td>

                  {/* Engagement rate */}
                  <td style={{ padding: '15px 16px', fontWeight: 500 }}>
                    {video.engagementRate}
                  </td>

                  {/* Last viewed */}
                  <td style={{ padding: '15px 16px', color: textColor, whiteSpace: 'nowrap' }}>
                    {video.lastViewed}
                  </td>

                  {/* Action 3-dots Menu - Rule 9 upward positioning on bottom rows */}
                  <td style={{ padding: '15px 20px', textAlign: 'right', position: 'relative' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionMenuOpenId(isMenuOpen ? null : video.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: subtextColor,
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: '6px',
                      }}
                    >
                      <MoreVertical size={16} />
                    </button>

                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: 'absolute',
                          right: '20px',
                          top: isNearBottom ? 'auto' : '42px',
                          bottom: isNearBottom ? '32px' : 'auto',
                          zIndex: 50,
                          width: '140px',
                          backgroundColor: dropdownBg,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '10px',
                          padding: '6px',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActionMenuOpenId(null);
                            router.push(`/tutorials/${video.id}/edit`);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            width: '100%',
                            padding: '8px 10px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '6px',
                            color: textColor,
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : 'rgba(255, 255, 255, 0.08)')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Edit2 size={14} color={subtextColor} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActionMenuOpenId(null);
                            setVideoToDelete(video);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            width: '100%',
                            padding: '8px 10px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#EF4444',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#FEE2E2' : 'rgba(239, 68, 68, 0.1)')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Trash2 size={14} color="#EF4444" />
                          <span>Delete</span>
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

      {/* Rule 1: Decoupled Pagination directly under table card, chevron buttons RIGHT NEXT to count */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '16px',
          padding: '2px 0',
          color: subtextColor,
          fontSize: '12.5px',
        }}
      >
        <span>1 - {filteredVideos.length} of {filteredVideos.length}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            disabled
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: subtextColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'not-allowed',
              opacity: 0.5,
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            disabled
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`,
              color: subtextColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'not-allowed',
              opacity: 0.5,
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Modals & Toast */}
      <TutorialFilterModal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        onApplyFilters={(filters) => setAppliedFilters(filters)}
        isLightMode={isLightMode}
      />

      <DeleteTutorialModal
        isOpen={!!videoToDelete}
        onClose={() => setVideoToDelete(null)}
        onConfirm={handleConfirmDelete}
        tutorialTitle={videoToDelete?.title}
        isLightMode={isLightMode}
      />

      <TutorialDeletedToast
        isOpen={showDeleteToast}
        onClose={() => setShowDeleteToast(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
