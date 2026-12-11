'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { History, Search, FileDown, Eye, PlusCircle, MapPin, Sprout } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiOfflineBanner } from '@/components/ui/ApiOfflineBanner';
import { HistoryStatsRow } from '@/components/history/HistoryStatsRow';
import { HistoryDetailModal } from '@/components/history/HistoryDetailModal';
import { HistoryRecord } from '@/types/api';
import { api } from '@/lib/api';
import { saveLatestPrediction, saveRestoreInputs } from '@/lib/storage';
import { cn } from '@/lib/utils';

const CROP_PILLS = ['All Crops', 'Rice', 'Chickpea', 'Cotton', 'Maize', 'Papaya', 'Jute'];

export default function HistoryPage() {
  const router = useRouter();
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('All Crops');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [isOpeningResult, setIsOpeningResult] = useState<boolean>(false);

  const loadHistory = useCallback(async (cropFilter?: string) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const crop = cropFilter && cropFilter !== 'All Crops' ? cropFilter.toLowerCase() : undefined;
      const res = await api.fetchHistory(crop);
      if (res.status === 'success') {
        setRecords(res.history || []);
      }
    } catch (e: any) {
      setApiError(e.message || 'Unable to load assessment history from backend.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(selectedCrop);
  }, [selectedCrop, loadHistory]);

  const handleDownloadPdf = async (item: HistoryRecord) => {
    if (!item.inputs) {
      alert('Record inputs not available for PDF export.');
      return;
    }
    setDownloadingId(item.id);
    try {
      await api.downloadReportPdf(
        item.inputs,
        `agrisathi_report_${item.id}_${item.crop.toLowerCase()}.pdf`
      );
    } catch (err: any) {
      alert(`Download failed: ${err.message}`);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleInspectInDashboard = async (item: HistoryRecord) => {
    if (!item.inputs) {
      alert('Record farm parameters not available.');
      return;
    }
    setIsOpeningResult(true);
    try {
      const res = await api.predictCrop(item.inputs as any);
      if (res.status === 'success') {
        saveLatestPrediction(res, res.sanitized_inputs || item.inputs);
        router.push('/result');
      } else {
        alert(res.message || 'Failed to open dashboard.');
      }
    } catch (err: any) {
      alert(`Failed to load dashboard: ${err.message}`);
    } finally {
      setIsOpeningResult(false);
    }
  };

  const handleRestoreInStudio = (item: HistoryRecord) => {
    if (!item.inputs) {
      alert('Record farm parameters not available.');
      return;
    }
    saveRestoreInputs(item.inputs);
    router.push('/workbench?restore=1');
  };

  const handleViewDetails = async (item: HistoryRecord) => {
    setSelectedRecord(item);
    try {
      const res = await api.fetchHistoryDetail(item.id);
      if (res.status === 'success' && res.record) {
        setSelectedRecord(res.record);
      }
    } catch {
      // Keep summary record visible
    }
  };

  const filtered = records.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.crop.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q) ||
      r.season.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Audit & Assessment Log"
        badgeIcon={<History className="w-3.5 h-3.5" />}
        title="Past Farm Assessments"
        description="Inspect historical predictions, restore saved inputs into the Decision Studio, or re-open any record in the 6-stage Result Dashboard."
        actions={
          <Link href="/workbench">
            <Button variant="primary" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
              New Assessment
            </Button>
          </Link>
        }
      />

      {apiError && (
        <ApiOfflineBanner message={apiError} onRetry={() => loadHistory(selectedCrop)} />
      )}

      <HistoryStatsRow records={filtered} />

      <Card className="p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200">
            {CROP_PILLS.map((pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => setSelectedCrop(pill)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                  selectedCrop === pill
                    ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-neutral-900'
                )}
              >
                {pill}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search crop, location, season..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:border-agri-700"
            />
          </div>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Sprout className="w-7 h-7" />}
          title="No Matching Assessments"
          description="No historical records match your filter. Run a new 6-stage analysis in the Decision Studio to log your first assessment."
          actionLabel="Open Workbench"
          actionHref="/workbench"
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">ID &amp; Time</th>
                  <th className="py-3.5 px-4">Recommended Crop</th>
                  <th className="py-3.5 px-4 w-40">Confidence</th>
                  <th className="py-3.5 px-4">Location &amp; Season</th>
                  <th className="py-3.5 px-4">Soil Score</th>
                  <th className="py-3.5 px-4">Irrigation</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">#{item.id}</div>
                      <div className="text-[11px] text-slate-500">{item.timestamp}</div>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900 capitalize">
                      {item.crop}
                    </td>
                    <td className="py-3 px-4">
                      <ProgressBar value={item.confidence} showLabel variant="green" />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      <div className="flex items-center gap-1 font-semibold">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{item.location}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{item.season}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          item.fertility_class === 'High'
                            ? 'high'
                            : item.fertility_class === 'Medium'
                            ? 'medium'
                            : 'low'
                        }
                      >
                        {item.soil_score}/100 ({item.fertility_class})
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          item.irrigation_priority === 'High'
                            ? 'low'
                            : item.irrigation_priority === 'Medium'
                            ? 'medium'
                            : 'high'
                        }
                      >
                        {item.irrigation_priority}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(item)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Inspect
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          isLoading={downloadingId === item.id}
                          onClick={() => handleDownloadPdf(item)}
                          title="Download PDF"
                        >
                          <FileDown className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <HistoryDetailModal
        record={selectedRecord}
        isOpeningResult={isOpeningResult}
        isDownloading={selectedRecord !== null && downloadingId === selectedRecord.id}
        onClose={() => setSelectedRecord(null)}
        onOpenDashboard={handleInspectInDashboard}
        onRestoreStudio={handleRestoreInStudio}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}
