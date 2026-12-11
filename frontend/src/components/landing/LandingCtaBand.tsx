'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function LandingCtaBand() {
  return (
    <section className="surface-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-agri-700">
      <div className="space-y-1 max-w-xl">
        <h2 className="text-base sm:text-lg font-bold text-neutral-900">
          Ready to analyze your field data?
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600">
          Enter soil and climate measurements in the Input Workbench, browse all 22 crop profiles,
          or review past assessments.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link href="/crops">
          <Button variant="outline" size="md">
            Crop Profiles
          </Button>
        </Link>
        <Link href="/history">
          <Button variant="outline" size="md">
            Past Reports
          </Button>
        </Link>
        <Link href="/workbench">
          <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Open Workbench
          </Button>
        </Link>
      </div>
    </section>
  );
}
