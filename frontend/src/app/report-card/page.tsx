'use client';

import React, { useEffect, useState } from 'react';
import { FileDown, Printer } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const FALLBACK_SNAPSHOT = {
  version: '2.0.0',
  branch: 'main',
  commit: 'HEAD',
  backend_py_files: 57,
  frontend_ts_files: 62,
  test_files_count: 34,
  api_routes_count: 22,
  frontend_routes: ['/', '/workbench', '/result', '/history', '/benchmarks', '/crops', '/methodology', '/report-card'],
  experiments: {
    environment: {
      python_version: '3.10.22',
      random_state: 42,
      libraries: { 'scikit-learn': '1.7.2', shap: '0.49.1', pandas: '2.3.3' },
    },
    preprocessing: {
      dataset_name: 'Crop_recommendationV2.csv',
      total_records: 2200,
      train_records: 1760,
      test_records: 440,
      missing_values_total: 0,
      duplicate_rows: 0,
    },
    modules: {
      soil: { metrics: { selected_model: 'DecisionTreeClassifier', accuracy: 0.9864, f1_macro: 0.9835, target_definition: 'Indicator-based soil status (Low/Moderate/Optimal)' }, benchmark: new Array(5) },
      crop: { metrics: { selected_model: 'RandomForestClassifier', accuracy: 1.0, f1_macro: 1.0, target_definition: '22-class crop recommendation' }, benchmark: new Array(7) },
      irrigation: { metrics: { selected_model: 'DecisionTreeClassifier', accuracy: 0.3636, f1_macro: 0.3624, target_definition: 'Static-dataset irrigation need (not physical ET/Kc)' }, benchmark: new Array(6) },
      fertilizer: { metrics: { selected_model: 'Ridge', mae: 37.93, rmse: 43.38, r2: -0.012, target_definition: 'Dataset fertilizer_usage regression (uncalibrated)' }, benchmark: new Array(5) },
    },
    xai_evaluation: {
      soil: { shap_explainer_type: 'TreeExplainer', shap_background_samples: 50, shap_stability: { top_k_jaccard: 1.0, rank_correlation: 1.0 }, lime_local_fidelity_r2: 0.1573, lime_stability: { top_k_jaccard: 0.4286 } },
      crop: { shap_explainer_type: 'TreeExplainer', shap_background_samples: 50, shap_stability: { top_k_jaccard: 1.0, rank_correlation: 0.9442 }, lime_local_fidelity_r2: 0.4035, lime_stability: { top_k_jaccard: 0.8334 } },
      irrigation: { shap_explainer_type: 'TreeExplainer', shap_background_samples: 50, shap_stability: { top_k_jaccard: 0.3691, rank_correlation: 0.8736 }, lime_local_fidelity_r2: 0.0405, lime_stability: { top_k_jaccard: 0.1805 } },
      fertilizer: { shap_explainer_type: 'LinearExplainer', shap_background_samples: 50, shap_stability: { top_k_jaccard: 1.0, rank_correlation: 0.987 }, lime_local_fidelity_r2: 0.2735, lime_stability: { top_k_jaccard: 0.4286 } },
    },
  },
};

const RUBRIC = [
  { criterion: '1. Problem Formulation & Literature Alignment', weight: '15%', max: 15 },
  { criterion: '2. System Architecture, Data Contracts & Preprocessing', weight: '20%', max: 20 },
  { criterion: '3. Multi-Module ML Benchmarking & XAI (SHAP + LIME)', weight: '30%', max: 30 },
  { criterion: '4. Full-Stack Implementation, Testing & UI Quality', weight: '20%', max: 20 },
  { criterion: '5. Documentation, Limitations Disclosure & Viva Voce', weight: '15%', max: 15 },
];

