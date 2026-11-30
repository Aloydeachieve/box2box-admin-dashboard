'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface HeaderActionItem {
  label: string;
  onClick: () => void;
  color?: string;
  hasToggle?: boolean;
  isToggled?: boolean;
  toggleColor?: string;
  disabled?: boolean;
}

interface AdminContextType {
  headerActions: HeaderActionItem[];
  setHeaderActions: (actions: HeaderActionItem[]) => void;
  isLightMode: boolean;
  setIsLightMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  customBack: (() => void) | null;
  setCustomBack: (fn: (() => void) | null) => void;
  onFundWalletClick: (() => void) | null;
  setOnFundWalletClick: (fn: (() => void) | null) => void;
  isFundWalletActive: boolean;
  setIsFundWalletActive: (val: boolean) => void;
  fundWalletLabel: string;
  setFundWalletLabel: (val: string) => void;
  onResolveAlertClick: (() => void) | null;
  setOnResolveAlertClick: (fn: (() => void) | null) => void;
  isAlertResolved: boolean;
  setIsAlertResolved: (val: boolean) => void;
}

const AdminContext = createContext<AdminContextType>({
  headerActions: [],
  setHeaderActions: () => {},
  isLightMode: false,
  setIsLightMode: () => {},
  customBack: null,
  setCustomBack: () => {},
  onFundWalletClick: null,
  setOnFundWalletClick: () => {},
  isFundWalletActive: false,
  setIsFundWalletActive: () => {},
  fundWalletLabel: 'Fund wallet',
  setFundWalletLabel: () => {},
  onResolveAlertClick: null,
  setOnResolveAlertClick: () => {},
  isAlertResolved: false,
  setIsAlertResolved: () => {},
});

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [headerActions, setHeaderActions] = useState<HeaderActionItem[]>([]);
  const [isLightMode, setIsLightMode] = useState<boolean>(false);
  const [customBack, setCustomBack] = useState<(() => void) | null>(null);
  const [onFundWalletClick, setOnFundWalletClick] = useState<(() => void) | null>(null);
  const [isFundWalletActive, setIsFundWalletActive] = useState<boolean>(false);
  const [fundWalletLabel, setFundWalletLabel] = useState<string>('Fund wallet');
  const [onResolveAlertClick, setOnResolveAlertClick] = useState<(() => void) | null>(null);
  const [isAlertResolved, setIsAlertResolved] = useState<boolean>(false);

  return (
    <AdminContext.Provider
      value={{
        headerActions,
        setHeaderActions,
        isLightMode,
        setIsLightMode,
        customBack,
        setCustomBack,
        onFundWalletClick,
        setOnFundWalletClick,
        isFundWalletActive,
        setIsFundWalletActive,
        fundWalletLabel,
        setFundWalletLabel,
        onResolveAlertClick,
        setOnResolveAlertClick,
        isAlertResolved,
        setIsAlertResolved,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
