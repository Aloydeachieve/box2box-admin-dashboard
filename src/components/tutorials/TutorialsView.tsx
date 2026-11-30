'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  MoreVertical,
  Plus,
  Play,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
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
  uploaderAvatar: string;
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
    title: 'How to use Bpts',
    description: 'Learn how points work, how to earn them, and where to redeem them.',
    thumbnail: '/image/transaction-successful.svg',
    uploaderName: 'Aku Cynthia',
    uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
    apps: ['Customer', 'Owner'],
    visibility: true,
    views: 24500,
    engagementRate: '74%',
    lastViewed: '2 hrs ago',
    duration: '2 - 5 mins',
  },
  {
    id: '2',
    title: 'Box deposit guide',
    description: 'Step-by-step instructions for placing items into secure Box lockers.',
    thumbnail: '/image/transaction-successful.svg',
    uploaderName: 'Aku Cynthia',
    uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
    apps: ['Customer', 'Rider'],
    visibility: true,
    views: 18200,
    engagementRate: '68%',
    lastViewed: '5 hrs ago',
    duration: 'Under 2 mins',
  },
  {
    id: '3',
    title: 'Unlocking tutorial',
    description: 'Quick walkthrough on using Bluetooth & QR code scanning to unlock.',
    thumbnail: '/image/transaction-successful.svg',
    uploaderName: 'Admin',
    uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
    apps: ['Owner'],
    visibility: false,
    views: 9400,
    engagementRate: '61%',
    lastViewed: 'Yesterday',
    duration: '2 - 5 mins',
  },
];

interface TutorialsViewProps {
  isLightMode?: boolean;
}

