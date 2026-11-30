'use client';

import React from 'react';
import { FraudConfigurationView } from '@/components/fraud/configuration/FraudConfigurationView';
import { useAdmin } from '@/components/layout/AdminContext';

export default function FraudConfigurationPage() {
  const { isLightMode } = useAdmin();
  return <FraudConfigurationView isLightMode={isLightMode} />;
}
