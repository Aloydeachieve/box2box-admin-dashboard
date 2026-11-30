import { use } from 'react';
import { Metadata } from 'next';
import { SubscriptionUserDetailView } from '@/components/transactions/SubscriptionUserDetailView';

export const metadata: Metadata = {
  title: 'Subscription Details | Box2Box Admin',
  description: 'View subscriber details, payment history, and payment methods',
};

export default function SubscriptionUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  return <SubscriptionUserDetailView subscriptionId={resolvedParams?.id} />;
}
