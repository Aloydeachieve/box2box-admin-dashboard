'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { EscalateReportModal } from './modals/EscalateReportModal';
import { ResolveReportModal } from './modals/ResolveReportModal';
import { ToastNotification } from '@/components/common/ToastNotification';

interface SupportReportDetailViewProps {
  reportId?: string;
}

const SupportReportDetailContent: React.FC<SupportReportDetailViewProps> = ({
  reportId = '123456',
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || 'Theft';

  const { isLightMode, setHeaderActions } = useAdmin();

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent'; // Rule 6 natural dark background

  const [isEscalateModalOpen, setIsEscalateModalOpen] = useState(false);
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState<'Resolved' | 'Escalated' | 'Pending'>('Resolved');
  const [toast, setToast] = useState<{
    type: 'flag' | 'unavailable' | 'disable' | 'resolved' | 'success';
    title: string;
    message: string;
  } | null>(null);

  // Top header Actions menu setup
  useEffect(() => {
    setHeaderActions([
      {
        label: 'Resolve',
        onClick: () => setIsResolveModalOpen(true),
        color: '#10B981',
      },
      {
        label: 'Escalate',
        onClick: () => setIsEscalateModalOpen(true),
        color: '#EF4444',
      },
    ]);

    return () => setHeaderActions([]);
  }, [setHeaderActions]);

  // Determine Category configuration matching Figma Images 2, 3, 4, 5
  const getCategoryConfig = () => {
    switch (categoryParam) {
      case 'Payment':
        return {
          category: 'Payment',
          hasLinkedBox: false,
          severity: 'High' as const,
          participants: [
            { role: 'Reporter', name: 'Aku Cynthia', email: 'ac@gmail.com' },
          ],
        };
      case 'Cleanliness':
        return {
          category: 'Cleanliness',
          hasLinkedBox: true,
          severity: 'High' as const,
          participants: [
            { role: 'Reporter', name: 'Aku Cynthia', email: 'ac@gmail.com' },
            { role: 'Box Owner', name: 'Benjamin Edward', email: 'be@gmail.com' },
          ],
        };
      case 'Parcel mishandling':
        return {
          category: 'Parcel mishandling',
          hasLinkedBox: true,
          severity: 'Medium' as const,
          participants: [
            { role: 'Reporter', name: 'Aku Cynthia', email: 'ac@gmail.com' },
            { role: 'Box Owner', name: 'Benjamin Edward', email: 'be@gmail.com' },
            { role: 'Rider', name: 'Benjamin Edward', email: 'be@gmail.com' },
          ],
        };
      case 'Theft':
      default:
        return {
          category: 'Theft',
          hasLinkedBox: true,
          severity: 'High' as const,
          participants: [
            { role: 'Reporter', name: 'Aku Cynthia', email: 'ac@gmail.com' },
            { role: 'Box Owner', name: 'Benjamin Edward', email: 'be@gmail.com' },
            { role: 'Rider', name: 'Benjamin Edward', email: 'be@gmail.com' },
          ],
        };
    }
  };

  const config = getCategoryConfig();

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        color: textColor,
        fontFamily: 'var(--font-outfit), sans-serif',
      }}
    >
      {/* ======================================================== */}
      {/* Main Middle Column: Independent scroll (Rule 11 standard) */}
      {/* ======================================================== */}
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          overflowY: 'auto',
          padding: '20px 24px 80px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* ======================================================== */}
        {/* Section 1: Main Report Details Container (Figma Images 2-5) */}
        {/* ======================================================== */}
        <div
          style={{
            borderRadius: '16px',
            border: `1px solid ${borderColor}`,
            backgroundColor: cardBg,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {/* Header Row: Title, Reference & Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: textColor,
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              Report title written by user appear here
            </h1>

            <span style={{ fontSize: '12px', color: subtextColor, fontWeight: 500 }}>
              R-{reportId}
            </span>

            {/* Resolved Badge (Small green badge) */}
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                padding: '2px 8px',
                borderRadius: '4px',
                lineHeight: '16px',
              }}
            >
              {reportStatus}
            </span>

            {/* Severity Badge (Small red or yellow badge) */}
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: config.severity === 'High' ? '#EF4444' : '#F59E0B',
                backgroundColor:
                  config.severity === 'High' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                padding: '2px 8px',
                borderRadius: '4px',
                lineHeight: '16px',
              }}
            >
              {config.severity}
            </span>
          </div>

          {/* Description Paragraph */}
          <p
            style={{
              fontSize: '12.5px',
              color: subtextColor,
              lineHeight: 1.5,
              margin: '2px 0 0 0',
            }}
          >
            Report description appear here
          </p>

          {/* Meta Info Row: Category, Date, Booking/Txn ID, Linked Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '24px',
              marginTop: '10px',
              fontSize: '12px',
            }}
          >
            <div>
              <span style={{ color: subtextColor, marginRight: '6px' }}>Category</span>
              <strong style={{ color: textColor, fontWeight: 600 }}>{config.category}</strong>
            </div>

            <div>
              <span style={{ color: subtextColor, marginRight: '6px' }}>Date</span>
              <strong style={{ color: textColor, fontWeight: 600 }}>March 15, 2026 | 11:10 AM</strong>
            </div>

            <div>
              <span style={{ color: subtextColor, marginRight: '6px' }}>Booking/Txn ID</span>
              <span
                onClick={() => router.push('/transactions/123456')}
                style={{
                  color: textColor,
                  fontWeight: 600,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                123456
              </span>
            </div>

            {/* Linked Box (Conditional: Omitted for Payment) */}
            {config.hasLinkedBox && (
              <div>
                <span style={{ color: subtextColor, marginRight: '6px' }}>Linked box</span>
                <span
                  onClick={() => router.push('/box-management/B3-8901')}
                  style={{
                    color: textColor,
                    fontWeight: 600,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  B3 8901 MyBox locker 456XYZ
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* Section 2: Two Columns Row (Report attachment & Report participants) */}
        {/* ======================================================== */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '16px',
          }}
        >
          {/* Left Container: Report Attachment */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: cardBg,
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <h2
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: textColor,
                margin: 0,
              }}
            >
              Report attachment
            </h2>

            <div
              style={{
                borderRadius: '10px',
                overflow: 'hidden',
                border: `1px solid ${borderColor}`,
                position: 'relative',
                height: '160px',
                backgroundColor: isLightMode ? '#F9FAFB' : '#141416',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src="/image/opened-cabinent.svg"
                alt="Report attachment"
                onError={(e) => {
                  e.currentTarget.src = '/images/opened-cabinet.svg';
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>

          {/* Right Container: Report Participants */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: cardBg,
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h2
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: textColor,
                margin: 0,
              }}
            >
              Report participants
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {config.participants.map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '12.5px', color: subtextColor, minWidth: '70px' }}>
                      {p.role}
                    </span>
                    <span
                      onClick={() => router.push('/users/1')}
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: textColor,
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      {p.name}
                    </span>
                  </div>

                  {/* Send email: Transparent badge with yellow icon and text (matching Figma Images 2-5) */}
                  <div
                    onClick={() => router.push(`/support/email?to=${encodeURIComponent(p.email)}`)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#F5C842',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                      userSelect: 'none',
                    }}
                  >
                    <Mail size={14} color="#F5C842" />
                    <span>Send email</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* Section 3: Report Summary Container (Figma Images 2-5) */}
        {/* ======================================================== */}
        <div
          style={{
            borderRadius: '16px',
            border: `1px solid ${borderColor}`,
            backgroundColor: cardBg,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <h2
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: textColor,
              margin: 0,
            }}
          >
            Report summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: subtextColor, minWidth: '90px' }}>Reported on</span>
              <strong style={{ color: textColor, fontWeight: 600 }}>March 15, 2026 | 11:10 AM</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: subtextColor, minWidth: '90px' }}>Resolved on</span>
              <strong style={{ color: textColor, fontWeight: 600 }}>March 15, 2026 | 11:10 AM</strong>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* Right Sidebar: Static with independent scroll (Rule 11 standard) */}
      {/* Colourless activity history matching Figma Images 2-5 */}
      {/* ======================================================== */}
      <aside
        className="custom-scrollbar hide-on-mobile"
        style={{
          width: '320px',
          flexShrink: 0,
          height: '100%',
          overflowY: 'auto',
          borderLeft: `1px solid ${borderColor}`,
          padding: '20px 24px 80px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
        }}
      >
        <h3
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: textColor,
            margin: 0,
          }}
        >
          Activity history
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Notification 1: Report Resolved */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
              Report Resolved
            </div>
            <div style={{ fontSize: '11px', color: subtextColor, lineHeight: '15px' }}>
              Owner has taken action to keep box in clean condition and agent onsite has confirmed
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span style={{ border: `1px solid ${borderColor}`, padding: '1px 5px', borderRadius: '4px' }}>Admin</span>
            </div>
            <div style={{ fontSize: '10px', color: subtextColor }}>
              March 15, 2026 | 13:25
            </div>
          </div>

          {/* Notification 2: Emailed owner */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
              Emailed owner
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span style={{ border: `1px solid ${borderColor}`, padding: '1px 5px', borderRadius: '4px' }}>Admin</span>
            </div>
            <div style={{ fontSize: '10px', color: subtextColor }}>
              March 15, 2026 | 13:25
            </div>
          </div>

          {/* Notification 3: Emailed reporter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
              Emailed reporter
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span style={{ border: `1px solid ${borderColor}`, padding: '1px 5px', borderRadius: '4px' }}>Admin</span>
            </div>
            <div style={{ fontSize: '10px', color: subtextColor }}>
              March 15, 2026 | 13:25
            </div>
          </div>

          {/* Notification 4: Report Escalated */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
              Report Escalated
            </div>
            <div style={{ fontSize: '11px', color: subtextColor, lineHeight: '15px' }}>
              This report needs high priority attention
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: subtextColor, marginTop: '2px' }}>
              <span>Owen Benjamin</span>
              <span style={{ border: `1px solid ${borderColor}`, padding: '1px 5px', borderRadius: '4px' }}>Admin</span>
            </div>
            <div style={{ fontSize: '10px', color: subtextColor }}>
              March 15, 2026 | 13:25
            </div>
          </div>

          {/* Notification 5: Package Mishandled report */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: textColor }}>
              Package Mishandled report
            </div>
            <div style={{ fontSize: '11px', color: subtextColor, lineHeight: '15px' }}>
              My item was tampered with upon delivery
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: subtextColor, marginTop: '2px' }}>
              <span>Aku Cynthia</span>
              <span style={{ border: `1px solid ${borderColor}`, padding: '1px 5px', borderRadius: '4px' }}>Customer</span>
            </div>
            <div style={{ fontSize: '10px', color: subtextColor }}>
              March 15, 2026 | 13:25
            </div>
          </div>
        </div>
      </aside>

      {/* Escalate Report Modal */}
      <EscalateReportModal
        isOpen={isEscalateModalOpen}
        onClose={() => setIsEscalateModalOpen(false)}
        reportId={reportId}
        isLightMode={isLightMode}
        onConfirm={() => {
          setReportStatus('Escalated');
          setToast({
            type: 'success',
            title: 'Report Escalated',
            message: 'Report escalated to high priority successfully',
          });
        }}
      />

      {/* Resolve Report Modal */}
      <ResolveReportModal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        reportId={reportId}
        isLightMode={isLightMode}
        onConfirm={() => {
          setReportStatus('Resolved');
          setIsResolveModalOpen(false);
          setToast({
            type: 'resolved',
            title: 'Report Resolved',
            message: 'Report resolved successfully',
          });
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <ToastNotification
          type={toast.type}
          title={toast.title}
          message={toast.message}
          isLightMode={isLightMode}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export const SupportReportDetailView: React.FC<SupportReportDetailViewProps> = (props) => {
  return (
    <Suspense fallback={<div style={{ padding: '24px', color: '#8E8E93' }}>Loading report details...</div>}>
      <SupportReportDetailContent {...props} />
    </Suspense>
  );
};
