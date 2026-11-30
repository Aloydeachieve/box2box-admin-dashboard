'use client';

import React, { use } from 'react';
import { SupportReportDetailView } from '@/components/support/SupportReportDetailView';

export default function SupportReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const reportId = resolvedParams?.id || '123456';

  return <SupportReportDetailView reportId={reportId} />;
}
