/**
 * AgriSathi API client — typed, abortable, with timeouts and a structured ApiError.
 */

import type { FarmInputs } from '@/types/schemas';
import type {
  ApiErrorBody,
  ApiMeta,
  CropProfile,
  CropsListResponse,
  DatasetAuditResponse,
  ExperimentsSummaryResponse,
  FarmScenario,
  HistoryRecord,
  HistoryResponse,
  HistoryStats,
  PredictResponse,
  WeatherResponse,
  WhatIfResponse,
} from '@/types/api';

const BASE_URL = typeof window !== 'undefined' ? '' : process.env.BACKEND_API_URL || 'http://127.0.0.1:5001';
const DEFAULT_TIMEOUT = 20_000;
const SLOW_TIMEOUT = 90_000;

export class ApiError extends Error {
  readonly status: number;
  readonly details: Record<string, string>;
  readonly requestId?: string;
  /** True when the server could not be reached at all. */
  readonly offline: boolean;

  constructor(message: string, opts: { status?: number; details?: Record<string, string>; requestId?: string; offline?: boolean } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status ?? 0;
    this.details = opts.details ?? {};
    this.requestId = opts.requestId;
    this.offline = opts.offline ?? false;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeout?: number;
  raw?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), opts.timeout ?? DEFAULT_TIMEOUT);
  const onAbort = () => controller.abort(opts.signal?.reason);
  opts.signal?.addEventListener('abort', onAbort);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: opts.method ?? 'GET',
      headers: opts.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      let body: Partial<ApiErrorBody> = {};
      try {
        body = await res.json();
      } catch {
        /* non-JSON error body */
      }
      throw new ApiError(body.message || body.error || `Request failed (${res.status})`, {
        status: res.status,
        details: body.details,
        requestId: body.request_id ?? res.headers.get('X-Request-ID') ?? undefined,
      });
    }
    return (opts.raw ? res : await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (opts.signal?.aborted) throw err; // caller cancelled — let it propagate untouched
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new ApiError('The server took too long to respond.', { status: 504 });
    }
    throw new ApiError('Cannot reach the AgriSathi API. Is the backend running on port 5001?', { offline: true });
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
}

function query(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && qs.set(k, String(v)));
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export const api = {
  health: (signal?: AbortSignal) => request<{ status: string; model_loaded: boolean; version: string }>('/api/v1/health', { signal, timeout: 6000 }),
  meta: (signal?: AbortSignal) => request<ApiMeta>('/api/v1/meta', { signal }),

  async scenarios(signal?: AbortSignal): Promise<Record<string, FarmScenario>> {
    const data = await request<{ scenarios: Record<string, FarmScenario> }>('/api/v1/scenarios', { signal });
    return data.scenarios ?? {};
  },

  saveScenario: (scenario: { key: string; title: string; category?: string; parameters: Partial<FarmInputs> }) =>
    request<{ status: string; scenario: FarmScenario }>('/api/v1/scenarios', { method: 'POST', body: scenario }),

  predict: (inputs: Partial<FarmInputs>, signal?: AbortSignal) =>
    request<PredictResponse>('/api/v1/predict', { method: 'POST', body: inputs, signal, timeout: SLOW_TIMEOUT }),

  whatIf: (baseline: Record<string, unknown>, adjustments: Record<string, unknown>, signal?: AbortSignal) =>
    request<WhatIfResponse>('/api/v1/what-if', { method: 'POST', body: { baseline, adjustments }, signal, timeout: SLOW_TIMEOUT }),

  weather: (location: string, signal?: AbortSignal) =>
    request<WeatherResponse>(`/api/v1/weather${query({ location })}`, { signal }),

  crops: (signal?: AbortSignal) => request<CropsListResponse>('/api/v1/crops', { signal }),
  crop: (name: string, signal?: AbortSignal) =>
    request<{ crop: string; profile: CropProfile }>(`/api/v1/crops/${encodeURIComponent(name)}`, { signal }),

  history: (opts: { crop?: string; limit?: number } = {}, signal?: AbortSignal) =>
    request<HistoryResponse>(`/api/v1/history${query({ crop: opts.crop, limit: opts.limit ?? 100 })}`, { signal }),
  historyRecord: (id: number, signal?: AbortSignal) =>
    request<{ status: string; record: HistoryRecord }>(`/api/v1/history/${id}`, { signal }),
  historyStats: (signal?: AbortSignal) => request<{ stats: HistoryStats }>('/api/v1/history/stats', { signal }),
  deleteHistoryRecord: (id: number) => request<{ status: string }>(`/api/v1/history/${id}`, { method: 'DELETE' }),
  clearHistory: () => request<{ status: string }>('/api/v1/history', { method: 'DELETE' }),

  experiments: (signal?: AbortSignal) => request<ExperimentsSummaryResponse>('/api/v1/experiments', { signal }),
  audit: (signal?: AbortSignal) => request<DatasetAuditResponse>('/api/v1/experiments/audit', { signal }),

  collegeSnapshot: (signal?: AbortSignal) =>
    request<{ status: string; snapshot: Record<string, unknown> }>('/api/v1/college-report-card/snapshot', { signal }),
  collegeReportUrl: (params: Record<string, string>) => `${BASE_URL}/api/v1/college-report-card${query(params)}`,

  /** Generate the advisory PDF and trigger a browser download. */
  async downloadReport(inputs: Record<string, unknown>, filename = 'agrisathi-advisory-report.pdf'): Promise<void> {
    const res = await request<Response>('/api/v1/report', { method: 'POST', body: inputs, raw: true, timeout: SLOW_TIMEOUT });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
