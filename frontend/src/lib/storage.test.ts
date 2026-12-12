import { beforeEach, describe, expect, it } from 'vitest';
import { store } from './storage';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('storage', () => {
  it('round-trips a draft', () => {
    store.saveDraft({ N: 12 });
    expect(store.loadDraft()).toEqual({ N: 12 });
    store.clearDraft();
    expect(store.loadDraft()).toBeNull();
  });
  it('consumes a restore hand-off exactly once', () => {
    store.queueRestore({ ph: 6 });
    expect(store.consumeRestore()).toEqual({ ph: 6 });
    expect(store.consumeRestore()).toBeNull();
  });
  it('ignores corrupt JSON', () => {
    window.localStorage.setItem('agrisathi:v2:draft', '{not json');
    expect(store.loadDraft()).toBeNull();
  });
  it('returns an empty result when nothing was saved', () => {
    expect(store.loadResult()).toEqual({ response: null, inputs: {} });
  });
});
