'use client';

import React from 'react';
import { Sprout, Droplets, Sliders, Thermometer, FlaskConical } from 'lucide-react';
import { CropProfile } from '@/types/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface CropEnvelopeCardProps {
  cropKey: string;
  profile: CropProfile;
  onTestInStudio: (cropKey: string, profile: CropProfile) => void;
}

export function CropEnvelopeCard({
  cropKey,
  profile,
  onTestInStudio,
}: CropEnvelopeCardProps) {
  const title = profile.display_name || cropKey;
  const soils = Array.isArray(profile.ideal_soils)
    ? profile.ideal_soils.join(', ')
    : 'Loamy';
  const phRange = profile.ph_range ? `${profile.ph_range[0]}–${profile.ph_range[1]}` : '6.0–7.5';
  const tempRange = profile.temp_range ? `${profile.temp_range[0]}–${profile.temp_range[1]}°C` : '20–30°C';

  return (
    <Card className="p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-agri-700 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 capitalize">{title}</h3>
              <div className="text-[11px] text-slate-500 font-medium">
                {profile.category || 'Field Crop'} &bull; {profile.season || 'Whole Year'}
              </div>
            </div>
          </div>

          <Badge
            variant={
              profile.water_demand === 'High'
                ? 'info'
                : profile.water_demand === 'Low'
                ? 'optimal'
                : 'medium'
            }
          >
            <Droplets className="w-3 h-3" />
            <span>{profile.water_demand || 'Medium'}</span>
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="surface-muted p-2">
            <div className="text-[10px] font-bold text-slate-400">Opt N</div>
            <div className="font-mono font-bold text-slate-900">{profile.optimal_n ?? '—'}</div>
          </div>
          <div className="surface-muted p-2">
            <div className="text-[10px] font-bold text-slate-400">Opt P</div>
            <div className="font-mono font-bold text-slate-900">{profile.optimal_p ?? '—'}</div>
          </div>
          <div className="surface-muted p-2">
            <div className="text-[10px] font-bold text-slate-400">Opt K</div>
            <div className="font-mono font-bold text-slate-900">{profile.optimal_k ?? '—'}</div>
          </div>
        </div>

        <div className="space-y-1 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-500">
              <FlaskConical className="w-3.5 h-3.5" /> pH Envelope:
            </span>
            <span className="font-mono font-bold text-slate-800">{phRange}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-500">
              <Thermometer className="w-3.5 h-3.5" /> Temp Range:
            </span>
            <span className="font-mono font-bold text-slate-800">{tempRange}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Ideal Soils:</span>
            <span className="font-semibold text-slate-800 truncate max-w-[160px]">{soils}</span>
          </div>
          {profile.yield_potential && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Yield Potential:</span>
              <span className="font-semibold text-agri-800">{profile.yield_potential}</span>
            </div>
          )}
        </div>
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => onTestInStudio(cropKey, profile)}
        leftIcon={<Sliders className="w-3.5 h-3.5" />}
        className="w-full"
      >
        Test in Decision Studio
      </Button>
    </Card>
  );
}
