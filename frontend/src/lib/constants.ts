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
