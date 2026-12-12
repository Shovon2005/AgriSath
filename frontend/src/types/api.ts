import { FarmInputs } from './schemas';
export type { FarmInputs };

export interface ProbabilityItem {
  crop: string;
  probability: number;
  percentage?: number;
  rank?: number;
}

export interface FeatureImportanceItem {
  feature: string;
  raw_name?: string;
  shap_value?: number;
  importance: number;
  impact_percentage?: number;
  direction?: 'positive' | 'negative' | 'neutral';
  narrative?: string;
}

export interface ShapWaterfallStep {
  feature: string;
  shap_value: number;
  delta: number;
  formatted_delta: string;
  start: number;
  end: number;
  direction: 'positive' | 'negative';
}

export interface ShapWaterfall {
  base_value: number;
  final_value: number;
  prediction_probability?: number;
  confidence_pct?: number;
  steps: ShapWaterfallStep[];
  natural_language_explanation?: string;
  svg_plot?: string;
}

export interface CropComparisonRow {
  rank: number;
  crop: string;
  crop_id?: string;
  display_name?: string;
  category?: string;
  confidence: number;
  season?: string;
  season_fit?: string;
  water_demand?: string;
  soil_fit?: string;
  ideal_soils?: string;
  ph_range?: string;
  ph_fit?: string;
  thermal_fit?: string;
  temp_range?: string;
  growth_duration?: string;
  yield_potential?: string;
  key_advantage?: string;
}

export interface CropComparisonMatrix {
  items: CropComparisonRow[];
  comparison_rows: CropComparisonRow[];
  summary: string;
  primary_crop: string;
  top_three: string[];
}

export interface LimeContributionItem {
  feature: string;
  rule?: string;
  raw_name: string;
  contribution: number;
  importance: number;
  impact_percentage: number;
  direction: 'positive' | 'negative';
}

export interface LimeExplanation {
  module: string;
  mode: string;
  target_label: string;
  local_prediction: number;
  intercept: number;
  local_fidelity_r2: number;
  num_samples: number;
  contributions: LimeContributionItem[];
}

export interface PredictionResult {
  recommended_crop: string;
  confidence: number;
  model_name?: string;
  caveat?: string;
  probabilities: ProbabilityItem[];
  top_three?: ProbabilityItem[];
  important_features: FeatureImportanceItem[];
  waterfall?: ShapWaterfall;
  lime_explanation?: LimeExplanation | null;
  xai_caveats?: string[];
  explanation_narrative?: string;
  input_data?: Record<string, any>;
}

export interface NutrientAnalysisItem {
  value: number;
  status: string;
  unit: string;
}

export interface SoilHealthResult {
  status: string;
  fertility_class: 'High' | 'Medium' | 'Low';
  ml_assessment?: {
    available: boolean;
    predicted_class: string | null;
    confidence: number | null;
    model_name: string | null;
    probabilities?: Record<string, number>;
  };
  caveat?: string;
  score: number;
  ph: number;
  organic_matter: number;
  organic_carbon: number;
  electrical_conductivity: number;
  soil_texture: string;
  deficiencies: string[];
  excesses: string[];
  nutrients_analysis?: {
    nitrogen?: NutrientAnalysisItem;
    phosphorus?: NutrientAnalysisItem;
    potassium?: NutrientAnalysisItem;
    ph?: NutrientAnalysisItem;
    electrical_conductivity?: NutrientAnalysisItem;
    organic_carbon?: NutrientAnalysisItem;
  };
  issues: string[];
  corrective_actions: string[];
}

