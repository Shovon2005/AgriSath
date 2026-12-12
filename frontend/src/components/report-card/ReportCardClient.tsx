'use client';

import { FileDown, Printer } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, CardTitle, Container, EmptyState, Field, PageHeader, SkeletonCard, Stat } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { api } from '@/lib/api';
import { MODULE_META, headline, type ModuleKey } from '@/lib/experiments';
import { formatNumber, formatPercent } from '@/lib/format';
import type { ExperimentsSummaryResponse } from '@/types/api';

interface Details {
  institution: string;
  department: string;
  students: string;
  roll: string;
  guide: string;
  year: string;
}
const EMPTY: Details = { institution: '', department: 'Department of Computer Science and Engineering', students: '', roll: '', guide: '', year: '2025-2026' };

function TextField({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <input id={id} aria-describedby={describedBy} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-control border border-line bg-sunken/60 px-3 text-sm outline-none focus:border-leaf focus:shadow-focus" />
      )}
    </Field>
  );
}

export function ReportCardClient() {
  const snap = useAsync((s) => api.collegeSnapshot(s), [], 'snapshot');
  const [d, setD] = useLocalStorage<Details>('agrisathi:report-card', EMPTY);
  const set = (k: keyof Details) => (v: string) => setD((p) => ({ ...p, [k]: v }));
  const s = snap.data?.snapshot as Record<string, unknown> | undefined;
  const exp = s?.experiments as ExperimentsSummaryResponse['experiments'] | undefined;

  const params: Record<string, string> = {};
  if (d.institution) params.institution = d.institution;
  if (d.department) params.department = d.department;
  if (d.students) params.students = d.students;
  if (d.roll) params.roll = d.roll;
  if (d.guide) params.guide = d.guide;
  if (d.year) params.year = d.year;

  return (
    <Container size="lg" className="space-y-10 py-12">
      <PageHeader
        eyebrow="Report card"
        title="Project verification report"
        description="A one-page A4 summary of the codebase and its measured results, generated from the live repository state — not typed by hand."
        actions={
          <>
            <Button href={api.collegeReportUrl(params)} leadingIcon={<FileDown size={16} />}>Download PDF</Button>
            <Button variant="secondary" leadingIcon={<Printer size={15} />} onClick={() => window.print()}>Print this page</Button>
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Card className="no-print self-start">
          <CardHeader><CardTitle>Cover details</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <TextField label="Institution" value={d.institution} onChange={set('institution')} />
            <TextField label="Department" value={d.department} onChange={set('department')} />
            <TextField label="Student names" hint="Comma-separated" value={d.students} onChange={set('students')} />
            <TextField label="Roll numbers" value={d.roll} onChange={set('roll')} />
            <TextField label="Faculty guide" value={d.guide} onChange={set('guide')} />
            <TextField label="Academic year" value={d.year} onChange={set('year')} />
            <p className="text-xs text-muted">Saved in this browser only. Empty fields appear as bracketed placeholders in the PDF.</p>
          </CardBody>
        </Card>

        <div className="min-w-0 space-y-6">
          {snap.loading && <SkeletonCard lines={6} />}
          {snap.error && <EmptyState title="Snapshot unavailable" description={snap.error.message} />}
          {s && (
            <>
              <section aria-label="Cover" className="rounded-hero border border-line bg-card p-8 text-center shadow-card">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{d.institution || '[Institution name]'}</p>
                <p className="mt-1 text-sm text-muted">{d.department}</p>
                <h2 className="mx-auto mt-6 max-w-lg text-3xl">AgriSathi: Explainable AI Decision Support for Precision Agriculture</h2>
                <p className="mt-6 text-sm">{d.students || '[Student names]'}</p>
                <p className="text-xs text-muted">{d.roll || '[Roll numbers]'} · Guide: {d.guide || '[Faculty guide]'} · {d.year}</p>
              </section>

              <div className="grid gap-4 sm:grid-cols-3">
                <Stat label="Version" value={String(s.version)} detail={`${s.branch} @ ${String(s.commit)}`} />
                <Stat label="Backend files" value={String(s.backend_py_files)} detail={`${s.test_files_count} test files`} />
                <Stat label="API routes" value={String(s.api_routes_count)} detail={`${s.frontend_ts_files} frontend source files`} />
              </div>

              {exp && (
                <Card>
                  <CardHeader><CardTitle>Measured results (held-out test split)</CardTitle></CardHeader>
                  <CardBody>
                    <div className="overflow-x-auto"><table className="w-full text-sm">
                      <caption className="sr-only">Per-module headline results</caption>
                      <thead><tr className="border-b border-line text-left text-xs uppercase tracking-wider text-muted"><th className="py-2">Module</th><th>Model</th><th className="text-right">Score</th><th className="text-right">CV</th><th className="text-right">Baseline</th></tr></thead>
                      <tbody className="divide-y divide-line">
                        {(Object.keys(MODULE_META) as ModuleKey[]).map((k) => {
                          const h = headline(exp, k);
                          if (!h) return null;
                          const f = (v: number | null) => (v === null ? '—' : h.metric === 'R²' ? formatNumber(v, 3) : formatPercent(v, 1));
                          return (
                            <tr key={k}>
                              <td className="py-2.5 font-medium">{MODULE_META[k].title}</td>
                              <td className="text-muted">{h.model}</td>
                              <td className="tabular text-right font-mono">{f(h.value)} <span className="text-[10px] text-muted">{h.metric}</span></td>
                              <td className="tabular text-right font-mono">{f(h.cv)}</td>
                              <td className="tabular text-right font-mono text-muted">{f(h.baseline)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table></div>
                  </CardBody>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
