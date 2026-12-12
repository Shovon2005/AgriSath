import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api } from './api';

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' }, ...init });

afterEach(() => vi.unstubAllGlobals());

describe('api client', () => {
  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ status: 'healthy', model_loaded: true, version: '2.0.0' })));
    await expect(api.health()).resolves.toMatchObject({ model_loaded: true });
  });

  it('turns an error envelope into an ApiError with details and request id', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ status: 'error', error: 'Validation Error', message: 'Bad input', details: { N: 'too high' }, request_id: 'abc' }, { status: 422 })));
    const err = await api.predict({}).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(422);
    expect(err.message).toBe('Bad input');
    expect(err.details).toEqual({ N: 'too high' });
    expect(err.requestId).toBe('abc');
    expect(err.offline).toBe(false);
  });

  it('marks network failures as offline', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await api.crops().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.offline).toBe(true);
  });

  it('survives non-JSON error bodies', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Bad gateway', { status: 502 })));
    const err = await api.meta().catch((e) => e);
    expect(err.status).toBe(502);
    expect(err.message).toMatch(/502/);
  });

  it('builds query strings without empty params', async () => {
    const spy = vi.fn().mockResolvedValue(json({ history: [] }));
    vi.stubGlobal('fetch', spy);
    await api.history({ crop: 'rice', limit: 5 });
    expect(spy.mock.calls[0][0]).toBe('/api/v1/history?crop=rice&limit=5');
  });

  it('sends JSON bodies for predict', async () => {
    const spy = vi.fn().mockResolvedValue(json({ status: 'success' }));
    vi.stubGlobal('fetch', spy);
    await api.predict({ N: 90 });
    const init = spy.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"N":90}');
  });
});
