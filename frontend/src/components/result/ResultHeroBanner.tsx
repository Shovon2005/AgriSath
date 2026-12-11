'use client';

import React from 'react';
import Link from 'next/link';
import { Sprout, FileDown, ArrowLeft, History, Award } from 'lucide-react';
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
    <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-900 via-agri-900 to-slate-900 text-white p-6 sm:p-8 shadow-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Badge variant="optimal" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
            <Award className="w-3.5 h-3.5" />
            <span>Primary AI Crop Recommendation</span>
          </Badge>
          {prediction.model_name && (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
              {prediction.model_name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              New Advisory
            </Button>
          </Link>
          <Link href="/history">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<History className="w-3.5 h-3.5" />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              History
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            isLoading={isDownloadingPdf}
            onClick={onDownloadPdf}
            leftIcon={<FileDown className="w-4 h-4" />}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold border-0"
          >
            Download PDF Report
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <Sprout className="w-9 h-9 text-emerald-300" />
          </div>
          <div>
            <div className="text-xs font-semibold text-emerald-200/80 uppercase tracking-wider">
              {location || 'Local Farm'} &bull; {season || 'Whole Year'}
            </div>
            <h1 className="text-3xl sm:text-5xl font-black capitalize tracking-tight text-white mt-0.5">
              {prediction.recommended_crop}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl px-5 py-3.5 shrink-0">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/80">
              Model Confidence
            </div>
            <div className="text-3xl font-black font-mono text-emerald-300">
              {prediction.confidence.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {prediction.caveat && (
        <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-emerald-100/90">
          <strong>Data-Driven Scope:</strong> {prediction.caveat}
        </div>
      )}
    </section>
  );
}
