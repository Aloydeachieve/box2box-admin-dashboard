'use client';

import React, { useState, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { RightSidebar } from '@/components/dashboard/RightSidebar';
import { AdminProvider, useAdmin } from '@/components/layout/AdminContext';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

interface DashboardShellProps {
  children: React.ReactNode;
}

const DashboardShellInner: React.FC<DashboardShellProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    headerActions,
    isLightMode,
    setIsLightMode,
    customBack,
    onFundWalletClick,
    isFundWalletActive,
    fundWalletLabel,
    onResolveAlertClick,
    isAlertResolved,
  } = useAdmin();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isUpdateStockQuery = searchParams.get('view') === 'update-stock';
  const isUpdateUnitQuery = searchParams.get('view') === 'update-unit';
  const isEditStockQuery = searchParams.get('view') === 'edit-stock';
  const isUnitDetailQuery = searchParams.get('view') === 'unit-detail';
  const isInventoryUpdateStockPage =
    (pathname.includes('/inventory/boxes/') && pathname.includes('/update-stock')) ||
    (pathname.includes('/inventory/boxes/') && isUpdateStockQuery);

  // Derive active tab from pathname
  const getActiveTab = () => {
    if (pathname.startsWith('/box-management') || pathname.startsWith('/dashboard/box-management')) return 'box_mgt';
    if (pathname.startsWith('/box-registration') || pathname.startsWith('/dashboard/box-registration')) return 'box_regt';
    if (pathname.startsWith('/users') || pathname.startsWith('/dashboard/users')) return 'users';
    if (pathname.startsWith('/inventory') || pathname.startsWith('/dashboard/inventory')) {
      if (pathname.includes('/accessories')) return 'inventory_accessories';
      if (pathname.includes('/parts')) return 'inventory_parts';
      if (pathname.includes('/log')) return 'inventory_log';
      return 'inventory_boxes';
    }
    if (pathname.startsWith('/orders') || pathname.startsWith('/dashboard/orders')) return 'orders';
    if (pathname.startsWith('/rewards') || pathname.startsWith('/dashboard/rewards')) {
      if (pathname.includes('/point-usage') || pathname.includes('/usage')) return 'rewards_point_usage';
      return 'rewards_configuration';
    }
    if (pathname.startsWith('/admin-mgt') || pathname.startsWith('/dashboard/admin-mgt')) return 'admin_mgt';
    if (pathname.startsWith('/admin-registration') || pathname.startsWith('/dashboard/admin-registration')) return 'admin_regt';
    if (pathname.startsWith('/transactions') || pathname.startsWith('/dashboard/transactions')) return 'transactions';
    if (pathname.startsWith('/support') || pathname.startsWith('/dashboard/support')) {
      if (pathname.includes('/email')) return 'support_email';
      return 'support_reports';
    }
    if (pathname.startsWith('/fraud-alert') || pathname.startsWith('/dashboard/fraud-alert')) {
      if (pathname.includes('/configuration')) return 'fraud_config';
      return 'fraud_log';
    }
    if (pathname.startsWith('/account') || pathname.startsWith('/dashboard/account')) return 'account';
    if (pathname.startsWith('/countries') || pathname.startsWith('/dashboard/countries')) return 'countries';
    if (pathname.startsWith('/tutorials') || pathname.startsWith('/dashboard/tutorials')) return 'tutorials';
    return 'dashboard';
  };

  const isInventoryNewAccessoryPage = pathname === '/inventory/accessories/new';
  const isInventoryEditAccessoryPage =
    pathname.startsWith('/inventory/accessories/') && pathname.endsWith('/edit');
  const isInventoryCategoryDetailPage =
    pathname.startsWith('/inventory/accessories/categories/');
  const isInventoryAccessoryUpdateStockPage =
    (pathname.startsWith('/inventory/accessories/') && pathname.includes('/update-stock')) ||
    (pathname.startsWith('/inventory/accessories/') && isUpdateStockQuery);
  const isInventoryAccessoryDetailPage =
    pathname.startsWith('/inventory/accessories/') &&
    !isInventoryNewAccessoryPage &&
    !isInventoryEditAccessoryPage &&
    !isInventoryCategoryDetailPage;

  const isInventoryNewPartPage = pathname === '/inventory/parts/new';
  const isInventoryEditPartPage =
    pathname.startsWith('/inventory/parts/') && pathname.endsWith('/edit') && !pathname.includes('/unit/');
  const isInventoryPartCategoryDetailPage =
    pathname.startsWith('/inventory/parts/categories/');
  const isInventoryPartSupplierDetailPage =
    pathname.startsWith('/inventory/parts/suppliers/');

  const isInventoryPartUpdateStockPage =
    (pathname.startsWith('/inventory/parts/') && pathname.includes('/update-stock')) ||
    (pathname.startsWith('/inventory/parts/') && isUpdateStockQuery);
  const isInventoryPartEditStockPage =
    (pathname.startsWith('/inventory/parts/') && pathname.includes('/edit-stock')) ||
    (pathname.startsWith('/inventory/parts/') && pathname.includes('/unit/') && pathname.endsWith('/edit')) ||
    (pathname.startsWith('/inventory/parts/') && isEditStockQuery);
  const isInventoryPartUnitDetailPage =
    (pathname.startsWith('/inventory/parts/') && pathname.includes('/unit/') && !pathname.endsWith('/edit')) ||
    (pathname.startsWith('/inventory/parts/') && isUnitDetailQuery);

  const isInventoryPartDetailPage =
    pathname.startsWith('/inventory/parts/') &&
    !isInventoryNewPartPage &&
    !isInventoryEditPartPage &&
    !isInventoryPartCategoryDetailPage &&
    !isInventoryPartSupplierDetailPage &&
    !isInventoryPartUpdateStockPage &&
    !isInventoryPartEditStockPage &&
    !isInventoryPartUnitDetailPage;
  const isInventoryPartsMainPage = pathname === '/inventory/parts';

  // Derive header title
  const getHeaderTitle = () => {
    if (isSupportReportDetailPage || pathname.includes('/report/')) return 'View report';
    if (pathname.includes('/box-management/') || pathname.includes('/dashboard/box-management/')) return 'Box details';
    if (pathname === '/box-management' || pathname === '/dashboard/box-management') return 'Box management';
    if (pathname === '/inventory/boxes/new') return 'New box model';
    if (pathname.includes('/inventory/boxes/') && pathname.endsWith('/edit')) return 'Edit box model';
    if (isInventoryUpdateStockPage) return 'Update model stock';
    if (isInventoryAccessoryDetailPage && isUpdateUnitQuery) return 'Update unit'; // Image 3
    if (isInventoryAccessoryDetailPage && isEditStockQuery) return 'Edit accessory stock'; // Image 5
    if (isInventoryAccessoryUpdateStockPage) return 'Update accessory stock';
    if (isInventoryEditAccessoryPage) return 'Edit accessory';
    if (pathname === '/inventory/accessories/new') return 'New accessory';
    if (isInventoryNewPartPage) return 'New part';
    if (isInventoryPartUpdateStockPage) return 'Update partstock'; // Image 5
    if (isInventoryPartEditStockPage) return 'Edit part stock'; // Image 4
    if (isInventoryPartUnitDetailPage) return ''; // Image 3: clean header with back arrow & yellow Actions button
    if (isInventoryEditPartPage) return 'Edit part'; // Image 5
    if (isInventoryPartDetailPage) return ''; // Clean header with Actions button (Images 1 & 2)
    if (isInventoryPartCategoryDetailPage) return ''; // Clean header with < back arrow (Image 3)
    if (isInventoryPartSupplierDetailPage) return ''; // Clean header with < back arrow (Image 4)
    if (pathname.startsWith('/inventory/parts')) return 'Parts';
    if (isInventoryCategoryDetailPage) return ''; // Clean header with < back arrow matching Image 2
    if (isInventoryAccessoryDetailPage && isUnitDetailQuery) return ''; // Clean header with Actions button for Unit Detail (Image 4)
    if (pathname.startsWith('/inventory/accessories/')) return ''; // Clean header with Actions button for detail pages (Image 4 & 5)
    if (pathname.startsWith('/inventory/accessories')) return 'Accessories';
    if (pathname.startsWith('/inventory/log')) return 'Inventory log';
    if (pathname.startsWith('/inventory')) return 'Boxes'; // Matching Image 1 & 2
    if (pathname === '/rewards/badges/new') return 'Create badge';
    if (pathname === '/rewards/rules/new') return 'Create point earning rule';
    if (pathname.includes('/rewards/rules/') && pathname.endsWith('/edit')) return '';
    if (pathname.includes('/rewards/rules/')) return '';
    if (pathname.includes('/rewards/badges/') && pathname.endsWith('/edit')) return '';
    if (pathname.includes('/rewards/badges/')) return '';
    if (pathname === '/rewards/point-usage') return 'Point usage';
    if (pathname.startsWith('/rewards')) return 'Rewards configuration';
    if (pathname === '/admin-mgt/branches/new') return 'New Branch';
    if (pathname.startsWith('/admin-mgt/branches/') && pathname.endsWith('/edit')) return 'Edit Branch';
    if (pathname.startsWith('/admin-mgt/') && !pathname.endsWith('/new') && !pathname.endsWith('/edit') && !pathname.includes('/branches')) return '';
    if (pathname === '/admin-mgt/new') return 'New Admin';
    if (pathname.startsWith('/admin-mgt/') && pathname.endsWith('/edit')) return 'Edit Admin';
    if (pathname === '/transactions/revenue-configuration/rules/new') return 'New rule';
    if (pathname.startsWith('/transactions/revenue-configuration/rules/') && pathname.endsWith('/edit')) return 'Edit rule';
    if (pathname.startsWith('/transactions/revenue-configuration/rules/')) return 'Revenue rules details';
    if (pathname === '/transactions/revenue-configuration/promotions/new') return 'New promotion';
    if (pathname.startsWith('/transactions/revenue-configuration/promotions/') && pathname.endsWith('/edit')) return 'Edit promotion';
    if (pathname.startsWith('/transactions/revenue-configuration/promotions/')) return 'Promotion details';
    if (pathname === '/transactions/revenue-configuration/subscriptions/new') return 'New plan';
    if (pathname.startsWith('/transactions/revenue-configuration/subscriptions/') && pathname.endsWith('/edit')) return 'Edit plan';
    if (pathname.startsWith('/transactions/revenue-configuration/subscriptions/')) return 'Subscription details';
    if (pathname === '/transactions/revenue-configuration/activity') return 'Activity history';
    if (pathname.startsWith('/transactions/revenue-configuration')) return 'Revenue configuration';
    if (pathname.startsWith('/transactions/subscriptions/')) return 'Subscription details';
    if (pathname.startsWith('/transactions/bookings/')) return 'Booking details';
    if (pathname.startsWith('/transactions/') && !pathname.startsWith('/transactions/revenue-configuration') && !pathname.startsWith('/transactions/bookings') && !pathname.startsWith('/transactions/subscriptions')) return 'Transaction details';
    if (pathname.startsWith('/transactions')) return 'Transactions';
    if (isAlertDetailPage) return 'Alert detail';
    if (pathname === '/fraud-alert/configuration/new') return 'New Trigger';
    if (pathname === '/fraud-alert/configuration/edit' || (pathname.startsWith('/fraud-alert/configuration/') && pathname.endsWith('/edit'))) return 'Edit Trigger';
    if (pathname.startsWith('/fraud-alert/configuration')) return 'Fraud Alert Configuration';
    if (pathname.startsWith('/fraud-alert')) return 'Fraud Log';
    if (pathname === '/account' || pathname.startsWith('/account')) return 'Account';
    if (pathname === '/countries' || pathname.startsWith('/countries')) return 'Countries';
    if (pathname === '/tutorials/new') return 'Upload video';
    if (pathname.startsWith('/tutorials/') && pathname.endsWith('/edit')) return 'Edit video';
    if (pathname === '/tutorials' || pathname.startsWith('/tutorials')) return 'Tutorials';
    if (pathname.startsWith('/support')) return 'Support';
    if (pathname.startsWith('/orders/')) return 'Order details';
    if (pathname === '/orders') return 'Orders';
    if (pathname.includes('/activity/') && pathname.split('/activity/')[1]) return 'Booking details';
    if (pathname.endsWith('/activity')) return 'Activity history';
    if ((pathname.startsWith('/users/') || pathname.startsWith('/dashboard/users/')) && !pathname.includes('/activity')) return ''; // Clean header for Profile
    if (pathname === '/users' || pathname === '/dashboard/users') return 'Users';
    if (pathname === '/dashboard') return 'Dashboard';
    return 'Dashboard';
  };

  const isViewReportPage = pathname.includes('/report/');
  const isBoxDetailsPage = (pathname.includes('/box-management/') || pathname.includes('/dashboard/box-management/')) && !isViewReportPage;
  const isUserProfilePage = (pathname.startsWith('/users/') || pathname.startsWith('/dashboard/users/')) && !pathname.includes('/activity') && pathname !== '/users' && pathname !== '/dashboard/users';
  const isActivityPage = pathname.endsWith('/activity');
  const isOrderDetailPage = pathname.startsWith('/orders/') && pathname !== '/orders';
  const isCreateBadgePage = pathname === '/rewards/badges/new';
  const isCreatePointRulePage = pathname === '/rewards/rules/new';
  const isPointRuleDetailPage = pathname.startsWith('/rewards/rules/') && !pathname.endsWith('/new') && !pathname.endsWith('/edit');
  const isEditPointRulePage = pathname.startsWith('/rewards/rules/') && pathname.endsWith('/edit');
  const isBadgeDetailPage = pathname.startsWith('/rewards/badges/') && !pathname.endsWith('/new') && !pathname.endsWith('/edit');
  const isEditBadgePage = pathname.startsWith('/rewards/badges/') && pathname.endsWith('/edit');
  const isNewAdminPage = pathname === '/admin-mgt/new';
  const isEditAdminPage = pathname.startsWith('/admin-mgt/') && pathname.endsWith('/edit');
  const isBranchNewPage = pathname === '/admin-mgt/branches/new';
  const isBranchEditPage = pathname.startsWith('/admin-mgt/branches/') && pathname.endsWith('/edit');
  const isAdminDetailPage = pathname.startsWith('/admin-mgt/') && !pathname.endsWith('/new') && !pathname.endsWith('/edit') && !pathname.includes('/branches');
  const isRevenueRuleNewPage = pathname === '/transactions/revenue-configuration/rules/new';
  const isRevenueRuleEditPage = pathname.startsWith('/transactions/revenue-configuration/rules/') && pathname.endsWith('/edit');
  const isRevenueRuleDetailPage = pathname.startsWith('/transactions/revenue-configuration/rules/') && !isRevenueRuleNewPage && !isRevenueRuleEditPage;
  const isPromotionNewPage = pathname === '/transactions/revenue-configuration/promotions/new';
  const isPromotionEditPage = pathname.startsWith('/transactions/revenue-configuration/promotions/') && pathname.endsWith('/edit');
  const isPromotionDetailPage = pathname.startsWith('/transactions/revenue-configuration/promotions/') && !isPromotionNewPage && !isPromotionEditPage;
  const isSubscriptionNewPage = pathname === '/transactions/revenue-configuration/subscriptions/new';
  const isSubscriptionEditPage = pathname.startsWith('/transactions/revenue-configuration/subscriptions/') && pathname.endsWith('/edit');
  const isSubscriptionDetailPage = pathname.startsWith('/transactions/revenue-configuration/subscriptions/') && !isSubscriptionNewPage && !isSubscriptionEditPage;
  const isBookingDetailPage =
    pathname.startsWith('/transactions/bookings/') ||
    (pathname.includes('/activity/') && !!pathname.split('/activity/')[1]);
  const isSubscriptionUserDetailPage = pathname.startsWith('/transactions/subscriptions');
  const isTransactionDetailPage =
    pathname.startsWith('/transactions/') &&
    !pathname.startsWith('/transactions/revenue-configuration') &&
    !pathname.startsWith('/transactions/bookings') &&
    !pathname.startsWith('/transactions/subscriptions');
  const isRevenueConfigActivityPage = pathname === '/transactions/revenue-configuration/activity';
  const isRevenueConfigPage = pathname.startsWith('/transactions/revenue-configuration');
  const isTransactionsPage = pathname.startsWith('/transactions');
  const isMainTransactionsPage = pathname === '/transactions' || pathname === '/dashboard/transactions';

  const isInventoryNewModelPage = pathname === '/inventory/boxes/new';
  const isInventoryEditModelPage = pathname.includes('/inventory/boxes/') && pathname.endsWith('/edit');
  const isInventoryModelDetailPage = pathname.includes('/inventory/boxes/') && !pathname.includes('/unit/') && !isInventoryNewModelPage && !isInventoryEditModelPage && !isInventoryUpdateStockPage;
  const isInventoryUnitDetailPage = pathname.includes('/inventory/boxes/') && pathname.includes('/unit/');
  const isInventoryDetailPage = isInventoryModelDetailPage || isInventoryUnitDetailPage;

  const isSupportReportDetailPage =
    pathname.startsWith('/support/reports/') ||
    pathname.startsWith('/support/report/');

  const isNewTriggerPage = pathname === '/fraud-alert/configuration/new';
  const isEditTriggerPage =
    pathname === '/fraud-alert/configuration/edit' ||
    (pathname.startsWith('/fraud-alert/configuration/') && pathname.endsWith('/edit'));
  const isFraudConfigurationPage =
    pathname === '/fraud-alert/configuration' || pathname === '/dashboard/fraud-alert/configuration';

  const isRevenueConfigMainPage =
    pathname === '/transactions/revenue-configuration' ||
    pathname === '/dashboard/transactions/revenue-configuration';

  const isAlertDetailPage =
    pathname.startsWith('/fraud-alert/') &&
    !pathname.startsWith('/fraud-alert/configuration');

  const isInventoryLogPage =
    pathname === '/inventory/log' || pathname === '/dashboard/inventory/log';
  const isPointUsagePage =
    pathname === '/rewards/point-usage' || pathname === '/dashboard/rewards/point-usage';
  const isAccountPage =
    pathname === '/account' || pathname.startsWith('/account') || pathname.startsWith('/dashboard/account');
  const isUploadTutorialPage = pathname === '/tutorials/new';
  const isEditTutorialPage = pathname.startsWith('/tutorials/') && pathname.endsWith('/edit');

  const isSplitLayoutPage =
    isBookingDetailPage ||
    isTransactionDetailPage ||
    isUserProfilePage ||
    isSubscriptionUserDetailPage ||
    isRevenueRuleDetailPage ||
    isPromotionDetailPage ||
    isSubscriptionDetailPage ||
    isRevenueConfigMainPage ||
    isBoxDetailsPage ||
    isViewReportPage ||
    isAdminDetailPage ||
    isSupportReportDetailPage ||
    isAlertDetailPage ||
    isFraudConfigurationPage ||
    isInventoryDetailPage ||
    isInventoryAccessoryDetailPage ||
    isInventoryCategoryDetailPage ||
    isInventoryPartDetailPage ||
    isInventoryPartUnitDetailPage ||
    isInventoryPartCategoryDetailPage ||
    isInventoryPartSupplierDetailPage ||
    isInventoryLogPage ||
    isOrderDetailPage ||
    isPointRuleDetailPage ||
    isBadgeDetailPage ||
    isCreateBadgePage ||
    isCreatePointRulePage ||
    isEditPointRulePage ||
    isEditBadgePage ||
    isPointUsagePage ||
    isAccountPage;

  const showBack =
    isUploadTutorialPage ||
    isEditTutorialPage ||
    isNewAdminPage ||
    isEditAdminPage ||
    isBranchNewPage ||
    isBranchEditPage ||
    isAdminDetailPage ||
    isCreateBadgePage ||
    isCreatePointRulePage ||
    isPointRuleDetailPage ||
    isEditPointRulePage ||
    isBadgeDetailPage ||
    isEditBadgePage ||
    isOrderDetailPage ||
    isViewReportPage ||
    isBoxDetailsPage ||
    isUserProfilePage ||
    isRevenueConfigPage ||
    isActivityPage ||
    isBookingDetailPage ||
    isSubscriptionUserDetailPage ||
    isTransactionDetailPage ||
    isInventoryDetailPage ||
    isInventoryNewModelPage ||
    isInventoryEditModelPage ||
    isInventoryUpdateStockPage ||
    isInventoryNewAccessoryPage ||
    isInventoryEditAccessoryPage ||
    isInventoryCategoryDetailPage ||
    isInventoryAccessoryUpdateStockPage ||
    isInventoryAccessoryDetailPage ||
    isInventoryNewPartPage ||
    isInventoryEditPartPage ||
    isInventoryPartCategoryDetailPage ||
    isInventoryPartSupplierDetailPage ||
    isInventoryPartDetailPage ||
    isInventoryPartUpdateStockPage ||
    isInventoryPartEditStockPage ||
    isInventoryPartUnitDetailPage ||
    isSupportReportDetailPage ||
    isAlertDetailPage ||
    isNewTriggerPage ||
    isEditTriggerPage;

  const showAction =
    (isViewReportPage ||
      isSupportReportDetailPage ||
      isBoxDetailsPage ||
      isUserProfilePage ||
      isAdminDetailPage ||
      isRevenueRuleDetailPage ||
      isPromotionDetailPage ||
      isSubscriptionDetailPage ||
      isSubscriptionUserDetailPage ||
      isInventoryDetailPage ||
      isInventoryAccessoryDetailPage ||
      isInventoryPartDetailPage ||
      isInventoryPartUnitDetailPage ||
      isPointRuleDetailPage ||
      isBadgeDetailPage) &&
    !isAlertDetailPage &&
    !isRevenueRuleNewPage &&
    !isRevenueRuleEditPage &&
    !isPromotionNewPage &&
    !isPromotionEditPage &&
    !isSubscriptionNewPage &&
    !isSubscriptionEditPage &&
    !isBookingDetailPage &&
    !isTransactionDetailPage &&
    !isInventoryNewModelPage &&
    !isInventoryEditModelPage &&
    !isInventoryUpdateStockPage &&
    !isInventoryNewAccessoryPage &&
    !isInventoryEditAccessoryPage &&
    !isInventoryAccessoryUpdateStockPage &&
    !isUpdateUnitQuery &&
    !isEditStockQuery &&
    !isInventoryCategoryDetailPage &&
    !isInventoryNewPartPage &&
    !isInventoryEditPartPage &&
    !isInventoryPartCategoryDetailPage &&
    !isInventoryPartSupplierDetailPage &&
    !isInventoryPartUpdateStockPage &&
    !isInventoryPartEditStockPage &&
    !isInventoryPartsMainPage;

  const handleBack = () => {
    if (customBack) {
      customBack();
      return;
    }
    if (isUploadTutorialPage || isEditTutorialPage) {
      router.push('/tutorials');
      return;
    }
    if (isAlertDetailPage) {
      router.push('/fraud-alert');
      return;
    }
    if (isNewTriggerPage || isEditTriggerPage) {
      router.push('/fraud-alert/configuration');
      return;
    }
    if (isEditPointRulePage) {
      const parts = pathname.split('/edit');
      router.push(parts[0] || '/rewards');
      return;
    }
    if (isEditBadgePage) {
      const parts = pathname.split('/edit');
      router.push(parts[0] || '/rewards');
      return;
    }
    if (isCreateBadgePage || isCreatePointRulePage || isPointRuleDetailPage || isBadgeDetailPage) {
      router.push('/rewards');
      return;
    }
    if (isInventoryEditPartPage) {
      const parts = pathname.split('/edit');
      router.push(parts[0] || '/inventory/parts');
      return;
    }
    if (isInventoryPartCategoryDetailPage || isInventoryPartSupplierDetailPage || isInventoryNewPartPage) {
      router.push('/inventory/parts');
      return;
    }
    if (isInventoryPartDetailPage) {
      router.push('/inventory/parts');
      return;
    }
    if (isInventoryAccessoryUpdateStockPage) {
      router.push(`${pathname}?view=units`);
      return;
    }
    if (isInventoryEditAccessoryPage) {
      const parts = pathname.split('/edit');
      router.push(parts[0] || '/inventory/accessories');
      return;
    }
    if (isInventoryCategoryDetailPage) {
      router.push('/inventory/accessories');
      return;
    }
    if (isInventoryNewAccessoryPage) {
      router.push('/inventory/accessories');
      return;
    }
    if (isInventoryAccessoryDetailPage) {
      router.push('/inventory/accessories');
      return;
    }
    if (isInventoryNewModelPage) {
      router.push('/inventory');
    } else if (isInventoryEditModelPage) {
      const parts = pathname.split('/edit');
      router.push(parts[0] || '/inventory');
    } else if (isInventoryUpdateStockPage) {
      if (isUpdateStockQuery) {
        router.push(`${pathname}?view=units`);
      } else {
        const parts = pathname.split('/update-stock');
        router.push(parts[0] ? `${parts[0]}?view=units` : '/inventory');
      }
    } else if (isInventoryUnitDetailPage) {
      const parts = pathname.split('/unit/');
      router.push(parts[0] ? `${parts[0]}?view=units` : '/inventory');
    } else if (isInventoryModelDetailPage) {
      router.push('/inventory');
    } else if (isViewReportPage) {
      // Extract the boxId from the url e.g. /box-management/[id]/report/[reportId]
      const parts = pathname.split('/');
      const reportIndex = parts.indexOf('report');
      if (reportIndex > 1) {
        const boxId = parts[reportIndex - 1];
        router.push(pathname.includes('/dashboard/') ? `/dashboard/box-management/${boxId}` : `/box-management/${boxId}`);
        return;
      }
      router.back();
    } else if (
      isRevenueRuleNewPage ||
      isRevenueRuleEditPage ||
      isRevenueRuleDetailPage ||
      isRevenueConfigActivityPage ||
      isPromotionNewPage ||
      isPromotionEditPage ||
      isPromotionDetailPage ||
      isSubscriptionNewPage ||
      isSubscriptionEditPage ||
      isSubscriptionDetailPage
    ) {
      router.push('/transactions/revenue-configuration');
      return;
    } else if (isSubscriptionUserDetailPage) {
      router.push('/transactions');
      return;
    } else if (isBookingDetailPage || isTransactionDetailPage) {
      router.push('/transactions');
      return;
    } else if (isRevenueConfigPage) {
      router.push('/transactions');
      return;
    } else if (pathname.startsWith('/orders/')) {
      router.push('/orders');
      return;
    } else if (isNewAdminPage || isEditAdminPage || isBranchNewPage || isBranchEditPage || isAdminDetailPage) {
      router.push('/admin-mgt');
      return;
    } else if (isBoxDetailsPage) {
      router.push(pathname.includes('/dashboard/') ? '/dashboard/box-management' : '/box-management');
    } else if (isBookingDetailPage) {
      router.back();
    } else if (isActivityPage) {
      router.back();
    } else if (isUserProfilePage) {
      router.push(pathname.includes('/dashboard/') ? '/dashboard/users' : '/users');
    } else {
      router.back();
    }
  };

  const handleSelectTab = (tab: string) => {
    setMobileSidebarOpen(false);
    switch (tab) {
      case 'dashboard':
        router.push('/dashboard');
        break;
      case 'users':
        router.push('/users');
        break;
      case 'box_mgt':
      case 'boxes':
        router.push('/box-management');
        break;
      case 'inventory':
      case 'inventory_boxes':
        router.push('/inventory');
        break;
      case 'inventory_accessories':
        router.push('/inventory/accessories');
        break;
      case 'inventory_parts':
        router.push('/inventory/parts');
        break;
      case 'inventory_log':
        router.push('/inventory/log');
        break;
      case 'orders':
        router.push('/orders');
        break;
      case 'rewards':
      case 'rewards_configuration':
        router.push('/rewards');
        break;
      case 'rewards_point_usage':
        router.push('/rewards/point-usage');
        break;
      case 'admin_mgt':
        router.push('/admin-mgt');
        break;
      case 'transactions':
        router.push('/transactions');
        break;
      case 'support':
      case 'support_reports':
        router.push('/support');
        break;
      case 'support_email':
        router.push('/support/email');
        break;
      case 'fraud_alert':
      case 'fraud_log':
        router.push('/fraud-alert');
        break;
      case 'fraud_config':
        router.push('/fraud-alert/configuration');
        break;
      case 'account':
        router.push('/account');
        break;
      case 'countries':
        router.push('/countries');
        break;
      case 'tutorials':
        router.push('/tutorials');
        break;
      default:
        router.push('/dashboard');
        break;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        maxHeight: '100vh',
        overflow: 'hidden',
        backgroundColor: isLightMode ? '#F4F5F7' : '#0B0B0C',
        color: isLightMode ? '#111827' : '#FFFFFF',
        fontFamily: 'var(--font-outfit), sans-serif',
        transition: 'background-color 0.2s, color 0.2s',
      }}
    >
      {/* 1. Left Navigation Sidebar */}
      <div
        className={mobileSidebarOpen ? 'sidebar-mobile-visible' : 'sidebar-desktop-wrapper'}
        style={{ height: '100vh', flexShrink: 0 }}
      >
        <DashboardSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          activeTab={getActiveTab()}
          isLightMode={isLightMode}
          onSelectTab={handleSelectTab}
        />
      </div>

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 45,
          }}
          className="show-on-mobile-btn"
        />
      )}

      {/* 2. Main Layout Area */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          maxHeight: '100vh',
          overflow: 'hidden',
        }}
      >
        {/* Full-width Top Header */}
        <DashboardHeader
          title={getHeaderTitle()}
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onToggleRightSidebar={() => setRightSidebarOpen(!rightSidebarOpen)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLightMode={isLightMode}
          onToggleTheme={() => setIsLightMode(!isLightMode)}
          showBack={showBack}
          onBack={handleBack}
          showAction={showAction}
          actionItems={headerActions}
          headerExtra={
            isMainTransactionsPage ? (
              <button
                type="button"
                onClick={() => router.push('/transactions/revenue-configuration')}
                style={{
                  backgroundColor: '#F5C842',
                  color: '#000000',
                  fontWeight: 700,
                  fontSize: '13px',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 18px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(245, 200, 66, 0.25)',
                }}
              >
                <span>Revenue configuration</span>
                <Box2BoxPulsingBadge size={14} inverted={false} />
              </button>
            ) : isTransactionDetailPage ? (
              <button
                type="button"
                onClick={() => {
                  if (isFundWalletActive) {
                    onFundWalletClick?.();
                  }
                }}
                style={{
                  background: isFundWalletActive
                    ? 'linear-gradient(91.38deg, #F7DF1E 27.12%, #C6B218 68.33%)'
                    : '#352F17',
                  color: isFundWalletActive ? '#000000' : '#736B42',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '7px 16px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: isFundWalletActive ? 'pointer' : 'not-allowed',
                  boxShadow: isFundWalletActive
                    ? '0 2px 8px rgba(245, 200, 66, 0.25)'
                    : 'none',
                  transition: 'opacity 0.15s ease',
                }}
              >
                <span>{fundWalletLabel || (searchParams.get('type') === 'subscription' ? 'Refund' : 'Fund wallet')}</span>
                <Box2BoxPulsingBadge size={14} inverted={false} />
              </button>
            ) : isAlertDetailPage ? (
              <button
                type="button"
                onClick={() => {
                  if (!isAlertResolved) {
                    onResolveAlertClick?.();
                  }
                }}
                style={{
                  backgroundColor: isAlertResolved ? '#352F17' : '#F5C842',
                  color: isAlertResolved ? '#736B42' : '#000000',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '7px 16px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: isAlertResolved ? 'not-allowed' : 'pointer',
                  boxShadow: isAlertResolved
                    ? 'none'
                    : '0 2px 8px rgba(245, 200, 66, 0.25)',
                  transition: 'opacity 0.15s ease',
                }}
              >
                <span>Mark as resolved</span>
                <Box2BoxPulsingBadge size={14} inverted={false} />
              </button>
            ) : undefined
          }
        />

        {/* Content container underneath Header */}
        <div
          style={{
            display: 'flex',
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          {/* Scrollable Body Content */}
          <main
            style={{
              flex: 1,
              minWidth: 0,
              padding: isSplitLayoutPage ? '0px' : '20px 24px 0px 24px',
              overflowY: isSplitLayoutPage ? 'hidden' : 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: isSplitLayoutPage ? '0px' : '20px',
              height: '100%',
              boxSizing: 'border-box',
            }}
          >
            {children}

            {/* Guaranteed visible bottom breathing room so cards/tables NEVER touch the bottom edge of screen! */}
            {!isSplitLayoutPage && !isActivityPage && (
              <div
                style={{
                  height: '72px',
                  minHeight: '72px',
                  width: '100%',
                  flexShrink: 0,
                  pointerEvents: 'none',
                }}
                aria-hidden="true"
              />
            )}
          </main>

          {/* 3. Right Sidebar: only rendered on /dashboard overview */}
          {(pathname === '/dashboard' || pathname === '/') && (
            <div className={rightSidebarOpen ? 'right-sidebar-mobile-visible' : 'right-sidebar-desktop-wrapper'}>
              <RightSidebar isLightMode={isLightMode} onClose={() => setRightSidebarOpen(false)} />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Right Sidebar Backdrop */}
      {rightSidebarOpen && (
        <div
          onClick={() => setRightSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 45,
          }}
          className="show-on-mobile-btn"
        />
      )}

      <style jsx global>{`
        /* Responsive Breakpoints */
        @media (max-width: 1200px) {
          .right-sidebar-desktop-wrapper {
            display: none !important;
          }
          .top-overview-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (min-width: 1201px) {
          .right-sidebar-desktop-wrapper {
            display: block !important;
            flex-shrink: 0;
            height: 100%;
          }
          .show-on-mobile-btn {
            display: none !important;
          }
        }

        @media (max-width: 768px) {
          .sidebar-desktop-wrapper {
            display: none !important;
          }
          .hide-on-small-mobile {
            display: none !important;
          }
          .top-overview-grid {
            grid-template-columns: 1fr !important;
          }
        }

        /* Mobile Off-canvas Drawer Styles */
        .sidebar-mobile-visible {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 50;
          display: block !important;
          animation: slideInLeft 0.2s ease-out;
        }

        .right-sidebar-mobile-visible {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          z-index: 50;
          display: block !important;
          animation: slideInRight 0.2s ease-out;
        }

        /* Elegant thin scrollbar matching Dashboard overview */
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.12);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.22);
        }

        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }

        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {
  return (
    <AdminProvider>
      <Suspense fallback={null}>
        <DashboardShellInner>{children}</DashboardShellInner>
      </Suspense>
    </AdminProvider>
  );
};
