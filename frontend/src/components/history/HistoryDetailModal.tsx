'use client';

import React from 'react';
import { X, FileDown, LayoutDashboard, Sliders, Sprout, Mountain, Droplets, FlaskConical } from 'lucide-react';
import { HistoryRecord } from '@/types/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface HistoryDetailModalProps {
  record: HistoryRecord | null;
  isOpeningResult: boolean;
  isDownloading: boolean;
  onClose: () => void;
  onOpenDashboard: (record: HistoryRecord) => void;
  onRestoreStudio: (record: HistoryRecord) => void;
  onDownloadPdf: (record: HistoryRecord) => void;
}

export function HistoryDetailModal({
  record,
  isOpeningResult,
  isDownloading,
  onClose,
  onOpenDashboard,
  onRestoreStudio,
  onDownloadPdf,
}: HistoryDetailModalProps) {
  if (!record) return null;

  const summary = record.advisory_summary || {};
  const soil = summary.soil_details;
  const irr = summary.irrigation_details;
  const fert = summary.fertilizer_details;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[88vh] overflow-y-auto shadow-card p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 capitalize">{record.crop}</h2>
                <Badge variant="optimal">{record.confidence.toFixed(1)}% conf</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Record #{record.id} &bull; {record.location} &bull; {record.season} &bull; {record.timestamp}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="surface-muted p-3.5 space-y-1">
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5 text-amber-600" />
              <span>Soil Assessment</span>
            </div>
            <div className="text-base font-extrabold font-mono text-slate-900">
              {record.soil_score}/100 ({record.fertility_class})
            </div>
            {soil?.soil_texture && <div className="text-slate-500">Texture: {soil.soil_texture}</div>}
          </div>

          <div className="surface-muted p-3.5 space-y-1">
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-600" />
              <span>Irrigation</span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {record.irrigation_priority} Priority
            </div>
            {irr?.daily_water_requirement_mm !== undefined && (
              <div className="text-slate-500 font-mono">
                ETc: {irr.daily_water_requirement_mm} mm/day
              </div>
            )}
          </div>

          <div className="surface-muted p-3.5 space-y-1">
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
              <span>Fertilizer (kg/ha)</span>
            </div>
            {fert?.commercial_fertilizers ? (
              <div className="text-slate-700 font-mono space-y-0.5">
                <div>Urea: {fert.commercial_fertilizers.urea_kg_ha}</div>
                <div>DAP: {fert.commercial_fertilizers.dap_kg_ha} | MOP: {fert.commercial_fertilizers.mop_kg_ha}</div>
              </div>
            ) : (
              <div className="text-slate-500">See full dashboard</div>
            )}
          </div>
        </div>

        {record.inputs && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-xs font-bold text-slate-700">Recorded Input Snapshot</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono text-slate-700">
              <div>N: {record.inputs.N}</div>
              <div>P: {record.inputs.P}</div>
              <div>K: {record.inputs.K}</div>
              <div>pH: {record.inputs.ph}</div>
              <div>Temp: {record.inputs.temperature}°C</div>
              <div>Humidity: {record.inputs.humidity}%</div>
              <div>Rain: {record.inputs.rainfall}mm</div>
              <div>Moisture: {record.inputs.soil_moisture}%</div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRestoreStudio(record)}
            leftIcon={<Sliders className="w-3.5 h-3.5" />}
          >
            Restore in Studio
          </Button>
          <Button
            variant="secondary"
            size="sm"
            isLoading={isDownloading}
            onClick={() => onDownloadPdf(record)}
            leftIcon={<FileDown className="w-3.5 h-3.5" />}
          >
            Download PDF
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={isOpeningResult}
            onClick={() => onOpenDashboard(record)}
            leftIcon={<LayoutDashboard className="w-3.5 h-3.5" />}
          >
            Open in Result Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
