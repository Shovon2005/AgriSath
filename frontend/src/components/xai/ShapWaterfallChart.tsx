'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Brain, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { FeatureImportanceItem, ShapWaterfall } from '@/types/api';

interface ShapWaterfallChartProps {
  cropName: string;
  importantFeatures?: FeatureImportanceItem[];
  waterfall?: ShapWaterfall;
  explanationNarrative?: string;
}

export function ShapWaterfallChart({
  cropName,
  importantFeatures = [],
  waterfall,
  explanationNarrative,
}: ShapWaterfallChartProps) {
  const steps = waterfall?.steps || [];

  // Use waterfall steps if available, or fall back to important_features (preferring signed shap_value)
  const chartData = steps.length > 0
    ? steps
        .filter((s) => !s.feature.startsWith('Other '))
        .map((s) => ({
          name: s.feature,
          value: parseFloat(Number(s.delta ?? s.shap_value ?? 0).toFixed(4)),
          direction: s.direction,
          raw: s.formatted_delta || '',
        }))
    : importantFeatures.map((f) => {
        const signed = f.shap_value !== undefined ? Number(f.shap_value) : Number(f.importance);
        return {
          name: f.feature,
          value: parseFloat(signed.toFixed(4)),
          direction: f.direction || (signed >= 0 ? 'positive' : 'negative'),
          raw: f.impact_percentage !== undefined ? `${f.impact_percentage}% weight` : '',
        };
      });

  if (chartData.length === 0) return null;

  const narrativeText = waterfall?.natural_language_explanation || explanationNarrative;

  return (
    <Card className="border-emerald-100">
      <CardHeader
        icon={<Brain className="w-5 h-5" />}
        iconBgClass="bg-emerald-100 text-emerald-800"
        title="Explainable AI (TreeExplainer SHAP)"
        subtitle={`Exact localized feature contributions determining recommendation for ${cropName}`}
        badge={
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Local Instance XAI
          </span>
        }
      />

      {narrativeText && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs sm:text-sm text-emerald-950 font-medium leading-relaxed">
          {narrativeText}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 items-center">
        {/* Recharts Bar Chart */}
        <div className="w-full lg:w-3/5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
            >
              <XAxis type="number" domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fontWeight: 600 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-lg text-xs shadow-lg">
                        <strong className="block mb-1">{d.name}</strong>
                        <div>SHAP Contribution: <span className="font-bold">{d.value > 0 ? `+${d.value}` : d.value}</span></div>
                        {d.raw && <div>Delta: <span className="text-emerald-300 font-bold">{d.raw}</span></div>}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine x={0} stroke="#94a3b8" />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.direction === 'negative' || entry.value < 0 ? '#ef4444' : '#16a34a'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Narrative Breakdown */}
        <div className="w-full lg:w-2/5 flex flex-col gap-2.5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Directional Driver Insights
          </span>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {chartData.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  {item.value >= 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold text-slate-800 block">{item.name}</span>
                    {item.raw && <span className="text-[11px] text-slate-500">Impact: {item.raw}</span>}
                  </div>
                </div>
                <span
                  className={`font-black text-xs px-2 py-0.5 rounded-md ${
                    item.value >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {item.value > 0 ? `+${item.value}` : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
