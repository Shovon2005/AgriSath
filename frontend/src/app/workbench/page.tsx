'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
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

function WorkbenchContent() {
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
        console.warn('Could not load scenarios:', err);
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
      setSubmitError('Please fill in all required fields, or click "Load Rice Baseline".');
      window.scrollTo({ top: 180, behavior: 'smooth' });
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.predictCrop(formData);
      if (res.status === 'success') {
        saveLatestPrediction(res, formData);
        router.push('/result');
      } else {
        setSubmitError(res.message || 'Prediction failed. Please check your input values.');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to connect to the backend service.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Stage 1 & 2 — Field Input Workbench"
        title="Farm Parameters &amp; Advisory Analysis"
        description="Enter soil chemistry, weather conditions, and crop management inputs to run soil assessment, crop recommendation, irrigation guidance, and fertilizer analysis."
        actions={
          <div className="flex flex-wrap gap-1.5">
            {STUDIO_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="px-2.5 py-1 rounded-md bg-white border border-neutral-200 text-[11px] font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-colors"
              >
                {sec.label}
              </a>
            ))}
          </div>
        }
      />

      <ScenarioPresetsBar
        scenarios={scenarios}
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onFillBaseline={handleFillBaseline}
        onReset={handleReset}
      />

      {submitError && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 border-l-4 border-l-rose-600 text-rose-800 text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-5" noValidate>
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

export default function WorkbenchPage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-20 text-center text-neutral-500 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-agri-700" />
          <span className="text-xs">Loading workbench...</span>
        </div>
      }
    >
      <WorkbenchContent />
    </React.Suspense>
  );
}
