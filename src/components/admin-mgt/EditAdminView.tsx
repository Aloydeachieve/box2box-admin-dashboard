'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';
import { ToastNotification } from '@/components/common/ToastNotification';
import { SelectRoleModal } from './modals/SelectRoleModal';
import { SelectBranchModal } from './modals/SelectBranchModal';
import {
  getAdmin,
  listStaffRoles,
  updateAdminName,
  setAdminRoles,
  setAdminBranch,
  splitFullName,
  roleLabel,
  type AdminAccount,
} from '@/services/adminService';
import { listBranches } from '@/services/branchService';
import { getApiErrorMessage } from '@/lib/api/errors';

type Option = { id: string; label: string };
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

interface EditAdminViewProps {
  adminId?: string;
}

export const EditAdminView: React.FC<EditAdminViewProps> = ({ adminId }) => {
  const router = useRouter();
  const { isLightMode } = useAdmin();

  // Form state, filled from GET /v1/admin/admins/{id}
  const [original, setOriginal] = useState<AdminAccount | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  // Ids: staff roles (several) and one branch
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);

  // Choices from the API
  const [roleOptions, setRoleOptions] = useState<Option[]>([]);
  const [branchOptions, setBranchOptions] = useState<Option[]>([]);
  const [roleLoadMsg, setRoleLoadMsg] = useState('Loading roles…');
  const [branchLoadMsg, setBranchLoadMsg] = useState('Loading branches…');

  useEffect(() => {
    if (!adminId) return;
    let cancelled = false;
    getAdmin(adminId)
      .then((a) => {
        if (cancelled) return;
        setOriginal(a);
        setFullName([a.first_name, a.last_name].filter(Boolean).join(' '));
        setEmailAddress(a.email);
        setPhoneNumber(a.phone_number ?? '');
        setSelectedRoles(a.roles.map((r) => r.id));
        setSelectedBranches(a.branch ? [a.branch.id] : []);
        // Keep the current branch showing even if it is not in the first page of branches
        if (a.branch) {
          const current = a.branch;
          setBranchOptions((opts) => (opts.some((o) => o.id === current.id) ? opts : [...opts, { id: current.id, label: current.name }]));
        }
      })
      .catch((err) => !cancelled && setLoadError(getApiErrorMessage(err, 'Could not load this admin.')));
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
        setBranchOptions((opts) => {
          const fromApi = data.items.map((b) => ({ id: b.id, label: [b.name, b.area, b.state].filter(Boolean).join(', ') }));
          return [...fromApi, ...opts.filter((o) => !fromApi.some((x) => x.id === o.id))];
        });
        setBranchLoadMsg('No branches yet. Create a branch first.');
      })
      .catch((err) => !cancelled && setBranchLoadMsg(getApiErrorMessage(err, 'Could not load branches.')));
    return () => {
      cancelled = true;
    };
  }, [adminId]);

  const labelsFor = (ids: string[], options: Option[]) =>
    ids.map((id) => options.find((o) => o.id === id)?.label ?? id).join(', ');

  // What changed compared with the saved admin
  const { first: firstName, last: lastName } = splitFullName(fullName);
  const nameChanged =
    !!original && (firstName !== (original.first_name ?? '') || lastName !== (original.last_name ?? ''));
  const rolesChanged = !!original && !sameSet(selectedRoles, original.roles.map((r) => r.id));
  const branchChanged = !!original && (selectedBranches[0] ?? null) !== (original.branch?.id ?? null);
  // Rule 5: active only when the name is complete, a branch is chosen and something changed
  const isFormValid =
    !!original &&
    !isSaving &&
    firstName.length > 0 &&
    lastName.length > 0 &&
    selectedBranches.length > 0 &&
    (nameChanged || rolesChanged || branchChanged);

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

  // Each part has its own API call (PATCH name, PUT roles, PUT branch); only changed parts are sent
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || !adminId) return;
    setIsSaving(true);
    const done: string[] = [];
    try {
      if (nameChanged) {
        await updateAdminName(adminId, firstName, lastName);
        done.push('name');
      }
      if (rolesChanged) {
        await setAdminRoles(adminId, selectedRoles);
        done.push('roles');
      }
      if (branchChanged) {
        await setAdminBranch(adminId, selectedBranches[0] ?? null);
        done.push('branch');
      }
      setActiveToast({
        type: 'success',
        title: 'Admin Updated',
        message: `${fullName.trim()} has been updated successfully`,
      });
      setTimeout(() => {
        router.push(`/admin-mgt/${adminId}`);
      }, 1200);
    } catch (err) {
      setActiveToast({
        type: 'unavailable',
        title: done.length > 0 ? `Only the ${done.join(' and ')} was saved` : 'Admin not updated',
        message: getApiErrorMessage(err, 'Could not update the admin. Please try again.'),
      });
      // Re-read so the form matches what was saved
      if (done.length > 0) getAdmin(adminId).then(setOriginal).catch(() => {});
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
        maxWidth: '840px',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
        paddingBottom: '60px',
      }}
    >
      <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
                readOnly
                title="Changing an email or phone number needs a verification code; this screen does not have that step yet."
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: subtextColor,
                  cursor: 'not-allowed',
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
                readOnly
                title="Changing an email or phone number needs a verification code; this screen does not have that step yet."
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: subtextColor,
                  cursor: 'not-allowed',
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

        {loadError && (
          <span role="alert" style={{ fontSize: '13px', color: '#F87171' }}>
            {loadError}
          </span>
        )}

        {/* Single Yellow Action Button: Update admin with Box2BoxPulsingBadge (Matching Figma Image 5) */}
        <div>
          <button
            type="submit"
            disabled={!isFormValid}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              backgroundColor: isFormValid ? yellowColor : isLightMode ? '#E5E7EB' : '#352F17',
              color: isFormValid ? '#000000' : isLightMode ? '#9CA3AF' : '#736B42',
              fontWeight: 700,
              fontSize: '13px',
              border: 'none',
              cursor: isFormValid ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: isFormValid ? '0 2px 8px rgba(245, 200, 66, 0.25)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <span>{isSaving ? 'Saving…' : 'Update admin'}</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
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
