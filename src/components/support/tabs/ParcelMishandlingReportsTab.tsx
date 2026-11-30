'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { ReportsFilterState } from '../modals/ReportsFilterModal';

interface ParcelMishandlingReportsTabProps {
  searchQuery: string;
  filters: ReportsFilterState;
  onOpenEscalate: (reportId: string) => void;
  onOpenResolve: (reportId: string) => void;
  isLightMode?: boolean;
}

export const ParcelMishandlingReportsTab: React.FC<ParcelMishandlingReportsTabProps> = ({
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

  // Sub-stat cards matching Figma Image 2
  const subStats = [
    { label: 'Total Reports', value: '80,000', change: '+12% today' },
    { label: 'Pending Reports', value: '7,935', change: '+12% today' },
    { label: 'Resolved Reports', value: '2,050', change: '+4% today' },
    { label: 'Escalated Reports', value: '72', change: '+2% today' },
    { label: 'Avg. Resolution time', value: '12hrs', change: '+2% today' },
  ];

  const mockMishandlingReports = [
    {
      id: 'mishandle-1',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishandled',
      reportDesc: 'I received my package in a very rough state...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Parcel mishandling' as const,
      admin: 'Zainab Ayoola',
      resolutionTime: '35h:15m:12s',
      status: 'Pending' as const,
      severity: 'High' as const,
      date: 'Jun 12, 2025 | 11:15 AM',
    },
    {
      id: 'mishandle-2',
      reportId: '123456',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishandled',
      reportDesc: 'I received my package in a very rough state...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Parcel mishandling' as const,
      admin: 'Zainab Ayoola',
      resolutionTime: '35h:15m:12s',
      status: 'Pending' as const,
      severity: 'High' as const,
      date: 'Jun 12, 2025 | 11:15 AM',
    },
    {
      id: 'mishandle-3',
      reportId: '123466',
      reporterName: 'Akuagwuagwu Mmerichukwu',
      reporterEmail: 'ae@gmail.com',
      reporterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      reportTitle: 'My package was mishandled',
      reportDesc: 'I received my package in a very rough state...',
      reportThumb: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=80&auto=format&fit=crop&q=80',
      category: 'Parcel mishandling' as const,
      admin: 'Zainab Ayoola',
      resolutionTime: '35h:15m:12s',
      status: 'In progress' as const,
      severity: 'Medium' as const,
      date: 'Jun 12, 2025 | 11:15 AM',
    },
  ];

  const filtered = mockMishandlingReports.filter((rep) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        rep.reportId.toLowerCase().includes(q) ||
        rep.reporterName.toLowerCase().includes(q) ||
        rep.reporterEmail.toLowerCase().includes(q) ||
        rep.reportTitle.toLowerCase().includes(q);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(113, 113, 122, 0.15)',
              color: '#71717A',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Pending
          </span>
        );
      case 'In progress':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(245, 200, 66, 0.15)',
              color: '#F5C842',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            In progress
          </span>
        );
      case 'Resolved':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Resolved
          </span>
        );
      default:
        return <span style={{ fontSize: '11.5px', color: subtextColor }}>{status}</span>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(220, 38, 38, 0.15)',
              color: '#DC2626',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Critical
          </span>
        );
      case 'High':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            High
          </span>
        );
      case 'Medium':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Medium
          </span>
        );
      case 'Low':
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
              display: 'inline-block',
              whiteSpace: 'nowrap',
            }}
          >
            Low
          </span>
        );
      default:
        return <span style={{ fontSize: '11.5px', color: subtextColor }}>{severity}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* 1. Sub-stat Cards Row matching Figma Image 2 */}
      <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '14px',
                width: '100%',
              }}
            >
              {subStats.map((stat, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px 18px',
                    borderRadius: '12px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: cardBg,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: subtextColor, fontWeight: 500 }}>
                    {stat.label}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: textColor }}>
                      {stat.value}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 600 }}>
                    {stat.change}
                  </span>
                </div>
              ))}
            </div>

      {/* 2. Decoupled Table Container (Rule 1) */}
      <div
        style={{
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          overflow: 'visible', // Rule 9
        }}
      >
        <div style={{ width: '100%', overflow: 'visible' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderColor}` }}>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Report ID</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Reporter</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Report</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Admin</th>
                <th style={{ padding: '14px 20px', color: subtextColor, fontWeight: 500, fontSize: '12px' }}>Resolution time</th>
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
                        onClick={() => router.push(`/support/reports/${item.reportId}?category=Parcel%20mishandling`)}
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
                          <span style={{ fontSize: '11px', color: subtextColor, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.reportDesc}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Admin */}
                    <td style={{ padding: '14px 20px', color: textColor, fontSize: '12.5px' }}>
                      {item.admin}
                    </td>

                    {/* Resolution time */}
                    <td style={{ padding: '14px 20px', color: textColor, fontSize: '12.5px', fontFamily: 'monospace' }}>
                      {item.resolutionTime}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 20px' }}>
                      {getStatusBadge(item.status as string)}
                    </td>

                    {/* Severity */}
                    <td style={{ padding: '14px 20px' }}>
                      {getSeverityBadge(item.severity as string)}
                    </td>

                    {/* Date */}
                    <td style={{ padding: '14px 20px', color: subtextColor, fontSize: '12px', whiteSpace: 'nowrap' }}>
                      {item.date}
                    </td>

                    {/* Action */}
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
                          borderRadius: '4px',
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>

                      {/* Dropdown Menu (Rule 9) */}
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
                              router.push(`/support/reports/${item.reportId}?category=Parcel%20mishandling`);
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
