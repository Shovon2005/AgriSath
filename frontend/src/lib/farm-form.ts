import { FEATURE_METADATA, type FarmInputs } from '@/types/schemas';

export type FarmValues = Partial<FarmInputs>;
export type FieldErrors = Partial<Record<keyof FarmInputs, string>>;

export type SectionId = 'soil' | 'context' | 'climate' | 'management';

export const SECTION_FIELDS: Record<SectionId, (keyof FarmInputs)[]> = {
  soil: ['N', 'P', 'K', 'ph', 'soil_type', 'soil_moisture', 'organic_carbon', 'organic_matter', 'electrical_conductivity'],
  context: ['location', 'season', 'farm_area', 'farm_area_unit', 'expected_rainfall_24h'],
  climate: ['temperature', 'humidity', 'rainfall', 'sunlight_exposure', 'wind_speed', 'co2_concentration', 'frost_risk'],
  management: ['growth_stage', 'water_source_type', 'irrigation_frequency', 'crop_density', 'pest_pressure', 'fertilizer_usage', 'urban_area_proximity', 'water_usage_efficiency'],
};

export const FIELD_COUNT = Object.values(SECTION_FIELDS).flat().length;

export const SECTION_LABELS: Record<SectionId, string> = {
  soil: 'Soil chemistry',
  context: 'Location & season',
  climate: 'Climate',
  management: 'Management',
};

/** Fields the backend cannot predict without. */
const REQUIRED: (keyof FarmInputs)[] = ['N', 'P', 'K', 'ph', 'temperature', 'humidity', 'rainfall', 'soil_type'];

/** Organic matter ≈ 1.724 × organic carbon (van Bemmelen factor). */
export const OM_PER_OC = 1.724;

export function organicMatterFromCarbon(oc: number): number {
  return Number((oc * OM_PER_OC).toFixed(2));
}

export function carbonFromOrganicMatter(om: number): number {
  return Number((om / OM_PER_OC).toFixed(2));
}

export function validateFarm(values: FarmValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const key of REQUIRED) {
    if (values[key] === undefined || values[key] === ('' as unknown)) errors[key] = 'Required';
  }
  for (const [key, meta] of Object.entries(FEATURE_METADATA)) {
    const v = values[key as keyof FarmInputs];
    if (typeof v !== 'number') continue;
    if (Number.isNaN(v)) errors[key as keyof FarmInputs] = 'Enter a number';
    else if (v < meta.min || v > meta.max) errors[key as keyof FarmInputs] = `Must be between ${meta.min} and ${meta.max} ${meta.unit}`;
  }
  return errors;
}

export function sectionStatus(values: FarmValues, errors: FieldErrors, section: SectionId): 'complete' | 'error' | 'partial' {
  const fields = SECTION_FIELDS[section];
  if (fields.some((f) => errors[f])) return 'error';
  const filled = fields.filter((f) => values[f] !== undefined && values[f] !== ('' as unknown)).length;
  return filled === fields.length ? 'complete' : 'partial';
}

export function completeness(values: FarmValues): number {
  const all = Object.values(SECTION_FIELDS).flat();
  const filled = all.filter((f) => values[f] !== undefined && values[f] !== ('' as unknown)).length;
  return Math.round((filled / all.length) * 100);
}

export interface Derived {
  npkTotal: number;
  npkShare: { N: number; P: number; K: number };
  phClass: { label: string; tone: 'leaf' | 'saffron' | 'clay' };
  ecClass: { label: string; tone: 'leaf' | 'saffron' | 'clay' };
  areaHa: number | undefined;
}

export function derive(values: FarmValues): Derived {
  const N = values.N ?? 0;
  const P = values.P ?? 0;
  const K = values.K ?? 0;
  const total = N + P + K;
  const share = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const ph = values.ph;
  const phClass =
    ph === undefined
      ? { label: '—', tone: 'saffron' as const }
      : ph < 5.5
        ? { label: 'Strongly acidic', tone: 'clay' as const }
        : ph < 6.5
          ? { label: 'Slightly acidic', tone: 'saffron' as const }
          : ph <= 7.5
            ? { label: 'Near neutral', tone: 'leaf' as const }
            : ph <= 8.5
              ? { label: 'Alkaline', tone: 'saffron' as const }
              : { label: 'Strongly alkaline', tone: 'clay' as const };

  const ec = values.electrical_conductivity;
  const ecClass =
    ec === undefined
      ? { label: '—', tone: 'saffron' as const }
      : ec < 2
        ? { label: 'Non-saline', tone: 'leaf' as const }
        : ec < 4
          ? { label: 'Slightly saline', tone: 'saffron' as const }
          : { label: 'Saline', tone: 'clay' as const };

  const area = values.farm_area;
  const areaHa = area === undefined ? undefined : values.farm_area_unit === 'acre' ? Number((area * 0.404686).toFixed(3)) : area;

  return { npkTotal: total, npkShare: { N: share(N), P: share(P), K: share(K) }, phClass, ecClass, areaHa };
}

/** Strip unset values so the API only receives what the user actually provided. */
export function toPayload(values: FarmValues): Partial<FarmInputs> {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined && v !== ('' as unknown) && !(typeof v === 'number' && Number.isNaN(v)))) as Partial<FarmInputs>;
}

/** A new form starts empty; only restored or user-entered values are present. */
export function initialValues(overrides?: FarmValues | null): FarmValues {
  return { ...(overrides ?? {}) };
}
