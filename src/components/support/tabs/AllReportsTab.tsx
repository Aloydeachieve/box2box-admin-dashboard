'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { ReportsFilterState } from '../modals/ReportsFilterModal';

export interface ReportItem {
  id: string;
  reportId: string;
  reporterName: string;
  reporterEmail: string;
  reporterAvatar: string;
  reportTitle: string;
  reportDesc: string;
  reportThumb?: string;
  category: 'Payment' | 'Theft' | 'Parcel mishandling' | 'Cleanliness';
  admin: string;
  status: 'Pending' | 'In progress' | 'Resolved';
  severity: 'High' | 'Medium' | 'Low';
  date: string;
}

interface AllReportsTabProps {
  searchQuery: string;
  filters: ReportsFilterState;
  onOpenEscalate: (reportId: string) => void;
  onOpenResolve: (reportId: string) => void;
  isLightMode?: boolean;
}

export const AllReportsTab: React.FC<AllReportsTabProps> = ({
  searchQuery,
  filters,
  onOpenEscalate,
  onOpenResolve,
  isLightMode = false,
}) => {
  const router = useRouter();
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#141416';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent'; // Rule 6 natural dark background

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const mockReports: ReportItem[] = [
    {
      id: 'rep-1',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishan..',
      reportDesc: 'I received my package in a ver...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Payment',
      admin: 'Zainab Ayoola',
      status: 'Pending',
      severity: 'High',
      date: 'Jun 12, 2025 | 11:15 AM',
    },
    {
      id: 'rep-2',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishan..',
      reportDesc: 'I received my package in a ver...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Theft',
      admin: 'Zainab Ayoola',
      status: 'Pending',
      severity: 'High',
      date: 'Jun 12, 2025 | 11:15 AM',
    },
    {
      id: 'rep-3',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishan..',
      reportDesc: 'I received my package in a ver...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Parcel mishandling',
      admin: 'Zainab Ayoola',
      status: 'In progress',
      severity: 'Medium',
      date: 'Jun 12, 2025 | 11:15 AM',
    },
    {
      id: 'rep-4',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'Box was so unclean',
      reportDesc: 'This box was so unhygienic and...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Cleanliness',
      admin: 'Zainab Ayoola',
      status: 'Resolved',
      severity: 'Low',
      date: 'Jun 12, 2025 | 11:15 AM',
    },
  ];

  // Filtering
  const filtered = mockReports.filter((rep) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        rep.reportId.toLowerCase().includes(q) ||
        rep.reporterName.toLowerCase().includes(q) ||
        rep.reporterEmail.toLowerCase().includes(q) ||
        rep.reportTitle.toLowerCase().includes(q) ||
        rep.category.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (!filters.severity.includes('All') && !filters.severity.includes(rep.severity)) {
      return false;
    }
    if (!filters.status.includes('All') && !filters.status.includes(rep.status)) {
      return false;
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      {/* Table Card Container (Rule 1 & Rule 9 overflow visible) */}
      <div
        style={{
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          overflow: 'visible', // Rule 9: Prevent clipping of action dropdowns
        }}
      >
        <div style={{ width: '100%', overflow: 'visible' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Report ID</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Reporter</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Report</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Category</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Admin</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Status</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Severity</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Date</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => {
                const isNearBottom = idx >= filtered.length - 2;
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: idx === filtered.length - 1 ? 'none' : `1px solid ${borderColor}`,
                      transition: 'background-color 0.15s',
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = isLightMode
                        ? '#F9FAFB'
                        : 'rgba(255, 255, 255, 0.02)')
                    }
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Report ID */}
                    <td style={{ padding: '14px 20px', color: textColor, fontWeight: 600, whiteSpace: 'nowrap' }}>
                      <span
                        onClick={() => router.push(`/support/reports/${item.reportId}?category=${encodeURIComponent(item.category)}`)}
                        style={{ cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        {item.reportId}
                      </span>
                    </td>

                    {/* Reporter */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={item.reporterAvatar}
                          alt={item.reporterName}
                          style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span
                            onClick={() => router.push('/users/1')}
                            style={{ fontWeight: 600, color: textColor, fontSize: '12.5px', whiteSpace: 'nowrap', cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {item.reporterName}
                          </span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>
                            {item.reporterEmail}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Report */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {item.reportThumb && (
                          <img
                            src={item.reportThumb}
                            alt="thumb"
                            style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: textColor, fontSize: '12.5px', whiteSpace: 'nowrap' }}>
                            {item.reportTitle}
                          </span>
                          <span style={{ fontSize: '11px', color: subtextColor }}>
                            {item.reportDesc}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '14px 20px', color: textColor, whiteSpace: 'nowrap' }}>
                      {item.category}
                    </td>

                    {/* Admin */}
                    <td style={{ padding: '14px 20px', color: textColor, whiteSpace: 'nowrap' }}>
                      {item.admin}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          display: 'inline-block',
                          whiteSpace: 'nowrap',
                          color:
                            (item.status as string) === 'Resolved'
                              ? '#22C55E'
                              : (item.status as string) === 'In progress'
                              ? '#F59E0B'
                              : '#71717A',
                          backgroundColor:
                            (item.status as string) === 'Resolved'
                              ? 'rgba(34, 197, 94, 0.15)'
                              : (item.status as string) === 'In progress'
                              ? 'rgba(245, 158, 11, 0.15)'
                              : 'rgba(113, 113, 122, 0.15)',
                        }}
                      >
                        {item.status}
                      </span>
                    </td>

                    {/* Severity */}
                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          display: 'inline-block',
                          whiteSpace: 'nowrap',
                          color:
                            (item.severity as string) === 'Critical'
                              ? '#DC2626'
                              : (item.severity as string) === 'High'
                              ? '#EF4444'
                              : (item.severity as string) === 'Medium'
                              ? '#F59E0B'
                              : '#10B981',
                          backgroundColor:
                            (item.severity as string) === 'Critical'
                              ? 'rgba(220, 38, 38, 0.15)'
                              : (item.severity as string) === 'High'
                              ? 'rgba(239, 68, 68, 0.15)'
                              : (item.severity as string) === 'Medium'
                              ? 'rgba(245, 158, 11, 0.15)'
                              : 'rgba(16, 185, 129, 0.15)',
                        }}
                      >
                        {item.severity}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '14px 20px', color: subtextColor, fontSize: '12px', whiteSpace: 'nowrap' }}>
                      {item.date}
                    </td>

                    {/* Action 3-dots */}
                    <td style={{ padding: '14px 20px', textAlign: 'right', position: 'relative' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDropdown(activeDropdown === item.id ? null : item.id);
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

                      {/* Dropdown Menu (Rule 9: Table Action Dropdown Positioning) */}
                      {activeDropdown === item.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            position: 'absolute',
                            right: '20px',
                            top: isNearBottom ? 'auto' : '36px',
                            bottom: isNearBottom ? '32px' : 'auto',
                            width: '130px',
                            backgroundColor: dropdownBg,
                            borderRadius: '10px',
                            border: `1px solid ${borderColor}`,
                            padding: '6px',
                            zIndex: 60,
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            textAlign: 'left',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDropdown(null);
                              router.push(`/support/reports/${item.reportId}?category=${encodeURIComponent(item.category)}`);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: '8px 10px',
                              textAlign: 'left',
                              color: textColor,
                              fontSize: '12.5px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              borderRadius: '6px',
                            }}
                            onMouseOver={(e) =>
                              (e.currentTarget.style.backgroundColor = isLightMode
                                ? '#F3F4F6'
                                : 'rgba(255, 255, 255, 0.05)')
                            }
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDropdown(null);
                              onOpenEscalate(item.reportId);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: '8px 10px',
                              textAlign: 'left',
                              color: textColor,
                              fontSize: '12.5px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              borderRadius: '6px',
                            }}
                            onMouseOver={(e) =>
                              (e.currentTarget.style.backgroundColor = isLightMode
                                ? '#F3F4F6'
                                : 'rgba(255, 255, 255, 0.05)')
                            }
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            Escalate
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDropdown(null);
                              onOpenResolve(item.reportId);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: '8px 10px',
                              textAlign: 'left',
                              color: textColor,
                              fontSize: '12.5px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              borderRadius: '6px',
                            }}
                            onMouseOver={(e) =>
                              (e.currentTarget.style.backgroundColor = isLightMode
                                ? '#F3F4F6'
                                : 'rgba(255, 255, 255, 0.05)')
                            }
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          >
                            Resolve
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

      {/* Decoupled Pagination (Rule 1) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '12px',
          fontSize: '12px',
          color: subtextColor,
          marginTop: '4px',
        }}
      >
        <span>1 - 100 of 5,000,045</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: subtextColor,
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: textColor,
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
