'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { ToastNotification } from '@/components/common/ToastNotification';
import { SelectLocationModal, LocationModalMode } from './modals/SelectLocationModal';
import { getBranch, updateBranch, type Branch, type BranchInput } from '@/services/branchService';
import type { GeoPlace } from '@/services/geographyService';
import { getApiErrorMessage } from '@/lib/api/errors';

const place = (id: string, name: string): GeoPlace => ({ id, name, iso_code: null, country_id: null, state_id: null });

interface EditBranchViewProps {
  branchId?: string;
}

export const EditBranchView: React.FC<EditBranchViewProps> = ({ branchId = '' }) => {
  const router = useRouter();
  const { isLightMode } = useAdmin();

  // Form state, filled from GET /v1/admin/branches/{id}
  const [original, setOriginal] = useState<Branch | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [countryPlace, setCountryPlace] = useState<GeoPlace | null>(null);
  const [statePlace, setStatePlace] = useState<GeoPlace | null>(null);
  const [cityPlace, setCityPlace] = useState<GeoPlace | null>(null);

  useEffect(() => {
    if (!branchId) return;
    let cancelled = false;
    getBranch(branchId)
      .then((b) => {
        if (cancelled) return;
        setOriginal(b);
        setBranchName(b.name);
        setAddress(b.address);
        setCountry(b.country);
        setState(b.state);
        setCity(b.area);
        setCountryPlace(place(b.country_id, b.country));
        setStatePlace(place(b.state_id, b.state));
        setCityPlace(place(b.area_id, b.area));
      })
      .catch((err) => !cancelled && setLoadError(getApiErrorMessage(err, 'Could not load this branch.')));
    return () => {
      cancelled = true;
    };
  }, [branchId]);

  // Only the fields that changed are sent (PATCH)
  const changes: Partial<BranchInput> = {};
  if (original) {
    if (branchName.trim() !== original.name) changes.name = branchName.trim();
    if (address.trim() !== original.address) changes.address = address.trim();
    if (countryPlace && countryPlace.id !== original.country_id) changes.country_id = countryPlace.id;
    if (statePlace && statePlace.id !== original.state_id) changes.state_id = statePlace.id;
    if (cityPlace && cityPlace.id !== original.area_id) changes.area_id = cityPlace.id;
  }
  // Rule 5: active only when everything is filled and something changed
  const isFormValid =
    !!original &&
    !isSaving &&
    branchName.trim().length > 0 &&
    address.trim().length > 0 &&
    !!countryPlace &&
    !!statePlace &&
    !!cityPlace &&
    Object.keys(changes).length > 0;

  // Location Modal State
  const [modalMode, setModalMode] = useState<LocationModalMode>('country');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Toast State
  const [toast, setToast] = useState<{
    type: 'success' | 'flag' | 'unavailable' | 'disable' | 'resolved';
    title: string;
    message: string;
  } | null>(null);

  // Design Tokens (Rule 6: Zero Extra Contrast & Natural Background)
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const inputBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  const handleOpenLocationModal = (mode: LocationModalMode) => {
    setModalMode(mode);
    setIsLocationModalOpen(true);
  };

  const handleUpdateBranch = async () => {
    if (!isFormValid) return;
    setIsSaving(true);
    try {
      const updated = await updateBranch(branchId, changes);
      setToast({
        type: 'success',
        title: 'Branch Updated',
        message: `${updated.name} has been updated successfully`,
      });
      setTimeout(() => {
        router.push('/admin-mgt?tab=branches');
      }, 1200);
    } catch (err) {
      setToast({
        type: 'unavailable',
        title: 'Branch not updated',
        message: getApiErrorMessage(err, 'Could not update the branch. Please try again.'),
      });
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        maxWidth: '860px',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
        paddingBottom: '80px',
      }}
    >
      {/* Toast Notification */}
      {toast && (
        <ToastNotification
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Form Container (Figma Image 3: natural dark background with subtle 1px border) */}
      <div
        style={{
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <h2
          style={{
            fontSize: '16px',
            fontWeight: 700,
            color: textColor,
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          About branch
        </h2>

        {/* Form Fields Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '18px',
          }}
        >
          {/* Branch Name Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: subtextColor }}>
              Branch name
            </label>
            <input
              type="text"
              placeholder="Branch name"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              style={{
                height: '46px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textColor,
                padding: '0 14px',
                fontSize: '13px',
                outline: 'none',
                fontFamily: 'inherit',
                transition: 'border-color 0.15s ease',
              }}
              onFocus={(e) => (e.target.style.borderColor = yellowColor)}
              onBlur={(e) => (e.target.style.borderColor = borderColor)}
            />
          </div>

          {/* Address Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: subtextColor }}>
              Address
            </label>
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={{
                height: '46px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textColor,
                padding: '0 14px',
                fontSize: '13px',
                outline: 'none',
                fontFamily: 'inherit',
                transition: 'border-color 0.15s ease',
              }}
              onFocus={(e) => (e.target.style.borderColor = yellowColor)}
              onBlur={(e) => (e.target.style.borderColor = borderColor)}
            />
          </div>

          {/* Country Dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: subtextColor }}>
              Country
            </label>
            <button
              type="button"
              onClick={() => handleOpenLocationModal('country')}
              style={{
                height: '46px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textColor,
                padding: '0 14px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'left',
              }}
            >
              <span>{country}</span>
              <ChevronDown size={16} color={subtextColor} />
            </button>
          </div>

          {/* State Dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: subtextColor }}>
              State
            </label>
            <button
              type="button"
              onClick={() => handleOpenLocationModal('state')}
              style={{
                height: '46px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textColor,
                padding: '0 14px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'left',
              }}
            >
              <span>{state}</span>
              <ChevronDown size={16} color={subtextColor} />
            </button>
          </div>

          {/* City Dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: subtextColor }}>
              City
            </label>
            <button
              type="button"
              onClick={() => handleOpenLocationModal('city')}
              style={{
                height: '46px',
                borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textColor,
                padding: '0 14px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'left',
              }}
            >
              <span>{city}</span>
              <ChevronDown size={16} color={subtextColor} />
            </button>
          </div>
        </div>
      </div>

      {loadError && (
        <span role="alert" style={{ fontSize: '13px', color: '#F87171' }}>
          {loadError}
        </span>
      )}

      {/* Action Button: Update branch (Figma Image 3) */}
      <div style={{ marginTop: '8px' }}>
        <button
          type="button"
          onClick={handleUpdateBranch}
          disabled={!isFormValid}
          style={{
            height: '46px',
            padding: '0 28px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: isFormValid ? yellowColor : isLightMode ? '#E5E7EB' : '#352F17',
            color: isFormValid ? '#000000' : isLightMode ? '#9CA3AF' : '#736B42',
            fontWeight: 700,
            fontSize: '13px',
            cursor: isFormValid ? 'pointer' : 'not-allowed',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: isFormValid ? '0 2px 8px rgba(245, 200, 66, 0.25)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <span>{isSaving ? 'Saving…' : 'Update branch'}</span>
          <Box2BoxPulsingBadge size={14} inverted={false} />
        </button>
      </div>

      {/* Multi-Purpose Location Modal */}
      <SelectLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        isLightMode={isLightMode}
        initialMode={modalMode}
        selectedCountry={country}
        selectedState={state}
        selectedCity={city}
        onSelect={({ country: c, state: s, city: ci }) => {
          if (c !== undefined) setCountry(c);
          if (s !== undefined) setState(s);
          if (ci !== undefined) setCity(ci);
        }}
        onSelectPlace={({ country: c, state: s, city: ci }) => {
          if (c !== undefined) setCountryPlace(c);
          if (s !== undefined) setStatePlace(s);
          if (ci !== undefined) setCityPlace(ci);
        }}
      />
    </div>
  );
};
