'use client';

import React, { Suspense } from 'react';
import { FraudLogView } from '@/components/fraud/FraudLogView';
import { useAdmin } from '@/components/layout/AdminContext';

function FraudLogPageContent() {
  const { isLightMode } = useAdmin();
  return <FraudLogView isLightMode={isLightMode} />;
}

export default function FraudAlertPage() {
  return (
    <Suspense fallback={<div style={{ padding: '24px', color: '#8E8E93' }}>Loading Fraud Log...</div>}>
      <FraudLogPageContent />
    </Suspense>
  );
}
