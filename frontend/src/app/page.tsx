'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Brain, AlertCircle, Loader2, Layers, ShieldCheck, Cpu } from 'lucide-react';
import { ScenarioPresetsBar, ScenarioItem } from '@/components/form/ScenarioPresetsBar';
import { SoilParametersSection } from '@/components/form/SoilParametersSection';
import { FarmContextSection } from '@/components/form/FarmContextSection';
import { EnvironmentalSection } from '@/components/form/EnvironmentalSection';
import { FarmManagementSection } from '@/components/form/FarmManagementSection';
import { PredictActionBar } from '@/components/form/PredictActionBar';
import { StudioLiveSummary } from '@/components/form/StudioLiveSummary';
import { FarmInputs } from '@/types/schemas';
import { WeatherData } from '@/types/api';
import { api } from '@/lib/api';
import { BASELINE_RICE_PARAMS, STUDIO_SECTIONS } from '@/lib/constants';
import { saveLatestPrediction, consumeRestoreInputs } from '@/lib/storage';

function HomePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [scenarios, setScenarios] = useState<Record<string, ScenarioItem>>({});
  const [formData, setFormData] = useState<Partial<FarmInputs>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const restored = consumeRestoreInputs();
    if (restored) {
      setFormData(restored);
      setActivePreset('restored');
    }

    async function loadScenarios() {
      try {
        const data = await api.fetchScenarios();
        setScenarios(data);
        const demoKey = searchParams.get('demo');
        if (demoKey && data[demoKey]) {
          setFormData(data[demoKey].parameters);
          setActivePreset(demoKey);
        }
      } catch (err) {
        console.warn('Could not load dynamic scenarios:', err);
      }
    }
    loadScenarios();
  }, [searchParams]);

  const handleFieldChange = (field: keyof FarmInputs, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSelectPreset = (scenario: ScenarioItem) => {
    setFormData(scenario.parameters);
    setActivePreset(scenario.key);
    setErrors({});
    setSubmitError(null);
  };

  const handleFillBaseline = () => {
    setFormData(BASELINE_RICE_PARAMS);
    setActivePreset('rice');
    setErrors({});
    setSubmitError(null);
  };

  const handleReset = () => {
    setFormData({});
    setActivePreset(null);
    setErrors({});
    setSubmitError(null);
  };

  const handleWeatherSync = (weather: WeatherData) => {
    setFormData((prev) => ({
      ...prev,
      temperature: weather.temperature,
      humidity: weather.humidity,
      rainfall: weather.rainfall,
      wind_speed: weather.wind_speed,
      expected_rainfall_24h: weather.expected_rainfall_24h,
    }));
  };

  const validateForm = (): boolean => {
    const requiredFields: (keyof FarmInputs)[] = [
      'N', 'P', 'K', 'ph', 'soil_type', 'temperature', 'humidity', 'rainfall',
      'sunlight_exposure', 'wind_speed', 'co2_concentration', 'frost_risk',
      'irrigation_frequency', 'crop_density', 'pest_pressure', 'fertilizer_usage',
      'growth_stage', 'water_source_type', 'urban_area_proximity', 'water_usage_efficiency',
    ];

    const newErrors: Record<string, string> = {};
    for (const f of requiredFields) {
      const val = formData[f];
      if (val === undefined || val === null || val === '') {
        newErrors[f] = 'Required';
      }
    }

    const hasOm =
      formData.organic_matter !== undefined &&
      formData.organic_matter !== null &&
      String(formData.organic_matter) !== '';
    const hasOc =
      formData.organic_carbon !== undefined &&
      formData.organic_carbon !== null &&
      String(formData.organic_carbon) !== '';
    if (!hasOm && !hasOc) {
      newErrors.organic_matter = 'Required (or enter OC)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      setSubmitError(
        'Please complete all highlighted parameters, or click "Auto-Fill Baseline" to load a sample farm.'
      );
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.predictCrop(formData);
      if (res.status === 'success') {
        saveLatestPrediction(res, formData);
        router.push('/result');
      } else {
        setSubmitError(res.message || 'Prediction failed. Please verify input values.');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Network error connecting to decision support engine.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Precision Agronomy Hero */}
      <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/40 to-amber-50/30 p-6 sm:p-8 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-900 text-xs font-bold">
              <Brain className="w-3.5 h-3.5 text-emerald-700" />
              <span>Decision Studio &bull; 6-Stage Explainable AI Framework</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Integrated Soil, Crop, Irrigation &amp; Fertilizer{' '}
              <span className="text-agri-700">Decision Support</span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter soil chemistry, weather telemetry, and farm management parameters to run all
              four ML modules with dual <strong>SHAP + LIME</strong> explanations and explicit
              conflict flagging.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="surface-card p-3.5 text-center">
              <Cpu className="w-4 h-4 text-agri-600 mx-auto mb-1" />
              <div className="text-lg font-extrabold font-mono text-slate-900">4</div>
              <div className="text-[11px] font-semibold text-slate-500">ML Modules</div>
            </div>
            <div className="surface-card p-3.5 text-center">
              <Layers className="w-4 h-4 text-agri-600 mx-auto mb-1" />
              <div className="text-lg font-extrabold font-mono text-slate-900">22</div>
              <div className="text-[11px] font-semibold text-slate-500">Features</div>
            </div>
            <div className="surface-card p-3.5 text-center">
              <ShieldCheck className="w-4 h-4 text-agri-600 mx-auto mb-1" />
              <div className="text-lg font-extrabold font-mono text-slate-900">SHAP+LIME</div>
              <div className="text-[11px] font-semibold text-slate-500">Dual XAI</div>
            </div>
          </div>
        </div>

        {/* Section Anchor Pills */}
        <div className="flex flex-wrap gap-2 pt-5 mt-5 border-t border-emerald-200/60">
          {STUDIO_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-agri-400 hover:text-agri-800 transition"
            >
              {sec.label}
            </a>
          ))}
        </div>
      </section>

      {/* Scenario Presets */}
      <ScenarioPresetsBar
        scenarios={scenarios}
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onFillBaseline={handleFillBaseline}
        onReset={handleReset}
      />

      {submitError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* 12-Col Workspace: Form (8) + Sticky Live Summary (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-6" noValidate>
          <div id="soil">
            <SoilParametersSection
              formData={formData}
              errors={errors}
              onChange={handleFieldChange}
            />
          </div>

          <div id="context">
            <FarmContextSection
              formData={formData}
              errors={errors}
              onChange={handleFieldChange}
              onWeatherSync={handleWeatherSync}
            />
          </div>

          <div id="environment">
            <EnvironmentalSection
              formData={formData}
              errors={errors}
              onChange={handleFieldChange}
            />
          </div>

          <div id="management">
            <FarmManagementSection
              formData={formData}
              errors={errors}
              onChange={handleFieldChange}
            />
          </div>

          <PredictActionBar isLoading={isLoading} />
        </form>

        <div className="lg:col-span-4">
          <StudioLiveSummary formData={formData} activePreset={activePreset} />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-24 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-agri-600" />
          <span className="text-xs font-semibold">Initializing Decision Studio...</span>
        </div>
      }
    >
      <HomePageContent />
    </React.Suspense>
  );
}
