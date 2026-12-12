import { Droplets, Timer, Waves } from 'lucide-react';
import { Badge, Callout, Card, CardBody, CardHeader, CardTitle, Stat, toneForLevel } from '@/components/ui';
import { formatLitres, formatNumber, toPercent } from '@/lib/format';
import type { IrrigationResult } from '@/types/api';

export function IrrigationTab({ irrigation: i }: { irrigation: IrrigationResult }) {
  const ml = i.ml_prediction;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone={toneForLevel(i.priority)} className="text-sm">{i.priority} priority</Badge>
        <span className="text-sm text-muted">{i.irrigation_required}</span>
      </div>
      {i.message && <p className="prose-note text-base">{i.message}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Next irrigation" value={<span className="text-2xl">{i.next_irrigation_time}</span>} icon={<Timer size={16} />} />
        <Stat label="Crop demand" value={formatNumber(i.daily_water_requirement_mm, 1)} unit="mm / day" detail={`Kc ${i.crop_coefficient_kc ?? '—'} · ${i.crop_water_demand ?? ''} demand`} icon={<Droplets size={16} />} />
        <Stat label="Apply now" value={formatLitres(i.water_quantity_litres)} detail={`${formatNumber(i.water_quantity_m3, 1)} m³ over ${formatNumber(i.farm_area_ha, 2)} ha`} icon={<Waves size={16} />} />
        <Stat label="Daily farm demand" value={formatLitres(i.daily_water_litres)} detail={i.rainfall_suppressed ? 'Reduced: rain forecast' : `Forecast rain ${i.expected_rainfall_24h ?? 0} mm`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recommended actions</CardTitle>
          </CardHeader>
          <CardBody>
            <ul className="space-y-2 text-sm">
              {i.recommended_actions.map((a) => (
                <li key={a} className="flex gap-2">
                  <span className="text-leaf">→</span>
                  {a}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Rule engine vs ML classifier</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3 text-sm">
            <p>
              <strong>Rule-based (used for the plan):</strong> {i.priority} priority from soil moisture {i.soil_moisture ?? '—'}%, evapotranspiration risk <em>{i.evapotranspiration_risk}</em> and forecast rain.
            </p>
            {ml?.available && (
              <p>
                <strong>ML classifier (secondary):</strong> {ml.predicted_need}
                {ml.confidence != null && `, ${formatNumber(toPercent(ml.confidence), 0)}% confidence`} ({ml.model_name}).
              </p>
            )}
          </CardBody>
        </Card>
      </div>
      {i.caveat && <Callout kind="caveat" title="Why the ML class is secondary">{i.caveat}</Callout>}
    </div>
  );
}
