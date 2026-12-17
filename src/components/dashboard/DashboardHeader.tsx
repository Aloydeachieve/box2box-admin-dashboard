'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  Globe,
  Film,
  Map,
  Sun,
  Moon,
  Menu,
  Bell,
  X,
} from 'lucide-react';
import { LocationModal } from './LocationModal';
import { useAdminAccess } from '@/lib/auth/permissions';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

import { HeaderActionItem } from '@/components/layout/AdminContext';

interface DashboardHeaderProps {
  onToggleSidebar?: () => void;
  onToggleRightSidebar?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isLightMode: boolean;
  onToggleTheme: () => void;
  title?: string;
  onBack?: () => void;
  showBack?: boolean;
  showAction?: boolean;
  onActionClick?: () => void;
  actionItems?: HeaderActionItem[];
  headerExtra?: React.ReactNode;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onToggleSidebar,
  onToggleRightSidebar,
  searchQuery,
  onSearchChange,
  isLightMode,
  onToggleTheme,
  title = 'Dashboard',
  onBack,
  showBack = false,
  showAction = false,
  onActionClick,
  actionItems,
  headerExtra,
}) => {
  const router = useRouter();
  const access = useAdminAccess();
  const pathname = usePathname();
  const isCountriesActive = pathname.startsWith('/countries') || pathname.startsWith('/dashboard/countries');
  const isTutorialsActive = pathname.startsWith('/tutorials') || pathname.startsWith('/dashboard/tutorials');
  const [selectedLocation, setSelectedLocation] = useState('Location');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  return (
    <>
      <header
        style={{
          height: '68px',
          width: '100%',
          backgroundColor: isLightMode ? '#FFFFFF' : '#121214',
          borderBottom: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          transition: 'background-color 0.2s, border-color 0.2s',
          boxShadow: isLightMode
            ? '0 1px 3px rgba(0, 0, 0, 0.05)'
            : '0 1px 0 rgba(245, 200, 66, 0.15)',
        }}
      >
        {/* Left: Mobile Menu Toggle + Back Arrow (if showBack) + Screen Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              style={{
                background: 'none',
                border: 'none',
                color: isLightMode ? '#111827' : '#FFFFFF',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
              className="show-on-mobile-btn"
            >
              <Menu size={20} />
            </button>
          )}

          {showBack && (
            <button
              onClick={onBack}
              title="Back"
              style={{
                background: 'none',
                border: 'none',
                color: isLightMode ? '#111827' : '#FFFFFF',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.15s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#222227')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <h1
            style={{
              fontFamily: 'var(--font-outfit), sans-serif',
              fontSize: '18px',
              fontWeight: 700,
              color: isLightMode ? '#111827' : '#FFFFFF',
              letterSpacing: '-0.01em',
              margin: 0,
            }}
          >
            {title}
          </h1>
        </div>

        {/* Center / Right: Action Button (Yellow pill), Search, Location Modal Trigger, Quick Tool Icons from Screenshot 4 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Custom Header Action Extra: e.g. Revenue Configuration button right before search */}
          {headerExtra && <div style={{ display: 'flex', alignItems: 'center' }}>{headerExtra}</div>}

          {/* Action Button: appears in the header right before the search input in user profile detail view */}
          {showAction && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => {
                  setActionMenuOpen(!actionMenuOpen);
                  onActionClick?.();
                }}
                style={{
                  backgroundColor: '#F5C842',
                  color: '#000000',
                  fontWeight: 700,
                  fontSize: '13px',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
                  transition: 'transform 0.15s ease',
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
                onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <span>{title === 'View report' ? 'Action' : 'Actions'}</span>
                <Box2BoxPulsingBadge size={16} />
              </button>

              {actionMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '6px',
                    width: '180px',
                    backgroundColor: isLightMode ? '#FFFFFF' : '#1C1C20',
                    borderRadius: '10px',
                    border: isLightMode ? '1px solid #E5E7EB' : '1px solid rgba(255, 255, 255, 0.15)',
                    padding: '6px',
                    zIndex: 50,
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {actionItems && actionItems.length > 0 ? (
                    actionItems.map((act) => (
                      <div
                        key={act.label}
                        onClick={() => {
                          if (act.disabled) return;
                          setActionMenuOpen(false);
                          act.onClick();
                        }}
                        style={{
                          padding: '8px 10px',
                          fontSize: '12px',
                          color: act.disabled
                            ? '#71717A'
                            : act.color || (isLightMode ? '#111827' : '#FFFFFF'),
                          fontWeight: 500,
                          borderRadius: '6px',
                          cursor: act.disabled ? 'not-allowed' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: act.hasToggle ? 'space-between' : 'flex-start',
                        }}
                        onMouseOver={(e) => {
                          if (!act.disabled) {
                            e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#2A2A30';
                          }
                        }}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <span>{act.label}</span>
                        {act.hasToggle && (
                          <div
                            style={{
                              width: '28px',
                              height: '16px',
                              borderRadius: '10px',
                              backgroundColor: act.isToggled
                                ? act.toggleColor || (act.label.toLowerCase().includes('auto') ? '#22C55E' : '#EF4444')
                                : isLightMode
                                ? '#E5E7EB'
                                : '#3F3F46',
                              position: 'relative',
                              transition: 'background-color 0.2s',
                              flexShrink: 0,
                            }}
                          >
                            <div
                              style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: '#FFFFFF',
                                position: 'absolute',
                                top: '2px',
                                left: act.isToggled ? '14px' : '2px',
                                transition: 'left 0.2s',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    ['Edit user info', 'Reset password', 'Send message', 'Export statement'].map((act) => (
                      <div
                        key={act}
                        onClick={() => setActionMenuOpen(false)}
                        style={{
                          padding: '8px 10px',
                          fontSize: '12px',
                          color: isLightMode ? '#111827' : '#FFFFFF',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = isLightMode ? '#F3F4F6' : '#2A2A30')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        {act}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
          {/* Search Bar matching Screenshot 4 */}
          <div
            style={{
              position: 'relative',
              width: '260px',
            }}
            className="hide-on-small-mobile"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              style={{
                width: '100%',
                height: '36px',
                backgroundColor: isLightMode ? '#F3F4F6' : 'transparent',
                border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '20px',
                padding: '0 36px 0 16px',
                color: isLightMode ? '#111827' : '#FFFFFF',
                fontSize: '12px',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
            <Search
              size={14}
              color={isLightMode ? '#6B7280' : '#8E8E93'}
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Location Button -> Opens Multi-Step Sweeping Modal (Figma Screenshots 3, 4, 5) */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              height: '36px',
              padding: '0 14px',
              borderRadius: '20px',
              backgroundColor: isLightMode ? '#F3F4F6' : 'transparent',
              border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.08)',
              color: isLightMode ? '#111827' : '#FFFFFF',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            <span>{selectedLocation}</span>
            <ChevronDown size={14} color={isLightMode ? '#6B7280' : '#8E8E93'} />
          </button>

          {/* Action Icons from Screenshot 4: World, Video/Movie, Map, Brightness Controller */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Countries, Tutorials and Heat Map are Super Admin only until the backend adds permissions for them */}
            {access.superAdmin && (
              <>
            {/* World / Globe Icon (yellow accent outline) - Navigates to Service Countries */}
            <button
              onClick={() => router.push('/countries')}
              title="Service Countries"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: isCountriesActive ? 'var(--admin-selected-menu, #F7DF1E33)' : 'transparent',
                border: isCountriesActive ? '1.5px solid #DEC91B' : '1px solid #F5C842',
                color: isCountriesActive ? 'var(--Text-primary, #DEC91B)' : '#F5C842',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <Globe size={16} strokeWidth={isCountriesActive ? 2.4 : 1.75} />
            </button>

            {/* Video / Movie Icon - Navigates to Manage Tutorials */}
            <button
              onClick={() => router.push('/tutorials')}
              title="Manage Tutorials"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: isTutorialsActive ? 'var(--admin-selected-menu, #F7DF1E33)' : 'transparent',
                border: isTutorialsActive ? '1.5px solid #DEC91B' : '1px solid #F5C842',
                color: isTutorialsActive ? 'var(--Text-primary, #DEC91B)' : '#F5C842',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <Film size={16} strokeWidth={isTutorialsActive ? 2.4 : 1.75} />
            </button>

            {/* Map Icon */}
            <button
              title="Heat Map & Locations"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: 'transparent',
                border: '1px solid #F5C842',
                color: '#F5C842',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <Map size={16} />
            </button>

              </>
            )}

            {/* Brightness / Theme Controller: FUNCTIONAL Light / Dark Switch */}
            <button
              title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              onClick={onToggleTheme}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: isLightMode ? '#F5C842' : 'transparent',
                border: '1px solid #F5C842',
                color: isLightMode ? '#000000' : '#F5C842',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.2s ease',
              }}
            >
              {isLightMode ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Right Sidebar Drawer Trigger for small screens */}
            {onToggleRightSidebar && (
              <button
                onClick={onToggleRightSidebar}
                title="Reports & Activity"
                className="show-on-mobile-btn"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  backgroundColor: isLightMode ? '#F3F4F6' : 'transparent',
                  border: isLightMode ? '1px solid #D1D5DB' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: isLightMode ? '#111827' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Bell size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Multi-step Location Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSave={(loc) => setSelectedLocation(loc)}
        currentLocation={selectedLocation}
      />
    </>
  );
};