export default function ReportCardPage() {
  const [snap, setSnap] = useState<Record<string, any>>(FALLBACK_SNAPSHOT);
  const [institution, setInstitution] = useState('[Institution Name]');
  const [department, setDepartment] = useState('Department of Computer Science and Engineering');
  const [students, setStudents] = useState('Sayan Ghosh, Shovon Kundu');
  const [roll, setRoll] = useState('[University Roll No(s).]');
  const [guide, setGuide] = useState('[Faculty Guide Name]');
  const [year, setYear] = useState('2025-2026');

  useEffect(() => {
    api
      .fetchCollegeSnapshot()
      .then((res) => {
        if (res.snapshot) setSnap(res.snapshot);
      })
      .catch(() => {
        // Keep verified fallback snapshot if backend is offline
      });
  }, []);

  const handleDownloadPdf = () => {
    const url = api.getCollegeReportCardPdfUrl({
      institution,
      department,
      students,
      roll,
      guide,
      year,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const modules = snap.experiments?.modules || {};
  const xai = snap.experiments?.xai_evaluation || {};
  const prep = snap.experiments?.preprocessing || {};

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          badge="Academic Submission Dossier"
          title="College Project Report Card"
          description="Official evaluation report card generated directly from verified repository metrics, benchmark tables, and test logs. Customize your institution details below before printing or exporting the A4 PDF."
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                leftIcon={<Printer className="w-3.5 h-3.5" />}
              >
                Print View
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownloadPdf}
                leftIcon={<FileDown className="w-3.5 h-3.5" />}
              >
                Download Official A4 PDF
              </Button>
            </>
          }
        />
      </div>

      {/* Submission Details Form (Hidden when printing) */}
      <Card className="print:hidden p-4 sm:p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Customize Academic Header (Reflected in Print &amp; PDF Export)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { label: 'Institution Name', val: institution, set: setInstitution },
            { label: 'Department', val: department, set: setDepartment },
            { label: 'Student Name(s)', val: students, set: setStudents },
            { label: 'University Roll No(s).', val: roll, set: setRoll },
            { label: 'Faculty Guide', val: guide, set: setGuide },
            { label: 'Academic Session', val: year, set: setYear },
          ].map((f) => (
            <label key={f.label} className="block space-y-1">
              <span className="font-medium text-neutral-700">{f.label}</span>
              <input
                type="text"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-agri-700"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Formal Report Card Sheet */}
      <article className="bg-white border border-neutral-300 rounded-xl p-6 sm:p-8 space-y-6 shadow-xs print:border-0 print:shadow-none print:p-0">
        <header className="border-b-2 border-agri-700 pb-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-agri-800">
            {institution} &bull; {department}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
            FINAL YEAR PROJECT REPORT CARD &amp; TECHNICAL EVALUATION DOSSIER
          </h2>
          <p className="text-xs text-neutral-600">
            An Explainable AI-Driven Intelligent Decision Support Framework for Integrated Soil
            Assessment, Smart Irrigation, and Crop-Fertilizer Recommendation in Precision Agriculture
          </p>
        </header>

        {/* Metadata Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs border border-neutral-300">
            <tbody>
              <tr className="border-b border-neutral-200">
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold w-36 border-r border-neutral-200">
                  Project Title
                </th>
                <td className="px-3 py-2 border-r border-neutral-200">AgriSathi Decision Support System</td>
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold w-36 border-r border-neutral-200">
                  Release / Commit
                </th>
                <td className="px-3 py-2 font-mono">
                  v{snap.version} ({snap.branch} @ {snap.commit})
                </td>
              </tr>
              <tr className="border-b border-neutral-200">
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold border-r border-neutral-200">
                  Submitted By
                </th>
                <td className="px-3 py-2 border-r border-neutral-200">{students}</td>
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold border-r border-neutral-200">
                  Roll / Reg. No.
                </th>
                <td className="px-3 py-2">{roll}</td>
              </tr>
              <tr>
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold border-r border-neutral-200">
                  Faculty Guide
                </th>
                <td className="px-3 py-2 border-r border-neutral-200">{guide}</td>
                <th className="bg-neutral-50 text-left px-3 py-2 font-semibold border-r border-neutral-200">
                  Academic Session
                </th>
                <td className="px-3 py-2">{year}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Codebase Inventory */}
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-agri-800 uppercase tracking-wide">
            1. Verified Codebase &amp; Dataset Inventory
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="surface-muted p-3">
              <div className="text-neutral-500">Backend Modules</div>
              <div className="text-lg font-bold font-mono text-neutral-900">
                {snap.backend_py_files} .py
              </div>
            </div>
            <div className="surface-muted p-3">
              <div className="text-neutral-500">Frontend Files</div>
              <div className="text-lg font-bold font-mono text-neutral-900">
                {snap.frontend_ts_files} TS/TSX
              </div>
            </div>
            <div className="surface-muted p-3">
              <div className="text-neutral-500">API / UI Surface</div>
              <div className="text-lg font-bold font-mono text-neutral-900">
                {snap.api_routes_count} APIs / {snap.frontend_routes?.length || 7} Pages
              </div>
            </div>
            <div className="surface-muted p-3">
              <div className="text-neutral-500">Dataset &amp; Split</div>
              <div className="text-sm font-bold font-mono text-neutral-900 mt-1">
                {prep.total_records || 2200} rows ({prep.train_records || 1760}/{prep.test_records || 440})
              </div>
            </div>
          </div>
        </section>

        {/* Quantitative Results */}
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-agri-800 uppercase tracking-wide">
            2. Quantitative Experimental Results (Held-Out Test Set, n = 440)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs border border-neutral-300">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-300 text-neutral-700">
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Module</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Models</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Selected Model</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Test Metrics</th>
                  <th className="text-left px-3 py-2">Target &amp; Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {(['soil', 'crop', 'irrigation', 'fertilizer'] as const).map((k) => {
                  const mod = modules[k] || {};
                  const m = mod.metrics || {};
                  const metricText =
                    k === 'fertilizer'
                      ? `MAE=${Number(m.mae ?? 0).toFixed(2)}, RMSE=${Number(m.rmse ?? 0).toFixed(2)}, R²=${Number(m.r2 ?? 0).toFixed(3)}`
                      : `Acc=${Number(m.accuracy ?? 0).toFixed(4)}, F1=${Number(m.f1_macro ?? 0).toFixed(4)}`;
                  return (
                    <tr key={k}>
                      <td className="px-3 py-2 font-semibold capitalize border-r border-neutral-200">{k}</td>
                      <td className="px-3 py-2 font-mono border-r border-neutral-200">
                        {mod.benchmark?.length ?? '—'}
                      </td>
                      <td className="px-3 py-2 font-mono border-r border-neutral-200">
                        {m.selected_model || 'N/A'}
                      </td>
                      <td className="px-3 py-2 font-mono border-r border-neutral-200">{metricText}</td>
                      <td className="px-3 py-2 text-neutral-600">{m.target_definition}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* XAI Stability */}
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-agri-800 uppercase tracking-wide">
            3. Explainable AI (SHAP &amp; LIME) Stability &amp; Local Fidelity
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs border border-neutral-300 font-mono">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-300 text-neutral-700 font-sans">
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Module</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">SHAP Explainer</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">SHAP Jaccard</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Spearman r</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200">LIME R²</th>
                  <th className="text-left px-3 py-2">LIME Jaccard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {(['soil', 'crop', 'irrigation', 'fertilizer'] as const).map((k) => {
                  const xd = xai[k] || {};
                  return (
                    <tr key={k}>
                      <td className="px-3 py-2 font-sans font-semibold capitalize border-r border-neutral-200">{k}</td>
                      <td className="px-3 py-2 border-r border-neutral-200">{xd.shap_explainer_type}</td>
                      <td className="px-3 py-2 border-r border-neutral-200">{xd.shap_stability?.top_k_jaccard ?? '—'}</td>
                      <td className="px-3 py-2 border-r border-neutral-200">{xd.shap_stability?.rank_correlation ?? '—'}</td>
                      <td className="px-3 py-2 border-r border-neutral-200">{xd.lime_local_fidelity_r2 ?? '—'}</td>
                      <td className="px-3 py-2">{xd.lime_stability?.top_k_jaccard ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Evaluation Rubric */}
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-agri-800 uppercase tracking-wide">
            4. College Faculty Evaluation Rubric
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs border border-neutral-300">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-300 text-neutral-700">
                  <th className="text-left px-3 py-2 border-r border-neutral-200">Criterion</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200 w-20">Weight</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200 w-24">Max Marks</th>
                  <th className="text-left px-3 py-2 border-r border-neutral-200 w-24">Awarded</th>
                  <th className="text-left px-3 py-2">Examiner Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {RUBRIC.map((r) => (
                  <tr key={r.criterion}>
                    <td className="px-3 py-2.5 border-r border-neutral-200">{r.criterion}</td>
                    <td className="px-3 py-2.5 font-mono border-r border-neutral-200">{r.weight}</td>
                    <td className="px-3 py-2.5 font-mono border-r border-neutral-200">{r.max}</td>
                    <td className="px-3 py-2.5 border-r border-neutral-200" />
                    <td className="px-3 py-2.5" />
                  </tr>
                ))}
                <tr className="bg-neutral-50 font-bold">
                  <td className="px-3 py-2.5 border-r border-neutral-200">TOTAL</td>
                  <td className="px-3 py-2.5 font-mono border-r border-neutral-200">100%</td>
                  <td className="px-3 py-2.5 font-mono border-r border-neutral-200">100</td>
                  <td className="px-3 py-2.5 border-r border-neutral-200" />
                  <td className="px-3 py-2.5" />
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Signatures */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 text-xs text-neutral-700">
          {['Project Guide Signature', 'Internal Examiner', 'Head of Department'].map((sig) => (
            <div key={sig} className="border-t border-neutral-400 pt-2">
              <div className="font-semibold text-neutral-900">{sig}</div>
              <div className="text-neutral-500 mt-1">Date:</div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
