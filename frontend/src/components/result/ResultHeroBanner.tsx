'use client';

import React from 'react';
import Link from 'next/link';
import { FileDown, ArrowLeft, History } from 'lucide-react';
import { PredictionResult } from '@/types/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CaveatCallout } from '@/components/ui/CaveatCallout';

interface ResultHeroBannerProps {
  prediction: PredictionResult;
  location?: string;
  season?: string;
  isDownloadingPdf: boolean;
  onDownloadPdf: () => void;
}

export function ResultHeroBanner({
  prediction,
  location,
  season,
  isDownloadingPdf,
  onDownloadPdf,
}: ResultHeroBannerProps) {
  return (
    <section className="bg-white border border-neutral-200 border-l-4 border-l-agri-700 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            <span className="font-semibold uppercase tracking-wider text-agri-700">
              Primary Crop Recommendation
            </span>
            <span>&middot;</span>
            <span>{location || 'Local Farm'}</span>
            <span>&middot;</span>
            <span>{season || 'Whole Year'}</span>
            {prediction.model_name && (
              <Badge variant="neutral" className="font-mono">
                {prediction.model_name}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-baseline gap-4 pt-1">
            <h1 className="text-2xl sm:text-3xl font-bold capitalize tracking-tight text-neutral-900">
              {prediction.recommended_crop}
            </h1>
            <span className="text-sm font-mono tabular-nums font-semibold text-agri-800 bg-agri-50 border border-agri-200 px-2.5 py-0.5 rounded-md">
              {prediction.confidence.toFixed(1)}% confidence
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/workbench">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
              New Analysis
            </Button>
          </Link>
          <Link href="/history">
            <Button variant="outline" size="sm" leftIcon={<History className="w-3.5 h-3.5" />}>
              History
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            isLoading={isDownloadingPdf}
            onClick={onDownloadPdf}
            leftIcon={<FileDown className="w-3.5 h-3.5" />}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {prediction.caveat && (
        <CaveatCallout title="Model Scope" text={prediction.caveat} />
      )}
    </section>
  );
}
