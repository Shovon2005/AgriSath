'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { HazardRiskResult } from '@/types/api';

export function RiskDiagnosticsPanel({ risks }: { risks: HazardRiskResult }) {
  const variant =
    risks.overall_risk_level === 'Critical' || risks.overall_risk_level === 'High'
      ? 'alert'
      : risks.overall_risk_level === 'Elevated' || risks.overall_risk_level === 'Medium'
      ? 'medium'
      : 'high';

  return (
    <Card className="space-y-4">
      <CardHeader
        icon={<AlertTriangle className="w-5 h-5" />}
        iconBgClass="bg-amber-100 text-amber-800"
        title="Environmental &amp; Hazard Risk Diagnostics"
        subtitle="Frost, heat stress, pest pressure, and foliar moisture hazards"
        badge={
          <Badge variant={variant} dot>
            {risks.overall_risk_level || 'Normal'} Risk
          </Badge>
        }
      />

      {risks.risk_matrix && risks.risk_matrix.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {risks.risk_matrix.map((hz, idx) => (
            <div key={idx} className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-slate-900">{hz.hazard}</strong>
                <Badge variant={hz.level === 'High' ? 'alert' : hz.level === 'Medium' ? 'medium' : 'high'}>
                  {hz.level}
                </Badge>
              </div>
              <p className="text-slate-600">
                <strong>Impact:</strong> {hz.impact}
              </p>
              <p className="text-emerald-800 font-semibold">
                <strong>Mitigation:</strong> {hz.mitigation}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>All environmental telemetry within safe boundaries. No acute hazards detected.</span>
        </div>
      )}
    </Card>
  );
}
