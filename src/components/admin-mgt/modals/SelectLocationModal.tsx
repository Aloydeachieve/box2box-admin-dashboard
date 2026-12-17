'use client';

import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { listCountries, listStates, listAreas, type GeoPlace } from '@/services/geographyService';
import { getApiErrorMessage } from '@/lib/api/errors';

export type LocationModalMode = 'country' | 'state' | 'city';

interface SelectLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode?: boolean;
  initialMode?: LocationModalMode;
  selectedCountry?: string;
  selectedState?: string;
  selectedCity?: string;
  onSelect: (data: { country?: string; state?: string; city?: string }) => void;
  /** Same choice with the API ids (needed to save a branch). null clears that level. */
  onSelectPlace?: (data: { country?: GeoPlace | null; state?: GeoPlace | null; city?: GeoPlace | null }) => void;
}

/** "NG" → 🇳🇬 */
const flagFromIso = (iso: string | null) =>
  iso && iso.length === 2
    ? String.fromCodePoint(...iso.toUpperCase().split('').map((ch) => 0x1f1a5 + ch.charCodeAt(0)))
    : '🏳️';

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const SelectLocationModal: React.FC<SelectLocationModalProps> = ({
  isOpen,
  onClose,
  isLightMode = false,
  initialMode = 'country',
  selectedCountry = '',
  selectedState = '',
  selectedCity = '',
  onSelect,
  onSelectPlace,
}) => {
  const [activeTab, setActiveTab] = useState<LocationModalMode>(initialMode);
  const [searchQuery, setSearchQuery] = useState('');

  // Lists from the API (GET /v1/countries, /countries/{id}/states, /states/{id}/areas)
  const [countries, setCountries] = useState<GeoPlace[]>([]);
  const [states, setStates] = useState<GeoPlace[]>([]);
  const [areas, setAreas] = useState<GeoPlace[]>([]);
  const [country, setCountry] = useState<GeoPlace | null>(null);
  const [state, setState] = useState<GeoPlace | null>(null);
  const [city, setCity] = useState<GeoPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // On open: load the lists and re-select what the form already shows (matched by name)
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setActiveTab(initialMode);
    setSearchQuery('');
    setLoadError(null);
    setLoading(true);
    (async () => {
      try {
        const cs = await listCountries();
        if (cancelled) return;
        setCountries(cs);
        const c = cs.find((x) => sameName(x.name, selectedCountry)) ?? null;
        setCountry(c);
        if (!c) { setStates([]); setState(null); setAreas([]); setCity(null); return; }
        const ss = await listStates(c.id);
        if (cancelled) return;
        setStates(ss);
        const st = ss.find((x) => sameName(x.name, selectedState)) ?? null;
        setState(st);
        if (!st) { setAreas([]); setCity(null); return; }
        const as = await listAreas(st.id);
        if (cancelled) return;
        setAreas(as);
        setCity(as.find((x) => sameName(x.name, selectedCity)) ?? null);
      } catch (err) {
        if (!cancelled) setLoadError(getApiErrorMessage(err, 'Could not load locations.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Runs only when the modal opens: picks made inside it update the form props,
    // and re-running then would reset the tab and reload the lists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const modalBg = isLightMode ? '#FFFFFF' : '#1C1C20';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  const getFilteredItems = (): GeoPlace[] => {
    const q = searchQuery.toLowerCase();
    const list = activeTab === 'country' ? countries : activeTab === 'state' ? states : areas;
    return list.filter((x) => x.name.toLowerCase().includes(q));
  };

  const loadNext = async (fn: () => Promise<GeoPlace[]>, set: (l: GeoPlace[]) => void) => {
    setLoading(true);
    setLoadError(null);
    try {
      set(await fn());
    } catch (err) {
      set([]);
      setLoadError(getApiErrorMessage(err, 'Could not load locations.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCountry = (c: GeoPlace) => {
    setCountry(c);
    setState(null);
    setCity(null);
    setAreas([]);
    onSelect({ country: c.name, state: '', city: '' });
    onSelectPlace?.({ country: c, state: null, city: null });
    // Advance smoothly to state tab matching Figma Image 2 flow
    setActiveTab('state');
    setSearchQuery('');
    void loadNext(() => listStates(c.id), setStates);
  };

  const handleSelectState = (st: GeoPlace) => {
    setState(st);
    setCity(null);
    onSelect({ state: st.name, city: '' });
    onSelectPlace?.({ state: st, city: null });
    // Advance smoothly to city tab matching Figma Image 2 flow
    setActiveTab('city');
    setSearchQuery('');
    void loadNext(() => listAreas(st.id), setAreas);
  };

  const handleSelectCity = (a: GeoPlace) => {
    setCity(a);
    onSelect({ city: a.name });
    onSelectPlace?.({ city: a });
    onClose();
  };

  // Message shown when the current tab has nothing to pick
  const emptyMessage = loading
    ? 'Loading…'
    : loadError
      ? loadError
      : activeTab === 'state' && !country
        ? 'Select a country first.'
        : activeTab === 'city' && !state
          ? 'Select a state first.'
          : searchQuery
            ? 'No match for your search.'
            : activeTab === 'city'
              ? 'No cities have been added for this state yet.'
              : activeTab === 'state'
                ? 'No states have been added for this country yet.'
                : 'No countries available.';

  const filteredItems = getFilteredItems();

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '16px',
      }}
      onClick={onClose}
    >
      {/* Fixed Height Modal Card (Rule 8: Standard Modal Sizing & Non-Resizing Standard) */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          height: '430px',
          maxHeight: '430px',
          backgroundColor: modalBg,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          fontFamily: 'var(--font-outfit), sans-serif',
          boxSizing: 'border-box',
        }}
      >
        {/* Header (Figma Image 2) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <h3
            style={{
              fontSize: '15.5px',
              fontWeight: 700,
              color: textColor,
              margin: 0,
            }}
          >
            Select location
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: isLightMode ? '#F3F4F6' : '#27272A',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: subtextColor,
              transition: 'all 0.15s ease',
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 12px',
            borderRadius: '8px',
            border: `1px solid ${borderColor}`,
            backgroundColor: 'transparent',
            marginBottom: '14px',
          }}
        >
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              backgroundColor: 'transparent',
              color: textColor,
              fontSize: '12px',
              outline: 'none',
              width: '100%',
            }}
          />
          <Search size={14} color={subtextColor} />
        </div>

        {/* Category Inline Tabs: Country / State / City (Figma Image 2) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11.5px',
            color: subtextColor,
            marginBottom: '14px',
            userSelect: 'none',
          }}
        >
          <span
            onClick={() => setActiveTab('country')}
            style={{
              cursor: 'pointer',
              fontWeight: activeTab === 'country' ? 700 : 500,
              color: activeTab === 'country' ? yellowColor : subtextColor,
              transition: 'color 0.15s ease',
            }}
          >
            Country
          </span>
          <span>/</span>
          <span
            onClick={() => setActiveTab('state')}
            style={{
              cursor: 'pointer',
              fontWeight: activeTab === 'state' ? 700 : 500,
              color: activeTab === 'state' ? yellowColor : subtextColor,
              transition: 'color 0.15s ease',
            }}
          >
            State
          </span>
          <span>/</span>
          <span
            onClick={() => setActiveTab('city')}
            style={{
              cursor: 'pointer',
              fontWeight: activeTab === 'city' ? 700 : 500,
              color: activeTab === 'city' ? yellowColor : subtextColor,
              transition: 'color 0.15s ease',
            }}
          >
            City
          </span>
        </div>

        {/* Scrollable Items List with Constant Fixed Height (Does NOT jump/resize when switching tabs!) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '4px',
          }}
        >
          {filteredItems.length === 0 && (
            <div style={{ padding: '24px 4px', textAlign: 'center', fontSize: '12.5px', color: subtextColor }}>
              {emptyMessage}
            </div>
          )}

          {activeTab === 'country' &&
            filteredItems.map((c) => {
              const isSelected = country?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelectCountry(c)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '16px' }}>{flagFromIso(c.iso_code)}</span>
                    <span
                      style={{
                        fontSize: '13.5px',
                        fontWeight: isSelected ? 600 : 400,
                        color: isSelected ? textColor : subtextColor,
                      }}
                    >
                      {c.name}
                    </span>
                  </div>

                  {/* Circular Radio on Far Right */}
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1.5px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: yellowColor,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}

          {activeTab === 'state' &&
            filteredItems.map((s) => {
              const isSelected = state?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => handleSelectState(s)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      fontSize: '13.5px',
                      fontWeight: isSelected ? 600 : 400,
                      color: isSelected ? textColor : subtextColor,
                    }}
                  >
                    {s.name}
                  </span>

                  {/* Circular Radio on Far Right */}
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1.5px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: yellowColor,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}

          {activeTab === 'city' &&
            filteredItems.map((c) => {
              const isSelected = city?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => handleSelectCity(c)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      fontSize: '13.5px',
                      fontWeight: isSelected ? 600 : 400,
                      color: isSelected ? textColor : subtextColor,
                    }}
                  >
                    {c.name}
                  </span>

                  {/* Circular Radio on Far Right */}
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1.5px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: yellowColor,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
