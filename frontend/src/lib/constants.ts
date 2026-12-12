import type { FarmInputs } from '@/types/schemas';

export const SITE = {
  name: 'AgriSathi',
  tagline: 'Explainable decision support for soil, crop, water and fertilizer',
  description:
    'AgriSathi turns soil chemistry and local climate into crop, irrigation and fertilizer advice — with SHAP and LIME explanations, stated limitations and a reproducible benchmark.',
};

export const NAV_ITEMS = [
  { href: '/studio', label: 'Studio', hint: 'Enter farm data and run an assessment' },
  { href: '/crops', label: 'Crops', hint: 'Browse 22 agronomic profiles' },
  { href: '/benchmarks', label: 'Benchmarks', hint: 'Model comparison and dataset audit' },
  { href: '/methodology', label: 'Method', hint: 'Architecture, maths and limitations' },
  { href: '/history', label: 'History', hint: 'Past assessments' },
] as const;

export const SECONDARY_NAV = [{ href: '/report-card', label: 'Report card', hint: 'Printable project verification report' }] as const;

/** Fallback used when scenarios cannot be fetched and for "reset to baseline". */
export const BASELINE_INPUTS: FarmInputs = {
  N: 90,
  P: 42,
  K: 43,
  ph: 6.5,
  soil_moisture: 30,
  soil_type: 'Clay',
  organic_carbon: 0.85,
  organic_matter: 3.2,
  electrical_conductivity: 0.5,
  location: 'West Bengal, India',
  season: 'Kharif',
  farm_area: 2.5,
  farm_area_unit: 'hectare',
  expected_rainfall_24h: 0,
  temperature: 24,
  humidity: 82,
  rainfall: 202,
  sunlight_exposure: 8.5,
  wind_speed: 4,
  co2_concentration: 435,
  frost_risk: 5,
  irrigation_frequency: 4,
  crop_density: 60,
  pest_pressure: 25,
  fertilizer_usage: 120,
  growth_stage: 'Vegetative',
  water_source_type: 'Canal',
  urban_area_proximity: 15,
  water_usage_efficiency: 1.2,
};

export const SOIL_TYPE_OPTIONS = [
  { value: 'Clay', label: 'Clay' },
  { value: 'Loamy', label: 'Loamy' },
  { value: 'Sandy', label: 'Sandy' },
] as const;

export const SEASON_OPTIONS = [
  { value: 'Kharif', label: 'Kharif' },
  { value: 'Rabi', label: 'Rabi' },
  { value: 'Zaid', label: 'Zaid' },
  { value: 'Whole Year', label: 'Year-round' },
] as const;

export const GROWTH_STAGE_OPTIONS = [
  { value: 'Seedling', label: 'Seedling' },
  { value: 'Vegetative', label: 'Vegetative' },
  { value: 'Flowering', label: 'Flowering' },
  { value: 'Maturity', label: 'Maturity' },
] as const;

export const WATER_SOURCE_OPTIONS = [
  { value: 'Canal', label: 'Canal' },
  { value: 'Groundwater', label: 'Groundwater' },
  { value: 'Rainwater', label: 'Rainwater' },
  { value: 'River', label: 'River' },
] as const;

export const AREA_UNIT_OPTIONS = [
  { value: 'hectare', label: 'Hectare' },
  { value: 'acre', label: 'Acre' },
] as const;

export const WORKFLOW_STAGES = [
  { n: 1, title: 'Collect', body: 'Soil NPK, pH, EC, moisture, weather and farm context.' },
  { n: 2, title: 'Audit & preprocess', body: 'Schema, duplicate and outlier checks; leakage-free stratified split.' },
  { n: 3, title: 'Assess soil', body: 'ML fertility class plus NPK, pH and organic-carbon indicators.' },
  { n: 4, title: 'Recommend', body: 'Crop ranking, irrigation need and fertilizer plan from the same inputs.' },
  { n: 5, title: 'Explain', body: 'SHAP attributions cross-checked by LIME with fidelity and stability scores.' },
  { n: 6, title: 'Decide', body: 'Conflicts between modules are flagged; limitations stay visible; export a PDF.' },
] as const;
