'use client';

import React, { useState } from 'react';
import { X, Search, Check, ChevronDown } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { CountryFlag } from '../CountryFlag';

interface CountryItem {
  name: string;
  code: string;
}

const AVAILABLE_COUNTRIES: CountryItem[] = [
  { name: 'Albania', code: 'AL' },
  { name: 'Algeria', code: 'DZ' },
  { name: 'Angola', code: 'AO' },
  { name: 'Australia', code: 'AU' },
  { name: 'Austria', code: 'AT' },
  { name: 'Azerbaijan', code: 'AZ' },
  { name: 'Canada', code: 'CA' },
  { name: 'Egypt', code: 'EG' },
  { name: 'Germany', code: 'DE' },
  { name: 'Ghana', code: 'GH' },
  { name: 'Kenya', code: 'KE' },
  { name: 'Nigeria', code: 'NG' },
  { name: 'Rwanda', code: 'RW' },
  { name: 'South Africa', code: 'ZA' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'United States', code: 'US' },
];

interface NewCountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCountry: (countries: CountryItem[]) => void;
  isLightMode?: boolean;
}

export const NewCountryModal: React.FC<NewCountryModalProps> = ({
  isOpen,
  onClose,
  onAddCountry,
  isLightMode = false,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [tempSelected, setTempSelected] = useState<string[]>([]);

  if (!isOpen) return null;

  const filteredCountries = AVAILABLE_COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isAllSelected =
    AVAILABLE_COUNTRIES.length > 0 &&
    AVAILABLE_COUNTRIES.every((c) => tempSelected.includes(c.name));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setTempSelected([]);
    } else {
      setTempSelected(AVAILABLE_COUNTRIES.map((c) => c.name));
    }
  };

  const handleToggleCountry = (name: string) => {
    if (tempSelected.includes(name)) {
      setTempSelected(tempSelected.filter((n) => n !== name));
    } else {
      setTempSelected([...tempSelected, name]);
    }
  };

  const handleSaveDropdown = () => {
    setSelectedCountries(tempSelected);
    setIsDropdownOpen(false);
  };

  const handleOpenDropdown = () => {
    setTempSelected(selectedCountries);
    setSearchQuery('');
    setIsDropdownOpen(true);
  };

  const isValid = selectedCountries.length > 0;

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    const itemsToAdd = AVAILABLE_COUNTRIES.filter((c) => selectedCountries.includes(c.name));
    onAddCountry(itemsToAdd);
    onClose();
    setSelectedCountries([]);
  };

  const bg = isLightMode ? '#FFFFFF' : '#141416';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const inputBg = isLightMode ? '#F9FAFB' : '#141416';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: bg,
          border: `1px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: textColor, margin: 0 }}>
              Add country
            </h2>
            <p style={{ fontSize: '12px', color: subtextColor, margin: '4px 0 0' }}>
              Select countries to enable Box2Box service and intake
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: subtextColor,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFinalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div
              onClick={handleOpenDropdown}
              style={{
                width: '100%',
                minHeight: '52px',
                backgroundColor: inputBg,
                border: `1px solid ${borderColor}`,
                borderRadius: '10px',
                padding: '8px 14px',
                fontSize: '14px',
                color: textColor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px', flex: 1 }}>
                {selectedCountries.length === 0 ? (
                  <span style={{ color: subtextColor, fontSize: '13px' }}>Select country</span>
                ) : (
                  <>
                    <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>Select country</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                      {selectedCountries.map((cName) => (
                        <span
                          key={cName}
                          style={{
                            backgroundColor: isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 500,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <CountryFlag country={cName} size={14} />
                          <span>{cName}</span>
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <ChevronDown size={16} color={subtextColor} />
            </div>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '12px',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                height: '44px',
                borderRadius: '10px',
                backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
                border: `1px solid ${borderColor}`,
                color: textColor,
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={!isValid}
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
              <span>Add country</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          </div>
        </form>

        {/* Type 1 Selection Dropdown Modal Overlay */}
        {isDropdownOpen && (
          <div
            style={{
              position: 'absolute',
              top: '70px',
              left: '20px',
              right: '20px',
              backgroundColor: bg,
              border: `1px solid ${borderColor}`,
              borderRadius: '14px',
              padding: '16px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.7)',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* Search Input */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Search
                size={14}
                color={subtextColor}
                style={{ position: 'absolute', left: '12px' }}
              />
              <input
                type="text"
                placeholder="Search country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  height: '38px',
                  backgroundColor: inputBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '8px',
                  padding: '0 12px 0 34px',
                  fontSize: '13px',
                  color: textColor,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Scrollable Checkbox List - Rule 8 Fixed Container Height & Right-Aligned Indicators */}
            <div
              className="custom-scrollbar"
              style={{
                maxHeight: '220px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                paddingRight: '4px',
              }}
            >
              {/* "All" Toggle Option */}
              <div
                onClick={handleToggleSelectAll}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: isAllSelected ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                  All
                </span>
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '4px',
                    border: isAllSelected ? 'none' : `1.5px solid ${borderColor}`,
                    backgroundColor: isAllSelected ? '#F5C842' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isAllSelected && <Check size={12} color="#000000" strokeWidth={3} />}
                </div>
              </div>

              {/* Country Items */}
              {filteredCountries.map((c) => {
                const isChecked = tempSelected.includes(c.name);
                return (
                  <div
                    key={c.code}
                    onClick={() => handleToggleCountry(c.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: isChecked ? 'rgba(245, 200, 66, 0.08)' : 'transparent',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CountryFlag country={c.name} size={20} />
                      <span style={{ fontSize: '13px', color: textColor }}>{c.name}</span>
                    </div>
                    {/* Square Checkbox Indicator to the far right */}
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '4px',
                        border: isChecked ? 'none' : `1.5px solid ${borderColor}`,
                        backgroundColor: isChecked ? '#F5C842' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isChecked && <Check size={12} color="#000000" strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dropdown Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: `1px solid ${borderColor}` }}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(false)}
                style={{
                  flex: 1,
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
                  border: `1px solid ${borderColor}`,
                  color: textColor,
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSaveDropdown}
                style={{
                  flex: 1,
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: '#F5C842',
                  border: 'none',
                  color: '#000000',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <span>Save</span>
                <Box2BoxPulsingBadge size={12} inverted={false} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
