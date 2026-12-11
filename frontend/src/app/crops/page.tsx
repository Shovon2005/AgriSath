'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Search, Sprout } from 'lucide-react';
import { api } from '@/lib/api';
import { CropProfile } from '@/types/api';
import { BASELINE_RICE_PARAMS } from '@/lib/constants';
import { saveRestoreInputs } from '@/lib/storage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiOfflineBanner } from '@/components/ui/ApiOfflineBanner';
import { EmptyState } from '@/components/ui/EmptyState';
import { CropEnvelopeCard } from '@/components/crops/CropEnvelopeCard';
import { cn } from '@/lib/utils';

const WATER_FILTERS = ['All', 'Low', 'Medium', 'High'] as const;

export default function CropsPage() {
  const router = useRouter();
  const [crops, setCrops] = useState<Record<string, CropProfile>>({});
  const [search, setSearch] = useState('');
  const [waterFilter, setWaterFilter] = useState<(typeof WATER_FILTERS)[number]>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCrops = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.fetchCrops();
      setCrops(res.crops || {});
    } catch (err: any) {
      setError(err.message || 'Failed to fetch crop agronomic profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCrops();
  }, [loadCrops]);

  const handleTestInStudio = (_cropKey: string, profile: CropProfile) => {
    const phMid = profile.ph_range
      ? Number(((profile.ph_range[0] + profile.ph_range[1]) / 2).toFixed(1))
      : 6.5;
    const tempMid = profile.temp_range
      ? Number(((profile.temp_range[0] + profile.temp_range[1]) / 2).toFixed(1))
      : 25.0;
    const rainMid = profile.rainfall_range
      ? Number(((profile.rainfall_range[0] + profile.rainfall_range[1]) / 2).toFixed(1))
      : 120.0;

    saveRestoreInputs({
      ...BASELINE_RICE_PARAMS,
      N: profile.optimal_n ?? BASELINE_RICE_PARAMS.N,
      P: profile.optimal_p ?? BASELINE_RICE_PARAMS.P,
      K: profile.optimal_k ?? BASELINE_RICE_PARAMS.K,
      ph: phMid,
      temperature: tempMid,
      rainfall: rainMid,
      soil_type: (profile.ideal_soils?.[0] as any) || 'Loamy',
      season: (profile.season as any) || 'Whole Year',
    });
    router.push('/workbench?restore=1');
  };

  const entries = Object.entries(crops).filter(([key, prof]) => {
    const matchesSearch =
      !search.trim() ||
      key.toLowerCase().includes(search.toLowerCase()) ||
      (prof.display_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (prof.category || '').toLowerCase().includes(search.toLowerCase());
    const matchesWater =
      waterFilter === 'All' || (prof.water_demand || 'Medium') === waterFilter;
    return matchesSearch && matchesWater;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Agronomic Knowledge Base"
        badgeIcon={<BookOpen className="w-3.5 h-3.5" />}
        title="22-Crop Agronomic Envelopes"
        description="Live crop profiles served from the backend knowledge base. Inspect optimal NPK, pH, temperature, and water demand, or test any crop envelope directly in the Decision Studio."
      />

      {error && <ApiOfflineBanner message={error} onRetry={loadCrops} />}

      <Card className="p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">Water Demand:</span>
            <div className="inline-flex bg-neutral-100 p-1 rounded-lg border border-neutral-200">
              {WATER_FILTERS.map((wf) => (
                <button
                  key={wf}
                  type="button"
                  onClick={() => setWaterFilter(wf)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                    waterFilter === wf
                      ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                      : 'text-neutral-600 hover:text-neutral-900'
                  )}
                >
                  {wf}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crop or category..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:border-agri-700"
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<Sprout className="w-7 h-7" />}
          title="No Crops Found"
          description="No crop profiles match your search or water-demand filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setWaterFilter('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {entries.map(([key, profile]) => (
            <CropEnvelopeCard
              key={key}
              cropKey={key}
              profile={profile}
              onTestInStudio={handleTestInStudio}
            />
          ))}
        </div>
      )}
    </div>
  );
}
