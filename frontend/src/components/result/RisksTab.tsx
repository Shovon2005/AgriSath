import { ShieldCheck } from 'lucide-react';
import { Badge, Card, CardBody, EmptyState, toneForLevel } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { HazardRiskResult } from '@/types/api';

const border = { clay: 'border-l-clay', saffron: 'border-l-saffron', leaf: 'border-l-leaf', neutral: 'border-l-line', sky: 'border-l-sky' } as const;

export function RisksTab({ risks }: { risks: HazardRiskResult }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">Overall hazard level</span>
        <Badge tone={toneForLevel(risks.overall_risk_level)} className="text-sm">{risks.overall_risk_level}</Badge>
      </div>
      {risks.risk_matrix.length === 0 ? (
        <EmptyState icon={<ShieldCheck size={22} />} title="No hazards flagged" description="Frost, heat, pest, fungal and urban-interface checks all came back clear for these inputs." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {risks.risk_matrix.map((r) => {
            const tone = toneForLevel(r.level);
            return (
              <li key={r.hazard}>
                <Card className={cn('h-full border-l-4', border[tone])}>
                  <CardBody className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg">{r.hazard}</h3>
                      <Badge tone={tone}>{r.level}</Badge>
                    </div>
                    <p className="text-sm text-muted">{r.impact}</p>
                    <p className="text-sm">
                      <span className="font-medium">Mitigation: </span>
                      {r.mitigation}
                    </p>
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
