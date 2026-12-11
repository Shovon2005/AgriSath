'use client';

import React from 'react';
import { Sigma } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';

export function MathFormulationsCard() {
  const formulas = [
    {
      title: 'Classification Modules (Soil, Crop, Irrigation)',
      eq: 'ŷ_k = arg max_c P(y_k = c | x; θ_k)',
      metrics: 'Accuracy, Macro/Weighted Precision, Recall, F1-Score, and Confusion Matrix',
    },
    {
      title: 'Regression Module (Fertilizer Usage)',
      eq: 'ŷ_k = f_k(x; θ_k)',
      metrics: 'MAE = (1/n) Σ |y_i − ŷ_i|, RMSE = √((1/n) Σ (y_i − ŷ_i)²), R² = 1 − Σ(y_i − ŷ_i)² / Σ(y_i − ȳ)²',
    },
    {
      title: 'SHAP Additive Feature Attribution',
      eq: 'f(x) = φ_0 + Σ_i φ_i',
      metrics: 'Background reference sample (n=50), TreeExplainer / LinearExplainer, perturbation Jaccard & Spearman ρ',
    },
    {
      title: 'LIME Local Surrogate Explanation',
      eq: 'ξ(x) = arg min_{g ∈ G} L(f, g, π_x) + Ω(g)',
      metrics: 'Trained strictly on X_train; reports locality-weighted fidelity R², intercept, and local prediction',
    },
  ];

  return (
    <Card className="space-y-4">
      <CardHeader
        icon={<Sigma className="w-5 h-5" />}
        iconBgClass="bg-indigo-100 text-indigo-800"
        title="Mathematical Formulations &amp; Evaluation Metrics (Paper Section IV)"
        subtitle="Task-appropriate objectives and explainability stability definitions"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formulas.map((f) => (
          <div key={f.title} className="surface-muted p-4 space-y-2">
            <div className="text-xs font-extrabold text-slate-900">{f.title}</div>
            <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 font-mono text-xs text-agri-800 font-bold">
              {f.eq}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{f.metrics}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
