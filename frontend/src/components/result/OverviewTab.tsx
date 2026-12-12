import { Droplets, FlaskConical, Leaf, ShieldAlert } from 'lucide-react';
import { Badge, Card, CardBody, toneForLevel } from '@/components/ui';
import { formatLitres, formatNumber } from '@/lib/format';
import type { AdvisoryResult } from '@/types/api';

export function OverviewTab({ advisory: a, onJump }: { advisory: AdvisoryResult; onJump: (tab: string) => void }) {
  const tiles = [
    {
      tab: 'soil',
      icon: FlaskConical,
      title: 'Soil',
      big: `${a.soil.score}/100`,
      line: `${a.soil.fertility_class} fertility · ${a.soil.soil_texture}`,
      badge: <Badge tone={toneForLevel(a.soil.fertility_class, true)}>{a.soil.status}</Badge>,
    },
    {
      tab: 'irrigation',
      icon: Droplets,
      title: 'Irrigation',
      big: a.irrigation.priority,
      line: `${a.irrigation.next_irrigation_time} · ${formatLitres(a.irrigation.water_quantity_litres)} now`,
      badge: <Badge tone={toneForLevel(a.irrigation.priority)}>{a.irrigation.priority} priority</Badge>,
    },
    {
      tab: 'fertilizer',
      icon: Leaf,
      title: 'Fertilizer',
      big: `${formatNumber(a.fertilizer.commercial_fertilizers.urea_kg_ha, 0)} kg/ha`,
      line: `Urea · deficits N ${a.fertilizer.deficits.N} · P ${a.fertilizer.deficits.P} · K ${a.fertilizer.deficits.K}`,
      badge: <Badge tone="sky">{a.fertilizer.ml_prediction?.intensity_category ?? 'Plan'} intensity</Badge>,
    },
    {
      tab: 'risks',
      icon: ShieldAlert,
      title: 'Hazards',
      big: a.risks.overall_risk_level,
      line: `${a.risks.risk_matrix.length} hazard${a.risks.risk_matrix.length === 1 ? '' : 's'} flagged`,
      badge: <Badge tone={toneForLevel(a.risks.overall_risk_level)}>{a.risks.overall_risk_level}</Badge>,
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {tiles.map((t) => (
        <button key={t.tab} type="button" onClick={() => onJump(t.tab)} className="text-left focus-visible:outline-none focus-visible:shadow-focus rounded-card">
          <Card interactive className="h-full">
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted">
                  <t.icon size={16} /> {t.title}
                </span>
                {t.badge}
              </div>
              <p className="font-display text-4xl">{t.big}</p>
              <p className="text-sm text-muted">{t.line}</p>
            </CardBody>
          </Card>
        </button>
      ))}
    </div>
  );
}
