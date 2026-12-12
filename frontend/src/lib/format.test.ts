import { describe, expect, it } from 'vitest';
import { formatLitres, formatNumber, formatPercent, formatRelative, pluralize, toPercent } from './format';

describe('format', () => {
  it('formats numbers with Indian grouping and drops trailing zeros', () => {
    expect(formatNumber(1234567.5, 1)).toBe('12,34,567.5');
    expect(formatNumber(2, 2)).toBe('2');
  });
  it('returns an em dash for missing values', () => {
    expect(formatNumber(undefined)).toBe('—');
    expect(formatNumber(NaN)).toBe('—');
    expect(formatPercent(null)).toBe('—');
  });
  it('accepts ratios and percentages interchangeably', () => {
    expect(toPercent(0.873)).toBeCloseTo(87.3);
    expect(toPercent(87.3)).toBeCloseTo(87.3);
    expect(formatPercent(0.5, 0)).toBe('50%');
    expect(formatPercent(68.7)).toBe('68.7%');
  });
  it('switches litres to kilolitres for big volumes', () => {
    expect(formatLitres(80000)).toBe('80,000 L');
    expect(formatLitres(250000)).toBe('250 kL');
  });
  it('pluralises', () => {
    expect(pluralize(1, 'crop')).toBe('1 crop');
    expect(pluralize(22, 'crop')).toBe('22 crops');
  });
  it('describes relative time', () => {
    const now = new Date('2026-01-10T12:00:00Z').getTime();
    expect(formatRelative('2026-01-10T10:00:00Z', now)).toBe('2 hours ago');
    expect(formatRelative('2026-01-09T12:00:00Z', now)).toBe('yesterday');
  });
});
