'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdmin } from '@/components/layout/AdminContext';
import { SubscriptionPaymentFilterModal, SubscriptionPaymentFilterState } from './subscriptions/SubscriptionPaymentFilterModal';
import { RetryPaymentModal } from './subscriptions/RetryPaymentModal';
import { DeleteCardModal } from './subscriptions/DeleteCardModal';
import { CardDeletedModal } from './subscriptions/CardDeletedModal';

interface SubscriptionUserDetailViewProps {
  subscriptionId?: string;
}

interface PaymentHistoryItem {
  id: string;
  txnId: string;
  planDuration: string;
  cardBrand: 'Mastercard' | 'Visa';
  cardNumber: string;
  date: string;
  amount: string;
  status: 'Successful' | 'Failed';
}

interface SavedCardItem {
  id: string;
  cardBrand: 'Mastercard' | 'Visa';
  cardNumber: string;
  dateAdded: string;
  lastUsed: string;
}

const DEFAULT_PAYMENT_HISTORY: PaymentHistoryItem[] = [
  {
    id: 'pay-1',
    txnId: '#196723',
    planDuration: '7 Days',
    cardBrand: 'Mastercard',
    cardNumber: '081******568',
    date: 'Jun 12, 2025',
    amount: '₦300,000,000.000',
    status: 'Successful',
  },
  {
    id: 'pay-2',
    txnId: '#198096',
    planDuration: '1 month',
    cardBrand: 'Visa',
    cardNumber: '081******568',
    date: 'Jun 12, 2025',
    amount: '₦300,000,000.000',
    status: 'Failed',
  },
  {
    id: 'pay-3',
    txnId: '#109456',
    planDuration: '3 months',
    cardBrand: 'Visa',
    cardNumber: '081******568',
    date: 'Jun 12, 2025',
    amount: '₦300,000,000.000',
    status: 'Failed',
  },
  {
    id: 'pay-4',
    txnId: '#124897',
    planDuration: '1 month',
    cardBrand: 'Mastercard',
    cardNumber: '081******568',
    date: 'Jun 12, 2025',
    amount: '₦300,000,000.000',
    status: 'Successful',
  },
];

const DEFAULT_SAVED_CARDS: SavedCardItem[] = [
  {
    id: 'card-1',
    cardBrand: 'Mastercard',
    cardNumber: '081******568',
    dateAdded: 'Jun 12, 2025',
    lastUsed: 'Jun 12, 2025',
  },
  {
    id: 'card-2',
    cardBrand: 'Visa',
    cardNumber: '081******568',
    dateAdded: 'Jun 12, 2025',
    lastUsed: 'Jun 12, 2025',
  },
  {
    id: 'card-3',
    cardBrand: 'Visa',
    cardNumber: '081******568',
    dateAdded: 'Jun 12, 2025',
    lastUsed: 'Jun 12, 2025',
  },
  {
    id: 'card-4',
    cardBrand: 'Mastercard',
    cardNumber: '081******568',
    dateAdded: 'Jun 12, 2025',
    lastUsed: 'Jun 12, 2025',
  },
];

