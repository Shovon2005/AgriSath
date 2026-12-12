import { describe, expect, it } from 'vitest';
import { scenarioKey } from './SaveScenarioDialog';

describe('scenarioKey', () => {
  it('slugs a title into the key format the API accepts', () => {
    expect(scenarioKey('  North Field — Kharif 2026 ')).toBe('north-field-kharif-2026');
    expect(scenarioKey('Rice_plot-1')).toBe('rice-plot-1');
  });
  it('returns an empty key when nothing usable remains', () => {
    expect(scenarioKey(' !!! ')).toBe('');
  });
});