export interface IrrigationResult {
  priority: 'High' | 'Medium' | 'Low';
  ml_prediction?: {
    available: boolean;
    predicted_need: string | null;
    confidence: number | null;
    model_name: string | null;
  };
  caveat?: string;
  irrigation_required: string;
  is_required?: boolean;
  next_irrigation_time: string;
  daily_water_requirement_mm: number;
  daily_water_litres?: number;
  daily_water_m3?: number;
  recommended_irrigation_depth_mm?: number;
  water_quantity_litres: number;
  water_quantity_m3: number;
  farm_area_ha?: number;
  expected_rainfall_24h?: number;
  rainfall_suppressed?: boolean;
  crop_coefficient_kc?: number;
  message?: string;
  soil_moisture?: number;
  evapotranspiration_risk?: string;
  crop_water_demand?: string;
  recommended_actions: string[];
}

export interface CommercialFertilizers {
  urea_kg_ha: number;
  dap_kg_ha: number;
  ssp_kg_ha?: number;
  mop_kg_ha: number;
}

export interface TotalFarmFertilizers {
  urea_kg: number;
  urea_bags_50kg: number;
  dap_kg: number;
  dap_bags_50kg: number;
  ssp_kg?: number;
  ssp_bags_50kg?: number;
  mop_kg: number;
  mop_bags_50kg: number;
}

export interface OrganicAlternatives {
  compost_fym_tonnes: number;
  vermicompost_tonnes: number;
  neem_cake_kg: number;
  biofertilizer: string;
  soil_conditioning: string;
}

export interface FertilizerResult {
  crop?: string;
  ml_prediction?: {
    available: boolean;
    predicted_usage: number | null;
    intensity_category: string | null;
    model_name: string | null;
  };
  caveat?: string;
  recommendations: string[];
  soil_npk?: Record<string, number>;
  target_npk?: Record<string, number>;
  deficits: {
    N: number;
    P: number;
    K: number;
  };
  commercial_fertilizers: CommercialFertilizers;
  farm_area_ha?: number;
  commercial_bag_weight_kg?: number;
  total_farm_requirements?: TotalFarmFertilizers;
  organic_alternatives?: OrganicAlternatives;
  application_schedule?: string[];
}

export interface RiskMatrixItem {
  hazard: string;
  level: 'High' | 'Medium' | 'Low';
  impact: string;
  mitigation: string;
}

export interface HazardRiskResult {
  overall_risk_level: 'Critical' | 'Elevated' | 'Normal' | 'High' | 'Medium' | 'Low';
  risks: string[];
  risk_matrix: RiskMatrixItem[];
  high_risk_count?: number;
}

export interface ConflictFlag {
  code: string;
  severity: 'info' | 'warning' | 'critical';
  modules: string[];
  message: string;
  resolution_note: string;
}

export interface WorkflowStage {
  stage_number: number;
  stage_name: string;
  status: string;
  summary: string;
}

export interface AdvisoryResult {
  crop_name: string;
  crop_profile?: Record<string, any>;
  soil: SoilHealthResult;
  irrigation: IrrigationResult;
  fertilizer: FertilizerResult;
  risks: HazardRiskResult;
  crop_comparison?: CropComparisonMatrix;
  conflict_flags?: ConflictFlag[];
  workflow_stages?: WorkflowStage[];
  limitations?: string[];
}

export interface PredictResponse {
  status: 'success' | 'error';
  prediction: PredictionResult;
  advisory: AdvisoryResult;
  record_id?: number;
  sanitized_inputs?: Record<string, any>;
  error?: string;
  message?: string;
  details?: Record<string, string>;
}

export interface WhatIfProbabilityShift {
  crop: string;
  baseline_percentage: number;
  simulated_percentage: number;
  shift_percentage: number;
  direction: 'positive' | 'negative' | 'neutral';
}

export interface WhatIfSimulationResult {
  baseline_crop: string;
  baseline_confidence: number;
  simulated_crop: string;
  simulated_confidence: number;
  recommendation_changed: boolean;
  changes_applied: {
    field: string;
    old_value: any;
    new_value: any;
    delta: number;
  }[];
  probability_shifts: WhatIfProbabilityShift[];
  insight_summary: string;
  baseline_prediction?: PredictionResult;
  simulated_prediction?: PredictionResult;
}

