'use client';

import React from 'react';
import { useAdmin } from '@/components/layout/AdminContext';
import { TriggerForm, TriggerFormData } from './TriggerForm';

const PREFILLED_TRIGGER_DATA: TriggerFormData = {
  triggerType: 'Report',
  metric: 'Theft',
  condition: 'Equal to',
  threshold: '3',
  thresholdType: 'Fixed amount',
  timeValue: '7',
  timeWindow: 'Days',
  scope: 'Per Box',
  scopeRadiusDistance: '1',
  autoEvent: ['Disable box', 'Make unavailable'],
};

export const EditTriggerView: React.FC = () => {
  const { isLightMode } = useAdmin();
  return <TriggerForm mode="edit" initialData={PREFILLED_TRIGGER_DATA} isLightMode={isLightMode} />;
};
