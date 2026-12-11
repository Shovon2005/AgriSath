'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LandingHero } from '@/components/landing/LandingHero';
import { ModulesGrid } from '@/components/landing/ModulesGrid';
import { WorkflowPreview } from '@/components/landing/WorkflowPreview';
import { LiveScenariosSection } from '@/components/landing/LiveScenariosSection';
import { BenchmarksSnapshot } from '@/components/landing/BenchmarksSnapshot';
import { LandingCtaBand } from '@/components/landing/LandingCtaBand';

function LandingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const demo = searchParams.get('demo');
    const restore = searchParams.get('restore');
    if (demo) {
      router.replace(`/workbench?demo=${encodeURIComponent(demo)}`);
    } else if (restore) {
      router.replace(`/workbench?restore=${encodeURIComponent(restore)}`);
    }
  }, [searchParams, router]);

  return (
    <div className="space-y-8">
      <LandingHero />
      <ModulesGrid />
      <WorkflowPreview />
      <LiveScenariosSection />
      <BenchmarksSnapshot />
      <LandingCtaBand />
    </div>
  );
}

export default function HomePage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-8">
          <LandingHero />
          <ModulesGrid />
        </div>
      }
    >
      <LandingPageContent />
    </React.Suspense>
  );
}
