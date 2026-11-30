'use client';

import React from 'react';
import { useAdmin } from '@/components/layout/AdminContext';
import { TriggerForm } from './TriggerForm';

export const NewTriggerView: React.FC = () => {
  const { isLightMode } = useAdmin();
  return <TriggerForm mode="create" isLightMode={isLightMode} />;
};
