'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { ToastNotification } from '@/components/common/ToastNotification';
import { SelectRoleModal } from './modals/SelectRoleModal';
import { SelectBranchModal } from './modals/SelectBranchModal';
import { inviteAdmin, listStaffRoles, roleLabel } from '@/services/adminService';
import { listBranches } from '@/services/branchService';
import { getApiErrorMessage } from '@/lib/api/errors';

type Option = { id: string; label: string };

/** "Ada Grace Obi" → first "Ada", last "Grace Obi". The API needs both. */
const splitName = (full: string) => {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] ?? '', last: parts.slice(1).join(' ') };
};

export const CreateAdminView: React.FC = () => {
  const router = useRouter();
  const { isLightMode } = useAdmin();

  // Form Fields State
  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  // Ids from the API: staff roles (several) and one branch
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Choices from the API (GET /v1/admin/staff-roles, GET /v1/admin/branches)
  const [roleOptions, setRoleOptions] = useState<Option[]>([]);
  const [branchOptions, setBranchOptions] = useState<Option[]>([]);
  const [roleLoadMsg, setRoleLoadMsg] = useState('Loading roles…');
  const [branchLoadMsg, setBranchLoadMsg] = useState('Loading branches…');

  useEffect(() => {
    let cancelled = false;
    listStaffRoles()
      .then((roles) => {
        if (cancelled) return;
        setRoleOptions(roles.map((r) => ({ id: r.id, label: roleLabel(r.name) })));
        setRoleLoadMsg('No roles have been set up yet.');
      })
      .catch((err) => !cancelled && setRoleLoadMsg(getApiErrorMessage(err, 'Could not load roles.')));
    listBranches({ per_page: 100 })
      .then((data) => {
        if (cancelled) return;
        setBranchOptions(
          data.items.map((b) => ({ id: b.id, label: [b.name, b.area, b.state].filter(Boolean).join(', ') }))
        );
        setBranchLoadMsg('No branches yet. Create a branch first.');
      })
      .catch((err) => !cancelled && setBranchLoadMsg(getApiErrorMessage(err, 'Could not load branches.')));
    return () => {
      cancelled = true;
    };
  }, []);

  const labelsFor = (ids: string[], options: Option[]) =>
    ids.map((id) => options.find((o) => o.id === id)?.label ?? id).join(', ');

  // Modals Visibility State
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);

  // Toast Notification State
  const [activeToast, setActiveToast] = useState<{
    type: 'success' | 'flag' | 'unavailable' | 'disable' | 'resolved';
    title: string;
    message: string;
  } | null>(null);

  // Color tokens adhering to Zero Extra Contrast Rule
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const inputBg = isLightMode ? '#FFFFFF' : '#141416';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const yellowColor = '#F5C842';

  const { first: firstName, last: lastName } = splitName(fullName);
  const isFormFilled =
    !isSaving &&
    firstName.length > 0 &&
    lastName.length > 0 &&
    emailAddress.trim().length > 0 &&
    phoneNumber.trim().length > 0 &&
    selectedRoles.length > 0 &&
    selectedBranches.length > 0;

  const resetForm = () => {
    setFullName('');
    setEmailAddress('');
    setPhoneNumber('');
    setSelectedRoles([]);
    setSelectedBranches([]);
  };

  /** POST /v1/admin/admins: sends the invitation. Returns true when the API accepted it. */
  const saveAdmin = async () => {
    if (!isFormFilled) return false;
    setIsSaving(true);
    try {
      await inviteAdmin({
        first_name: firstName,
        last_name: lastName,
        email: emailAddress.trim(),
        phone_number: phoneNumber.trim(),
        branch_id: selectedBranches[0],
        role_ids: selectedRoles,
      });
      setActiveToast({
        type: 'success',
        title: 'Admin invited',
        message: `An invitation for ${fullName.trim()} has been queued.`,
      });
      return true;
    } catch (err) {
      setActiveToast({
        type: 'unavailable',
        title: 'Admin not created',
        message: getApiErrorMessage(err, 'Could not create the admin. Please try again.'),
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndExit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await saveAdmin()) {
      setTimeout(() => {
        router.push('/admin-mgt');
      }, 1200);
    }
  };

  const handleSaveAndContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await saveAdmin()) resetForm();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        maxWidth: '840px',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
        paddingBottom: '60px',
      }}
    >
      <form onSubmit={handleSaveAndExit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Card: About admin (Zero Extra Contrast Rule: transparent/natural page background) */}
        <div
          style={{
            backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
            borderRadius: '16px',
            border: `1px solid ${borderColor}`,
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: textColor, margin: 0 }}>
            About admin
          </h2>

          {/* Form Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
            }}
          >
            {/* Full Name */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="First and last name"
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: textColor,
                  fontSize: '13px',
                  fontWeight: 500,
                  outline: 'none',
                  padding: 0,
                  width: '100%',
                }}
              />
            </div>

            {/* Email Address */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>Email address</span>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="Email address"
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: textColor,
                  fontSize: '13px',
                  fontWeight: 500,
                  outline: 'none',
                  padding: 0,
                  width: '100%',
                }}
              />
            </div>

            {/* Phone Number */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '11px', color: subtextColor }}>Phone number</span>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Phone number"
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: textColor,
                  fontSize: '13px',
                  fontWeight: 500,
                  outline: 'none',
                  padding: 0,
                  width: '100%',
                }}
              />
            </div>

            {/* Permissions / Role Dropdown Selector */}
            <div
              onClick={() => setShowRoleModal(true)}
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                <span style={{ fontSize: '11px', color: subtextColor }}>Permissions</span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: selectedRoles.length > 0 ? textColor : subtextColor,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {selectedRoles.length > 0 ? labelsFor(selectedRoles, roleOptions) : 'Permissions'}
                </span>
              </div>
              <ChevronDown size={16} color={subtextColor} style={{ flexShrink: 0, marginLeft: '8px' }} />
            </div>

            {/* Branch Dropdown Selector */}
            <div
              onClick={() => setShowBranchModal(true)}
              style={{
                padding: '10px 14px',
                borderRadius: '10px',
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                <span style={{ fontSize: '11px', color: subtextColor }}>Branch</span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: selectedBranches.length > 0 ? textColor : subtextColor,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {selectedBranches.length > 0 ? labelsFor(selectedBranches, branchOptions) : 'Branch'}
                </span>
              </div>
              <ChevronDown size={16} color={subtextColor} style={{ flexShrink: 0, marginLeft: '8px' }} />
            </div>
          </div>
        </div>

        {/* Action Buttons: Save & Exit (with pulsing badge when active) & Save & Continue */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '4px' }}>
          {isFormFilled ? (
            <button
              type="submit"
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                backgroundColor: yellowColor,
                color: '#000000',
                fontWeight: 700,
                fontSize: '13px',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Save & Exit</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          ) : (
            <button
              type="button"
              disabled
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                backgroundColor: isLightMode ? '#E5E7EB' : '#352F17',
                color: isLightMode ? '#9CA3AF' : '#736B42',
                fontWeight: 700,
                fontSize: '13px',
                border: 'none',
                cursor: 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: 'none',
              }}
            >
              <span>{isSaving ? 'Saving…' : 'Save & Exit'}</span>
              <Box2BoxPulsingBadge size={14} inverted={false} />
            </button>
          )}

          <button
            type="button"
            disabled={!isFormFilled}
            onClick={handleSaveAndContinue}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              backgroundColor: isLightMode ? '#E5E7EB' : '#27272A',
              border: `1px solid ${borderColor}`,
              color: !isFormFilled
                ? isLightMode
                  ? '#9CA3AF'
                  : '#555555'
                : isLightMode
                ? '#111827'
                : '#FFFFFF',
              fontWeight: 600,
              fontSize: '13px',
              cursor: !isFormFilled ? 'not-allowed' : 'pointer',
              opacity: !isFormFilled ? 0.6 : 1,
              transition: 'all 0.15s ease',
            }}
          >
            Save & Continue
          </button>
        </div>
      </form>

      {/* Select Role Modal */}
      <SelectRoleModal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        isLightMode={isLightMode}
        selectedRoles={selectedRoles}
        options={roleOptions}
        emptyMessage={roleLoadMsg}
        onSelectRoles={(roles) => setSelectedRoles(roles)}
      />

      {/* Select Branch Modal */}
      <SelectBranchModal
        isOpen={showBranchModal}
        onClose={() => setShowBranchModal(false)}
        isLightMode={isLightMode}
        selectedBranches={selectedBranches}
        options={branchOptions}
        single
        emptyMessage={branchLoadMsg}
        onSelectBranches={(branches) => setSelectedBranches(branches)}
      />

      {/* Toast Notification */}
      {activeToast && (
        <ToastNotification
          type={activeToast.type}
          title={activeToast.title}
          message={activeToast.message}
          isLightMode={isLightMode}
          onClose={() => setActiveToast(null)}
        />
      )}
    </div>
  );
};
