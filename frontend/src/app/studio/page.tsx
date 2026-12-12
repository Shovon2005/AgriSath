import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StudioClient } from '@/components/studio/StudioClient';
import { SkeletonCard } from '@/components/ui';

export const metadata: Metadata = { title: 'Studio', description: 'Enter soil, climate and farm-management inputs and run an explainable assessment.' };

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><SkeletonCard lines={4} /></div>}>
      <StudioClient />
    </Suspense>
  );
}
