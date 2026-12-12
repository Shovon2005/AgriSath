import { describe, expect, it } from 'vitest';
import { BASELINE_INPUTS } from './constants';
import { carbonFromOrganicMatter, completeness, derive, initialValues, organicMatterFromCarbon, sectionStatus, toPayload, validateFarm } from './farm-form';

describe('farm form model', () => {
  it('accepts the baseline farm', () => {
    expect(validateFarm(BASELINE_INPUTS)).toEqual({});
    expect(completeness(BASELINE_INPUTS)).toBe(100);
  });
  it('flags missing required fields', () => {
    const { N, ...rest } = BASELINE_INPUTS;
    void N;
    expect(validateFarm(rest).N).toBe('Required');
  });
  it('flags out-of-range values with the allowed range', () => {
    const errors = validateFarm({ ...BASELINE_INPUTS, ph: 15, humidity: -3 });
    expect(errors.ph).toMatch(/between 0 and 14/);
    expect(errors.humidity).toMatch(/between 0 and 100/);
  });
  it('keeps OM and OC consistent through the 1.724 factor', () => {
    expect(organicMatterFromCarbon(1)).toBeCloseTo(1.72, 2);
    expect(carbonFromOrganicMatter(organicMatterFromCarbon(0.85))).toBeCloseTo(0.85, 1);
  });
  it('classifies pH and salinity', () => {
    expect(derive({ ph: 5 }).phClass.label).toBe('Strongly acidic');
    expect(derive({ ph: 7 }).phClass.tone).toBe('leaf');
    expect(derive({ electrical_conductivity: 5 }).ecClass.label).toBe('Saline');
  });
  it('computes NPK shares that sum to ~100', () => {
    const d = derive({ N: 50, P: 25, K: 25 });
    expect(d.npkShare).toEqual({ N: 50, P: 25, K: 25 });
    expect(d.npkTotal).toBe(100);
  });
  it('converts acres to hectares', () => {
    expect(derive({ farm_area: 10, farm_area_unit: 'acre' }).areaHa).toBeCloseTo(4.047, 2);
    expect(derive({ farm_area: 10, farm_area_unit: 'hectare' }).areaHa).toBe(10);
  });
  it('strips unset and NaN values from the payload', () => {
    expect(toPayload({ N: 1, P: undefined, K: NaN })).toEqual({ N: 1 });
  });
  it('reports section status', () => {
    expect(sectionStatus(BASELINE_INPUTS, {}, 'soil')).toBe('complete');
    expect(sectionStatus({ N: 1 }, {}, 'soil')).toBe('partial');
    expect(sectionStatus(BASELINE_INPUTS, { ph: 'bad' }, 'soil')).toBe('error');
  });
  it('merges overrides over the baseline', () => {
    expect(initialValues({ N: 5 }).N).toBe(5);
    expect(initialValues().P).toBe(BASELINE_INPUTS.P);
  });
});
