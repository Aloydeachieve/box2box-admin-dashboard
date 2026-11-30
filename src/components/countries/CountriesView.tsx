'use client';

import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { NewCountryModal } from './modals/NewCountryModal';

interface ServiceCountry {
  id: string;
  name: string;
  flag: string;
  users: number;
  share: string;
  addedBy: string;
  serviceStatus: boolean;
  allowIntake: boolean;
}

const INITIAL_COUNTRIES: ServiceCountry[] = [
  {
    id: 'cnt-1',
    name: 'Nigeria',
    flag: '🇳🇬',
    users: 124500,
    share: '56%',
    addedBy: 'Aku Cynthia',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-2',
    name: 'Ghana',
    flag: '🇬🇭',
    users: 45200,
    share: '20%',
    addedBy: 'Stephanie',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-3',
    name: 'Kenya',
    flag: '🇰🇪',
    users: 28100,
    share: '13%',
    addedBy: 'Aku Cynthia',
    serviceStatus: true,
    allowIntake: false,
  },
  {
    id: 'cnt-4',
    name: 'South Africa',
    flag: '🇿🇦',
    users: 14900,
    share: '7%',
    addedBy: 'Admin',
    serviceStatus: true,
    allowIntake: true,
  },
  {
    id: 'cnt-5',
    name: 'United Kingdom',
    flag: '🇬🇧',
    users: 6300,
    share: '3%',
    addedBy: 'Aku Cynthia',
    serviceStatus: false,
    allowIntake: false,
  },
];

interface CountriesViewProps {
  isLightMode?: boolean;
}

export const CountriesView: React.FC<CountriesViewProps> = ({ isLightMode = false }) => {
  const [countries, setCountries] = useState<ServiceCountry[]>(INITIAL_COUNTRIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  // Toggle handlers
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

  const handleAddCountries = (newItems: { name: string; flag: string }[]) => {
    const created: ServiceCountry[] = newItems.map((item, idx) => ({
      id: `cnt-${Date.now()}-${idx}`,
      name: item.name,
      flag: item.flag,
      users: 0,
      share: '0%',
      addedBy: 'Aku Cynthia',
      serviceStatus: true,
      allowIntake: true,
    }));
    setCountries((prev) => [...prev, ...created]);
  };

  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            Service countries
          </h1>
          <p style={{ fontSize: '13px', color: subtextColor, margin: 0 }}>
            Add and manage serviced countries
          </p>
        </div>

        {/* + New Country Button */}
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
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
          <span>New country</span>
          <Box2BoxPulsingBadge size={14} inverted={false} />
        </button>
      </div>

      {/* Rule 1: Decoupled Search hanging cleanly above table card directly on page background */}
      <div style={{ maxWidth: '320px', width: '100%' }}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Search
            size={16}
            color={subtextColor}
            style={{ position: 'absolute', left: '14px' }}
          />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              height: '40px',
              backgroundColor: isLightMode ? '#FFFFFF' : '#141416',
              border: `1px solid ${borderColor}`,
              borderRadius: '10px',
              padding: '0 14px 0 40px',
              fontSize: '13px',
              color: textColor,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Rule 1: Decoupled Table Container exclusively enclosing rows */}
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
              <th style={{ padding: '16px 24px', fontWeight: 500 }}>Country</th>
              <th style={{ padding: '16px 20px', fontWeight: 500 }}>Users</th>
              <th style={{ padding: '16px 20px', fontWeight: 500 }}>Share of Total users</th>
              <th style={{ padding: '16px 20px', fontWeight: 500 }}>Added by</th>
              <th style={{ padding: '16px 20px', fontWeight: 500 }}>Service status</th>
              <th style={{ padding: '16px 24px', fontWeight: 500 }}>Allow new intake</th>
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
                  {/* Country (flag + name) */}
                  <td style={{ padding: '18px 24px', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>{c.flag}</span>
                      <span>{c.name}</span>
                    </div>
                  </td>

                  {/* Users */}
                  <td style={{ padding: '18px 20px', color: textColor, fontWeight: 500 }}>
                    {c.users.toLocaleString()}
                  </td>

                  {/* Share of Total users */}
                  <td style={{ padding: '18px 20px', color: subtextColor }}>
                    {c.share}
                  </td>

                  {/* Added by */}
                  <td style={{ padding: '18px 20px', color: textColor, fontWeight: 500 }}>
                    {c.addedBy}
                  </td>

                  {/* Service status toggle */}
                  <td style={{ padding: '18px 20px' }}>
                    <div
                      onClick={() => handleToggleServiceStatus(c.id)}
                      style={{
                        width: '42px',
                        height: '24px',
                        borderRadius: '12px',
                        backgroundColor: c.serviceStatus ? '#F5C842' : (isLightMode ? '#E5E7EB' : '#27272A'),
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          backgroundColor: c.serviceStatus ? '#000000' : '#FFFFFF',
                          position: 'absolute',
                          top: '3px',
                          left: c.serviceStatus ? '21px' : '3px',
                          transition: 'left 0.2s',
                        }}
                      />
                    </div>
                  </td>

                  {/* Allow new intake toggle */}
                  <td style={{ padding: '18px 24px' }}>
                    <div
                      onClick={() => handleToggleAllowIntake(c.id)}
                      style={{
                        width: '42px',
                        height: '24px',
                        borderRadius: '12px',
                        backgroundColor: c.allowIntake ? '#F5C842' : (isLightMode ? '#E5E7EB' : '#27272A'),
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          backgroundColor: c.allowIntake ? '#000000' : '#FFFFFF',
                          position: 'absolute',
                          top: '3px',
                          left: c.allowIntake ? '21px' : '3px',
                          transition: 'left 0.2s',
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

      {/* Rule 1: Decoupled Pagination directly under table card on page background with adjacent chevrons */}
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
        <span>1 - {filteredCountries.length} of {filteredCountries.length}</span>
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
