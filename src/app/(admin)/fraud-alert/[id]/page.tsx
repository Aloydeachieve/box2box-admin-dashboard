'use client';

import React, { use, Suspense } from 'react';
import { AlertDetailView } from '@/components/fraud/AlertDetailView';
import { useAdmin } from '@/components/layout/AdminContext';

function AlertDetailContent({ alertId }: { alertId: string }) {
  const { isLightMode } = useAdmin();
  return <AlertDetailView alertId={alertId} isLightMode={isLightMode} />;
}

export default function AlertDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const alertId = resolvedParams?.id || '12345';

  return (
    <Suspense fallback={<div style={{ padding: '24px', color: '#8E8E93' }}>Loading alert details...</div>}>
      <AlertDetailContent alertId={alertId} />
    </Suspense>
  );
}