export interface WhatIfResponse {
  status: 'success' | 'error';
  simulation: WhatIfSimulationResult;
  error?: string;
  message?: string;
}

export interface WeatherData {
  status?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  expected_rainfall_24h: number;
  source: string;
}

export interface WeatherResponse {
  status: 'success' | 'error';
  weather?: WeatherData;
  error?: string;
}

export interface HistoryRecord {
  id: number;
  timestamp: string;
  crop: string;
  confidence: number;
  location: string;
  season: string;
  farm_area: number;
  fertility_class: 'High' | 'Medium' | 'Low';
  soil_score: number;
  irrigation_priority: 'High' | 'Medium' | 'Low';
  inputs?: Record<string, any>;
  advisory_summary?: {
    soil_score?: number;
    irrigation_priority?: string;
    irrigation_litres?: number;
    fertilizer?: string[];
    risks?: string[];
    soil_details?: {
      status?: string;
      fertility_class?: string;
      score?: number;
      ph?: number;
      electrical_conductivity?: number;
      organic_carbon?: number;
      organic_matter?: number;
      soil_texture?: string;
      deficiencies?: string[];
      excesses?: string[];
      corrective_actions?: string[];
    };
    irrigation_details?: {
      priority?: string;
      irrigation_required?: string;
      next_irrigation_time?: string;
      daily_water_requirement_mm?: number;
      water_quantity_litres?: number;
      water_quantity_m3?: number;
      recommended_actions?: string[];
    };
    fertilizer_details?: {
      recommendations?: string[];
      commercial_fertilizers?: CommercialFertilizers;
      total_farm_requirements?: TotalFarmFertilizers;
      organic_alternatives?: OrganicAlternatives;
      application_schedule?: string[];
      deficits?: Record<string, number>;
    };
    crop_comparison?: CropComparisonMatrix;
  };
}

export interface HistoryResponse {
  status: 'success' | 'error';
  history: HistoryRecord[];
  count?: number;
  total?: number;
}

export interface ExperimentsSummaryResponse {
  status: 'success' | 'error';
  experiments: {
    environment: Record<string, any>;
    preprocessing: Record<string, any>;
    modules: Record<string, {
      metrics: Record<string, any>;
      benchmark: Record<string, any>[];
    }>;
    xai_evaluation: Record<string, any>;
  };
}

export interface CropProfile {
  display_name: string;
  category: string;
  season: string;
  duration_days: string;
  yield_potential: string;
  kc_mid: number;
  opt_n: number;
  opt_p: number;
  opt_k: number;
  min_ph: number;
  max_ph: number;
  water_demand: 'Low' | 'Medium' | 'High' | string;
  min_temp: number;
  max_temp: number;
  frost_sensitive: boolean;
  ideal_soil: string[];
  description: string;
}

export interface CropsListResponse {
  count: number;
  crops: Record<string, CropProfile>;
}

export interface DatasetAuditResponse {
  status: 'success' | 'error';
  audit: {
    schema_and_missingness?: Record<string, any>;
    duplicates?: Record<string, any>;
    outliers?: Record<string, any>;
    target_distributions?: Record<string, any>;
  };
  preprocessing: Record<string, any>;
}

export interface ApiMeta {
  status: 'success';
  service: string;
  version: string;
  model_loaded: boolean;
  crop_count: number;
  feature_count: number;
  modules: string[];
  explainability: string[];
  endpoints: string[];
}

export interface HistoryStats {
  total: number;
  average_confidence: number;
  average_soil_score: number;
  unique_crops: number;
  top_crops: { crop: string; count: number }[];
  fertility_breakdown: Record<string, number>;
  irrigation_breakdown: Record<string, number>;
  season_breakdown: Record<string, number>;
}

export interface ApiErrorBody {
  status: 'error';
  error: string;
  message: string;
  details?: Record<string, string>;
  request_id?: string;
}

export interface FarmScenario {
  key: string;
  title: string;
  category: string;
  description?: string;
  parameters: Partial<import('./schemas').FarmInputs>;
}
