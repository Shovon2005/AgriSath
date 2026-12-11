import React from 'react';
import { CloudSun } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { InputWithUnit } from '@/components/ui/InputWithUnit';
import { FarmInputs } from '@/types/schemas';

interface EnvironmentalSectionProps {
  formData: Partial<FarmInputs>;
  errors: Record<string, string>;
  onChange: (field: keyof FarmInputs, value: any) => void;
}

export function EnvironmentalSection({
  formData,
  errors,
  onChange,
}: EnvironmentalSectionProps) {
  const handleNumericChange = (field: keyof FarmInputs, rawVal: string) => {
    if (rawVal === '') {
      onChange(field, undefined);
      return;
    }
    const num = parseFloat(rawVal);
    onChange(field, isNaN(num) ? rawVal : num);
  };

  return (
    <Card>
      <CardHeader
        icon={<CloudSun className="w-4 h-4" />}
        title="Climate &amp; Weather Conditions"
        subtitle="Temperature, humidity, seasonal rainfall, sunlight, wind, CO₂, and frost risk"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Temperature */}
        <InputWithUnit
          label="Temperature"
          unit="°C"
          type="number"
          step="any"
          requiredStar
          placeholder="25"
          value={formData.temperature ?? ''}
          error={errors.temperature}
          onChange={(e) => handleNumericChange('temperature', e.target.value)}
        />

        {/* Humidity */}
        <InputWithUnit
          label="Humidity"
          unit="%"
          type="number"
          step="any"
          requiredStar
          placeholder="80"
          value={formData.humidity ?? ''}
          error={errors.humidity}
          onChange={(e) => handleNumericChange('humidity', e.target.value)}
        />

        {/* Rainfall */}
        <InputWithUnit
          label="Rainfall"
          unit="mm"
          type="number"
          step="any"
          requiredStar
          placeholder="200"
          value={formData.rainfall ?? ''}
          error={errors.rainfall}
          onChange={(e) => handleNumericChange('rainfall', e.target.value)}
        />

        {/* Sunlight Exposure */}
        <InputWithUnit
          label="Sunlight Exposure"
          unit="hours"
          type="number"
          step="any"
          requiredStar
          placeholder="8"
          value={formData.sunlight_exposure ?? ''}
          error={errors.sunlight_exposure}
          onChange={(e) => handleNumericChange('sunlight_exposure', e.target.value)}
        />

        {/* Wind Speed */}
        <InputWithUnit
          label="Wind Speed"
          unit="m/s"
          type="number"
          step="any"
          requiredStar
          placeholder="3.5"
          value={formData.wind_speed ?? ''}
          error={errors.wind_speed}
          onChange={(e) => handleNumericChange('wind_speed', e.target.value)}
        />

        {/* CO2 Concentration */}
        <InputWithUnit
          label="CO₂ Concentration"
          unit="ppm"
          type="number"
          step="any"
          requiredStar
          placeholder="400"
          value={formData.co2_concentration ?? ''}
          error={errors.co2_concentration}
          onChange={(e) => handleNumericChange('co2_concentration', e.target.value)}
        />

        {/* Frost Risk (Col 1) */}
        <InputWithUnit
          label="Frost Risk"
          unit="%"
          type="number"
          step="any"
          requiredStar
          placeholder="5"
          value={formData.frost_risk ?? ''}
          error={errors.frost_risk}
          helperText="Hazard threshold: > 20% triggers frost mitigation"
          onChange={(e) => handleNumericChange('frost_risk', e.target.value)}
        />

        <div className="sm:col-span-2 surface-muted p-3.5 flex items-center text-xs text-neutral-600 leading-relaxed">
          <span>
            Temperature, humidity, wind speed, and rainfall can be populated automatically via{' '}
            <strong className="text-neutral-800">Fetch Weather</strong> in the Location section above.
          </span>
        </div>
      </div>
    </Card>
  );
}