export const TutorialsView: React.FC<TutorialsViewProps> = ({ isLightMode = false }) => {
  const router = useRouter();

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

  // Toggle visibility
  const handleToggleVisibility = (id: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, visibility: !v.visibility } : v))
    );
  };

  // Confirm delete
  const handleConfirmDelete = () => {
    if (!videoToDelete) return;
    setVideos((prev) => prev.filter((v) => v.id !== videoToDelete.id));
    setVideoToDelete(null);
    setShowDeleteToast(true);
  };

  // Filter logic
  const filteredVideos = videos.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesApp =
      appliedFilters.app === 'All' ||
      v.apps.some((a) => a.toLowerCase().includes(appliedFilters.app.toLowerCase().replace(' app', '')));

    const matchesDuration =
      appliedFilters.duration === 'All' || v.duration === appliedFilters.duration;

    return matchesSearch && matchesApp && matchesDuration;
  });

  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        padding: '24px 32px',
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: isLightMode ? '#F9FAFB' : '#0B0B0C',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* Top Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: textColor, margin: '0 0 4px 0' }}>
            Manage tutorials
          </h1>
          <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
            Upload, manage and monitor tutorial videos
          </p>
        </div>

        {/* Upload video yellow button with pulsing badge */}
        <button
          type="button"
          onClick={() => router.push('/tutorials/new')}
          style={{
            height: '42px',
            padding: '0 20px',
            backgroundColor: '#F5C842',
            border: 'none',
            borderRadius: '10px',
            color: '#000000',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(245, 200, 66, 0.2)',
          }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Upload video</span>
          <Box2BoxPulsingBadge size={14} inverted={false} />
        </button>
      </div>

      {/* 6 Stat Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>Total Videos</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>24</div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>User Engagement</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>1,250</div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>Engagement rate</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>68%</div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>Customer App Videos</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>12</div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>Owner App Videos</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>8</div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12px', color: subtextColor, marginBottom: '6px' }}>Rider App Videos</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>4</div>
        </div>
      </div>

      {/* Rule 1: Decoupled Tab, Search & Filter hanging cleanly above the table card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Table Title / Tab */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 0',
              fontSize: '15px',
              fontWeight: 600,
              color: '#F5C842',
              borderBottom: '2px solid #F5C842',
              cursor: 'pointer',
            }}
          >
            Box Models ({filteredVideos.length})
          </button>
        </div>

        {/* Right Search & Filter button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              width: '260px',
            }}
          >
            <Search
              size={15}
              color={subtextColor}
              style={{ position: 'absolute', left: '12px' }}
            />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '38px',
                backgroundColor: isLightMode ? '#FFFFFF' : '#141416',
                border: `1px solid ${borderColor}`,
                borderRadius: '8px',
                padding: '0 12px 0 36px',
                fontSize: '13px',
                color: textColor,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setFilterModalOpen(true)}
            style={{
              height: '38px',
              padding: '0 14px',
              backgroundColor: isLightMode ? '#FFFFFF' : '#141416',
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

      {/* Rule 1: Decoupled Table Container exclusively enclosing rows, overflow: visible */}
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
            fontSize: '13px',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: `1px solid ${borderColor}`,
                color: subtextColor,
                fontSize: '12px',
                fontWeight: 500,
              }}
            >
              <th style={{ padding: '16px 20px', fontWeight: 500 }}>Video</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>Uploaded by</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>App</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>Visibility</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>Views</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>Engagement rate</th>
              <th style={{ padding: '16px 16px', fontWeight: 500 }}>Last viewed</th>
              <th style={{ padding: '16px 20px', fontWeight: 500, textAlign: 'right' }}>Action</th>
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
                  {/* Video Thumbnail + Title + Description */}
                  <td style={{ padding: '16px 20px', maxWidth: '280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '56px',
                          height: '42px',
                          borderRadius: '8px',
                          backgroundColor: '#1E293B',
                          position: 'relative',
                          overflow: 'hidden',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                          }}
                        >
                          <Play size={10} fill="#FFFFFF" />
                        </div>
                      </div>

                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontWeight: 600, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {video.title}
                        </div>
                        <div style={{ fontSize: '12px', color: subtextColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {video.description}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Uploaded by */}
                  <td style={{ padding: '16px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img
                        src={video.uploaderAvatar}
                        alt={video.uploaderName}
                        style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span style={{ fontWeight: 500 }}>{video.uploaderName}</span>
                    </div>
                  </td>

                  {/* App badges */}
                  <td style={{ padding: '16px 16px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {video.apps.map((a) => (
                        <span
                          key={a}
                          style={{
                            fontSize: '11px',
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: '6px',
                            backgroundColor: isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)',
                            color: textColor,
                          }}
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Visibility Toggle */}
                  <td style={{ padding: '16px 16px' }}>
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
                          backgroundColor: video.visibility ? '#000000' : '#FFFFFF',
                          position: 'absolute',
                          top: '3px',
                          left: video.visibility ? '19px' : '3px',
                          transition: 'left 0.2s',
                        }}
                      />
                    </div>
                  </td>

                  {/* Views */}
                  <td style={{ padding: '16px 16px', fontWeight: 500 }}>
                    {video.views.toLocaleString()}
                  </td>

                  {/* Engagement rate */}
                  <td style={{ padding: '16px 16px', color: '#10B981', fontWeight: 600 }}>
                    {video.engagementRate}
                  </td>

                  {/* Last viewed */}
                  <td style={{ padding: '16px 16px', color: subtextColor }}>
                    {video.lastViewed}
                  </td>

                  {/* Action 3-dots Menu - Rule 9 upward positioning on bottom rows */}
                  <td style={{ padding: '16px 20px', textAlign: 'right', position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setActionMenuOpenId(isMenuOpen ? null : video.id)}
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
                        style={{
                          position: 'absolute',
                          right: '20px',
                          top: isNearBottom ? 'auto' : '42px',
                          bottom: isNearBottom ? '32px' : 'auto',
                          zIndex: 50,
                          width: '140px',
                          backgroundColor: cardBg,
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

      {/* Rule 1: Decoupled Pagination directly under table card on page background */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 0',
          color: subtextColor,
          fontSize: '13px',
        }}
      >
        <span>1 - {filteredVideos.length} of {filteredVideos.length}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            disabled
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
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
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            disabled
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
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
            <ChevronRight size={16} />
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
