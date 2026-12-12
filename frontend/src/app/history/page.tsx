import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HistoryClient } from '@/components/history/HistoryClient';
import { Container, SkeletonCard } from '@/components/ui';

export const metadata: Metadata = { title: 'History', description: 'Saved AgriSathi assessments.' };

export default function HistoryPage() {
  return (
    <Suspense fallback={<Container className="py-12"><SkeletonCard lines={5} /></Container>}>
      <HistoryClient />
    </Suspense>
  );
}
