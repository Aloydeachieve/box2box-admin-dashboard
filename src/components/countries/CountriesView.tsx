'use client';

import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { NewCountryModal } from './modals/NewCountryModal';
import { CountryFlag } from './CountryFlag';

interface ServiceCountry {
  id: string;
  name: string;
  users: number;
  share: string;
  addedBy: string;
  addedAt: string;
  serviceStatus: boolean;
  allowIntake: boolean;
}

const INITIAL_COUNTRIES: ServiceCountry[] = [
  {
    id: 'cnt-1',
    name: 'Nigeria',
    users: 124500,
    share: '56%',
    addedBy: 'Aku Cynthia',
    addedAt: 'Jun 12, 2024 | 11:15 AM',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-2',
    name: 'Algeria',
    users: 45200,
    share: '20%',
    addedBy: 'Stephanie',
    addedAt: 'Jun 12, 2024 | 11:15 AM',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-3',
    name: 'Ghana',
    users: 28100,
    share: '13%',
    addedBy: 'Aku Cynthia',
    addedAt: 'Jun 12, 2024 | 11:15 AM',
    serviceStatus: true,
    allowIntake: false,
  },
  {
    id: 'cnt-4',
    name: 'Kenya',
    users: 14900,
    share: '7%',
    addedBy: 'Admin',
    addedAt: 'Jun 12, 2024 | 11:15 AM',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-5',
    name: 'United Kingdom',
    users: 6300,
    share: '3%',
    addedBy: 'Aku Cynthia',
    addedAt: 'Jun 12, 2024 | 11:15 AM',
    serviceStatus: false,
    allowIntake: false,
  },
];

interface CountriesViewProps {
  isLightMode?: boolean;
}

export const CountriesView: React.FC<CountriesViewProps> = ({ isLightMode: propLightMode }) => {
  const adminContext = useAdmin();
  const isLightMode = propLightMode ?? adminContext.isLightMode;

  const [countries, setCountries] = useState<ServiceCountry[]>(INITIAL_COUNTRIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const handleToggleServiceStatus = (id: string) => {
    setCountries((prev) =>
      prev.map((c) => (c.id === id ? { ...c, serviceStatus: !c.serviceStatus } : c))
    );
  };

  const handleToggleAllowIntake = (id: string) => {
    setCountries((prev) =>
      prev.map((c) => (c.id === id ? { ...c, allowIntake: !c.allowIntake } : c))
    );
  };

  const handleAddCountries = (newItems: { name: string }[]) => {
    const created: ServiceCountry[] = newItems.map((item, idx) => ({
      id: `cnt-${Date.now()}-${idx}`,
      name: item.name,
      users: 0,
      share: '0%',
      addedBy: 'Aku Cynthia',
      addedAt: 'Nov 30, 2026 | 11:15 AM',
      serviceStatus: true,
      allowIntake: true,
    }));
    setCountries((prev) => [...prev, ...created]);
  };

  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Rule 6: Zero Extra Contrast & Natural Background
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';

  return (
    <div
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
      {/* Top Header Row matching Figma Image 5: Left title/subtitle + Right New country button & Search side by side */}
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
            Service countries
          </h1>
          <p style={{ fontSize: '12.5px', color: subtextColor, margin: 0 }}>
            Add and manage serviced countries
          </p>
        </div>

        {/* Right Controls: New country button (no '+' sign) + Search Bar side by side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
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
            <span>New country</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>

          {/* Search input directly beside New country button, transparent background per Rule 6 */}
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
                height: '40px',
                backgroundColor: cardBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '8px',
                padding: '0 36px 0 14px',
                fontSize: '13px',
                color: textColor,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <Search
              size={15}
              color={subtextColor}
              style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* Rule 1 & Rule 6: Decoupled Table Container with natural transparent background */}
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
              <th style={{ padding: '15px 24px', fontWeight: 500 }}>Country</th>
              <th style={{ padding: '15px 20px', fontWeight: 500 }}>Users</th>
              <th style={{ padding: '15px 20px', fontWeight: 500 }}>Share of Total users</th>
              <th style={{ padding: '15px 20px', fontWeight: 500 }}>Added by</th>
              <th style={{ padding: '15px 20px', fontWeight: 500 }}>Service status</th>
              <th style={{ padding: '15px 24px', fontWeight: 500 }}>Allow new intake</th>
            </tr>
          </thead>
          <tbody>
            {filteredCountries.map((c, index) => {
              const isLast = index === filteredCountries.length - 1;
              return (
                <tr
                  key={c.id}
                  style={{
                    borderBottom: isLast ? 'none' : `1px solid ${borderColor}`,
                    color: textColor,
                    transition: 'background-color 0.15s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F9FAFB' : 'rgba(255, 255, 255, 0.02)')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {/* Country (actual circular SVG flag + name) */}
                  <td style={{ padding: '16px 24px', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CountryFlag country={c.name} size={24} />
                      <span>{c.name}</span>
                    </div>
                  </td>

                  {/* Users */}
                  <td style={{ padding: '16px 20px', color: textColor, fontWeight: 500 }}>
                    {c.users.toLocaleString()}
                  </td>

                  {/* Share of Total users */}
                  <td style={{ padding: '16px 20px', color: textColor, fontWeight: 500 }}>
                    {c.share}
                  </td>

                  {/* Added by + timestamp underneath (Figma Image 5) */}
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ color: textColor, fontWeight: 500 }}>{c.addedBy}</div>
                    <div style={{ fontSize: '11px', color: subtextColor, marginTop: '2px' }}>
                      {c.addedAt}
                    </div>
                  </td>

                  {/* Service status toggle (yellow pill with white circle thumb) */}
                  <td style={{ padding: '16px 20px' }}>
                    <div
                      onClick={() => handleToggleServiceStatus(c.id)}
                      style={{
                        width: '38px',
                        height: '22px',
                        borderRadius: '11px',
                        backgroundColor: c.serviceStatus ? '#F5C842' : (isLightMode ? '#E5E7EB' : '#27272A'),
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
                          left: c.serviceStatus ? '19px' : '3px',
                          transition: 'left 0.2s',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
                        }}
                      />
                    </div>
                  </td>

                  {/* Allow new intake toggle (yellow pill with white circle thumb) */}
                  <td style={{ padding: '16px 24px' }}>
                    <div
                      onClick={() => handleToggleAllowIntake(c.id)}
                      style={{
                        width: '38px',
                        height: '22px',
                        borderRadius: '11px',
                        backgroundColor: c.allowIntake ? '#F5C842' : (isLightMode ? '#E5E7EB' : '#27272A'),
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
                          left: c.allowIntake ? '19px' : '3px',
                          transition: 'left 0.2s',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
                        }}
                      />
                    </div>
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
        <span>1 - {filteredCountries.length} of {filteredCountries.length}</span>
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

      {/* New Country Modal */}
      <NewCountryModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        onAddCountry={handleAddCountries}
        isLightMode={isLightMode}
      />
    </div>
  );
};