export const SubscriptionUserDetailView: React.FC<SubscriptionUserDetailViewProps> = ({
  subscriptionId = '198725',
}) => {
  const router = useRouter();
  const { isLightMode, setHeaderActions } = useAdmin();

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const yellowColor = '#F5C842';
  const inputBg = isLightMode ? '#FFFFFF' : '#141416';

  // State
  const [activeTab, setActiveTab] = useState<'history' | 'methods'>('history');
  const [searchHistory, setSearchHistory] = useState('');
  const [searchCards, setSearchCards] = useState('');
  const [autoRenew, setAutoRenew] = useState(true);

  // Modals state
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filterState, setFilterState] = useState<SubscriptionPaymentFilterState>({
    plans: ['7 days', '1 month', '3 months', '6 months', '12 months'],
    statuses: ['Failed', 'Successful'],
    duration: 'Today',
  });

  const [isRetryModalOpen, setIsRetryModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCardDeletedModalOpen, setIsCardDeletedModalOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<SavedCardItem | null>(null);

  // Data state
  const [paymentHistory] = useState<PaymentHistoryItem[]>(DEFAULT_PAYMENT_HISTORY);
  const [savedCards, setSavedCards] = useState<SavedCardItem[]>(DEFAULT_SAVED_CARDS);

  // Wire header Actions button (Auto renewal toggle & Retry payment)
  useEffect(() => {
    setHeaderActions([
      {
        label: 'Auto renewal',
        onClick: () => {
          setAutoRenew((prev) => !prev);
        },
        hasToggle: true,
        isToggled: autoRenew,
        toggleColor: '#22C55E',
      },
      {
        label: 'Retry payment',
        onClick: () => {
          setIsRetryModalOpen(true);
        },
      },
    ]);

    return () => {
      setHeaderActions([]);
    };
  }, [setHeaderActions, autoRenew]);

  // Card Deletion Flow
  const handleDeleteCardClick = (card: SavedCardItem) => {
    setCardToDelete(card);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDeleteCard = () => {
    if (cardToDelete) {
      setSavedCards((prev) => prev.filter((c) => c.id !== cardToDelete.id));
      setCardToDelete(null);
      setIsCardDeletedModalOpen(true);
    }
  };

  // Filtered lists
  const filteredHistory = paymentHistory.filter((item) => {
    if (searchHistory) {
      const q = searchHistory.toLowerCase();
      const match =
        item.txnId.toLowerCase().includes(q) ||
        item.planDuration.toLowerCase().includes(q) ||
        item.cardBrand.toLowerCase().includes(q) ||
        item.cardNumber.toLowerCase().includes(q) ||
        item.amount.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (filterState.statuses.length > 0 && !filterState.statuses.includes(item.status)) {
      return false;
    }
    return true;
  });

  const filteredCards = savedCards.filter((card) => {
    if (searchCards) {
      const q = searchCards.toLowerCase();
      return (
        card.cardBrand.toLowerCase().includes(q) ||
        card.cardNumber.toLowerCase().includes(q) ||
        card.dateAdded.toLowerCase().includes(q) ||
        card.lastUsed.toLowerCase().includes(q)
      );
    }
    return true;
  });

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
      {/* Main Content Column (Scrollable on its own, scrollbar at separating line) */}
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
          gap: '20px',
        }}
      >
          {/* ========================================================= */}
          {/* 1. TOP SUBSCRIBER DETAILS CARD (Matching Figma Image 1 & 3) */}
          {/* ========================================================= */}
          <div
            style={{
              borderRadius: '16px',
              border: `1px solid ${borderColor}`,
              backgroundColor: 'transparent',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '20px',
            }}
          >
            {/* Avatar with Online/Active Badge */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80"
                alt="Aku Cynthia"
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              {/* Online Green Indicator in top-left or corner */}
              <div
                style={{
                  position: 'absolute',
                  top: '2px',
                  left: '2px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#22C55E',
                  border: '2px solid #000000',
                }}
              />
            </div>

            {/* Subscriber Info & Billing Metadata */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minWidth: 0 }}>
              {/* Name, Tag & Active Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: textColor, margin: 0 }}>
                  Aku Cynthia
                </h2>
                <span style={{ fontSize: '13px', color: subtextColor }}>
                  #{subscriptionId}
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#22C55E',
                    backgroundColor: 'rgba(34, 197, 94, 0.15)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  Active
                </span>
              </div>

              {/* Row 1 Metadata: Plan, Amount, Auto-renew, Last billing */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  fontSize: '13px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <span style={{ color: subtextColor }}>Plan </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>1 month</strong>
                </div>
                <div>
                  <span style={{ color: subtextColor }}>Amount </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>₦300,000</strong>
                </div>
                <div>
                  <span style={{ color: subtextColor }}>Auto-renew </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>
                    {autoRenew ? 'Yes' : 'No'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: subtextColor }}>Last billing </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>
                    Aug 02, 2024 | 11:56 AM
                  </strong>
                </div>
              </div>

              {/* Row 2 Metadata: Next billing, First billing, Renews in 21 days */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  fontSize: '13px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <span style={{ color: subtextColor }}>Next billing </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>
                    Aug 02, 2024 | 11:56 AM
                  </strong>
                </div>
                <div>
                  <span style={{ color: subtextColor }}>First billing </span>
                  <strong style={{ color: textColor, fontWeight: 600 }}>
                    Aug 02, 2024 | 11:56 AM
                  </strong>
                </div>
                <div style={{ color: yellowColor, fontWeight: 600 }}>
                  Renews in 21 days
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 2. TAB NAVIGATION (Rule 3 Type 4: Underline Text Tabs)    */}
          {/* ========================================================= */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${borderColor}`,
              paddingBottom: '2px',
            }}
          >
            {/* Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 0',
                  fontSize: '13.5px',
                  fontWeight: activeTab === 'history' ? 700 : 500,
                  color: activeTab === 'history' ? yellowColor : subtextColor,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'color 0.15s ease',
                }}
              >
                Payment history
                {activeTab === 'history' && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-2px',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: yellowColor,
                      borderRadius: '2px',
                    }}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('methods')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 0',
                  fontSize: '13.5px',
                  fontWeight: activeTab === 'methods' ? 700 : 500,
                  color: activeTab === 'methods' ? yellowColor : subtextColor,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'color 0.15s ease',
                }}
              >
                Payment methods
                {activeTab === 'methods' && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-2px',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: yellowColor,
                      borderRadius: '2px',
                    }}
                  />
                )}
              </button>
            </div>

            {/* Decoupled Toolbar (Search + Filter for History, Search only for Methods) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {activeTab === 'history' ? (
                <>
                  <div style={{ position: 'relative', width: '240px' }}>
                    <input
                      type="text"
                      placeholder="Search"
                      value={searchHistory}
                      onChange={(e) => setSearchHistory(e.target.value)}
                      style={{
                        width: '100%',
                        backgroundColor: inputBg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: '8px',
                        padding: '7px 34px 7px 12px',
                        fontSize: '12.5px',
                        color: textColor,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <Search
                      size={15}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: subtextColor,
                        pointerEvents: 'none',
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFilterModalOpen(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: `1px solid ${borderColor}`,
                      backgroundColor: inputBg,
                      color: textColor,
                      fontSize: '12.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <span>Filter</span>
                    <ChevronDown size={14} color={subtextColor} />
                  </button>
                </>
              ) : (
                /* Payment Methods: Search bar only (matching Figma Image 3) */
                <div style={{ position: 'relative', width: '260px' }}>
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchCards}
                    onChange={(e) => setSearchCards(e.target.value)}
                    style={{
                      width: '100%',
                      backgroundColor: inputBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '8px',
                      padding: '7px 34px 7px 12px',
                      fontSize: '12.5px',
                      color: textColor,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <Search
                    size={15}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: subtextColor,
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* TAB 1 BODY: PAYMENT HISTORY (Matching Figma Image 1)       */}
          {/* ========================================================= */}
          {activeTab === 'history' && (
            <>
              {/* 4 Stat Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '14px',
                }}
              >
                {[
                  { label: 'Total Paid', value: '₦80,000' },
                  { label: 'Number of Renewals', value: '5' },
                  { label: 'Failed Payments', value: '2' },
                  { label: 'Successful payments', value: '2' },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    style={{
                      borderRadius: '12px',
                      border: `1px solid ${borderColor}`,
                      backgroundColor: 'transparent',
                      padding: '14px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <span style={{ fontSize: '11.5px', color: subtextColor }}>{stat.label}</span>
                    <span
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: textColor,
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment History Data Table */}
              <div
                style={{
                  borderRadius: '16px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: 'transparent',
                  overflow: 'hidden',
                }}
              >
                <div style={{ width: '100%', overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '12.5px',
                      textAlign: 'left',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          borderBottom: `1px solid ${borderColor}`,
                          color: subtextColor,
                          fontWeight: 500,
                          fontSize: '12px',
                        }}
                      >
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Txn ID</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Plan duration</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Payment method</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Date</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Amount</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHistory.map((item) => (
                        <tr
                          key={item.id}
                          style={{
                            borderBottom: `1px solid ${borderColor}`,
                            transition: 'background-color 0.15s ease',
                          }}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.backgroundColor = isLightMode
                              ? '#F9FAFB'
                              : 'rgba(255, 255, 255, 0.02)')
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.backgroundColor = 'transparent')
                          }
                        >
                          {/* Txn ID (clickable with underline -> transaction details type=subscription) */}
                          <td
                            onClick={() => {
                              const cleanId = item.txnId.replace('#', '');
                              router.push(`/transactions/${cleanId}?type=subscription`);
                            }}
                            style={{
                              padding: '16px 20px',
                              fontWeight: 600,
                              color: textColor,
                              cursor: 'pointer',
                              textDecoration: 'underline',
                            }}
                          >
                            {item.txnId}
                          </td>

                          {/* Plan Duration */}
                          <td style={{ padding: '16px 20px', color: textColor }}>
                            {item.planDuration}
                          </td>

                          {/* Payment Method */}
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600, color: textColor }}>
                                {item.cardBrand}
                              </span>
                              <span style={{ fontSize: '11px', color: subtextColor }}>
                                {item.cardNumber}
                              </span>
                            </div>
                          </td>

                          {/* Date */}
                          <td style={{ padding: '16px 20px', color: textColor, whiteSpace: 'nowrap' }}>
                            {item.date}
                          </td>

                          {/* Amount */}
                          <td
                            style={{
                              padding: '16px 20px',
                              fontWeight: 600,
                              color: textColor,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.amount}
                          </td>

                          {/* Status Pill */}
                          <td style={{ padding: '16px 20px' }}>
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                display: 'inline-block',
                                color: item.status === 'Successful' ? '#22C55E' : '#EF4444',
                                backgroundColor:
                                  item.status === 'Successful'
                                    ? 'rgba(34, 197, 94, 0.15)'
                                    : 'rgba(239, 68, 68, 0.15)',
                              }}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Standalone Pagination (Decoupled, matching Figma Image 1) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: subtextColor,
                  fontSize: '12px',
                  marginTop: '4px',
                }}
              >
                <span>1 - 100 of 5,000,045</span>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: subtextColor,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: subtextColor,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}

          {/* ========================================================= */}
          {/* TAB 2 BODY: PAYMENT METHODS (Matching Figma Image 3)       */}
          {/* ========================================================= */}
          {activeTab === 'methods' && (
            <>
              {/* Payment Methods Table */}
              <div
                style={{
                  borderRadius: '16px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: 'transparent',
                  overflow: 'hidden',
                }}
              >
                <div style={{ width: '100%', overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '12.5px',
                      textAlign: 'left',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          borderBottom: `1px solid ${borderColor}`,
                          color: subtextColor,
                          fontWeight: 500,
                          fontSize: '12px',
                        }}
                      >
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Card</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Date added</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Last used</th>
                        <th style={{ padding: '16px 20px', fontWeight: 500 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCards.map((card) => (
                        <tr
                          key={card.id}
                          style={{
                            borderBottom: `1px solid ${borderColor}`,
                            transition: 'background-color 0.15s ease',
                          }}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.backgroundColor = isLightMode
                              ? '#F9FAFB'
                              : 'rgba(255, 255, 255, 0.02)')
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.backgroundColor = 'transparent')
                          }
                        >
                          {/* Card Column */}
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600, color: textColor }}>
                                {card.cardBrand}
                              </span>
                              <span style={{ fontSize: '11px', color: subtextColor }}>
                                {card.cardNumber}
                              </span>
                            </div>
                          </td>

                          {/* Date added */}
                          <td style={{ padding: '16px 20px', color: textColor }}>
                            {card.dateAdded}
                          </td>

                          {/* Last used */}
                          <td style={{ padding: '16px 20px', color: textColor }}>
                            {card.lastUsed}
                          </td>

                          {/* Action: Delete */}
                          <td style={{ padding: '16px 20px' }}>
                            <button
                              type="button"
                              onClick={() => handleDeleteCardClick(card)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#EF4444',
                                fontWeight: 600,
                                fontSize: '12.5px',
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Standalone Pagination (Decoupled, matching Figma Image 3) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: subtextColor,
                  fontSize: '12px',
                  marginTop: '4px',
                }}
              >
                <span>1 - 100 of 5,000,045</span>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: subtextColor,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: subtextColor,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
      </div>

      {/* Right Sidebar: Continuous Vertical Line & Activity History Feed (Rule 11) */}
      <aside
        className="custom-scrollbar hide-on-mobile"
        style={{
          width: '280px',
          flexShrink: 0,
          height: '100%',
          overflowY: 'auto',
          borderLeft: `1px solid ${borderColor}`,
          padding: '20px 24px 80px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          backgroundColor: isLightMode ? '#FFFFFF' : 'transparent',
        }}
      >
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: textColor,
            }}
          >
            Activity history
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* 1. Subscription renewal successful */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription renewal successful
              </span>
              <span style={{ fontSize: '12px', color: subtextColor }}>081******098</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '2px',
                }}
              >
                <span style={{ fontSize: '11px', color: subtextColor }}>System</span>
                <span
                  style={{
                    fontSize: '10.5px',
                    color: subtextColor,
                    border: `1px solid ${borderColor}`,
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  Auto
                </span>
              </div>
              <span style={{ fontSize: '11px', color: subtextColor }}>
                March 15, 2026 | 13:25
              </span>
            </div>

            {/* 2. Subscription renewal failed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription renewal failed
              </span>
              <span style={{ fontSize: '12px', color: subtextColor }}>081******568</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '2px',
                }}
              >
                <span style={{ fontSize: '11px', color: subtextColor }}>System</span>
                <span
                  style={{
                    fontSize: '10.5px',
                    color: subtextColor,
                    border: `1px solid ${borderColor}`,
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  Auto
                </span>
              </div>
              <span style={{ fontSize: '11px', color: subtextColor }}>
                March 15, 2026 | 13:25
              </span>
            </div>

            {/* 3. Subscription activated */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription activated
              </span>
              <span style={{ fontSize: '12px', color: subtextColor }}>081******568</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '2px',
                }}
              >
                <span style={{ fontSize: '11px', color: subtextColor }}>Aku Cynthia</span>
                <span
                  style={{
                    fontSize: '10.5px',
                    color: subtextColor,
                    border: `1px solid ${borderColor}`,
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  Customer
                </span>
              </div>
              <span style={{ fontSize: '11px', color: subtextColor }}>
                March 15, 2026 | 13:25
              </span>
            </div>

            {/* 4. Subscription cancelled */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription cancelled
              </span>
              <span style={{ fontSize: '12px', color: subtextColor }}>Auto-renew disabled</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '2px',
                }}
              >
                <span style={{ fontSize: '11px', color: subtextColor }}>Aku Cynthia</span>
                <span
                  style={{
                    fontSize: '10.5px',
                    color: subtextColor,
                    border: `1px solid ${borderColor}`,
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  Customer
                </span>
              </div>
              <span style={{ fontSize: '11px', color: subtextColor }}>
                March 15, 2026 | 13:25
              </span>
            </div>

            {/* 5. Subscription activated */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: textColor }}>
                Subscription activated
              </span>
              <span style={{ fontSize: '12px', color: subtextColor }}>081******568</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '2px',
                }}
              >
                <span style={{ fontSize: '11px', color: subtextColor }}>Aku Cynthia</span>
                <span
                  style={{
                    fontSize: '10.5px',
                    color: subtextColor,
                    border: `1px solid ${borderColor}`,
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  Customer
                </span>
              </div>
              <span style={{ fontSize: '11px', color: subtextColor }}>
                March 15, 2026 | 13:25
              </span>
            </div>
          </div>
        </aside>

      {/* Modals */}
      <SubscriptionPaymentFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        isLightMode={isLightMode}
        initialFilters={filterState}
        onApplyFilters={(newFilters) => setFilterState(newFilters)}
      />

      <RetryPaymentModal
        isOpen={isRetryModalOpen}
        onClose={() => setIsRetryModalOpen(false)}
        onConfirm={() => {
          // Retry payment logic
        }}
        isLightMode={isLightMode}
      />

      <DeleteCardModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setCardToDelete(null);
        }}
        onConfirm={handleConfirmDeleteCard}
        isLightMode={isLightMode}
      />

      <CardDeletedModal
        isOpen={isCardDeletedModalOpen}
        onClose={() => setIsCardDeletedModalOpen(false)}
        isLightMode={isLightMode}
      />
    </div>
  );
};
