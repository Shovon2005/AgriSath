'use client';

import { useState } from 'react';
import { Container, EmptyState, PageHeader, SkeletonCard, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { MODULE_META, type ModuleKey } from '@/lib/experiments';
import { formatDate } from '@/lib/format';
import { AuditPanel } from './AuditPanel';
import { ModuleReport } from './ModuleReport';
import { XaiPanel } from './XaiPanel';

export function BenchmarksClient() {
  const exp = useAsync((s) => api.experiments(s), [], 'experiments');
  const audit = useAsync((s) => api.audit(s), [], 'audit');
  const [module, setModule] = useState<ModuleKey>('crop');
  const keys = Object.keys(MODULE_META) as ModuleKey[];
  const env = exp.data?.experiments.environment as { timestamp_utc?: string; libraries?: Record<string, string>; random_state?: number } | undefined;

  return (
    <Container size="xl" className="space-y-10 py-12">
      <PageHeader
        eyebrow="Evidence"
        title="Benchmarks, audit and explainability checks"
        description="Everything on this page is read from the artefacts written by `make experiments`. Nothing is hand-edited."
        actions={env?.timestamp_utc && <p className="font-mono text-xs text-muted">Generated {formatDate(env.timestamp_utc, true)} · seed {env.random_state}</p>}
      />

      {exp.loading && <SkeletonCard lines={6} />}
      {exp.error && <EmptyState title="No benchmark data" description={`${exp.error.message} Run "make experiments" to generate it.`} />}

      {exp.data && (
        <Tabs defaultValue="models">
          <TabsList label="Benchmark sections">
            <TabsTrigger value="models">Model benchmarks</TabsTrigger>
            <TabsTrigger value="audit">Dataset audit</TabsTrigger>
            <TabsTrigger value="xai">Explainability</TabsTrigger>
          </TabsList>
          <TabsContent value="models" className="space-y-8">
            <div role="tablist" aria-label="Module" className="inline-flex flex-wrap gap-1 rounded-control border border-line bg-card p-1">
              {keys.map((k) => (
                <button key={k} role="tab" aria-selected={module === k} onClick={() => setModule(k)} className={`rounded-[5px] px-3.5 py-1.5 text-sm font-medium ${module === k ? 'bg-leaf text-on-accent' : 'text-muted hover:text-ink'}`}>
                  {MODULE_META[k].title}
                </button>
              ))}
            </div>
            <ModuleReport module={module} exp={exp.data.experiments} />
          </TabsContent>
          <TabsContent value="audit">{audit.data ? <AuditPanel data={audit.data} /> : <SkeletonCard lines={5} />}</TabsContent>
          <TabsContent value="xai"><XaiPanel xai={exp.data.experiments.xai_evaluation} /></TabsContent>
        </Tabs>
      )}
    </Container>
  );
}
