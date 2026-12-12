'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge, Card, CardBody, Container, EmptyState, Reveal, SectionHeading, SkeletonCard } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';

export function ScenariosSection() {
  const { data, loading, error } = useAsync((s) => api.scenarios(s), [], 'scenarios');
  const list = Object.values(data ?? {}).slice(0, 6);

  return (
    <section className="border-y border-line bg-sunken/40 py-24">
      <Container size="xl" className="space-y-12">
        <SectionHeading eyebrow="Start from a real farm" title="Pick a scenario, then change anything" description="Each preset loads a full set of 22 inputs into the Studio. Nothing is submitted until you press run." />
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}
        {error && <EmptyState title="Scenarios unavailable" description="Start the backend to load the preset farms." />}
        {list.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s, i) => (
              <Reveal key={s.key} delay={i * 50}>
                <Link href={`/studio?scenario=${encodeURIComponent(s.key)}`} className="group block h-full rounded-card focus-visible:outline-none focus-visible:shadow-focus">
                  <Card interactive className="h-full">
                    <CardBody className="flex h-full flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <Badge tone="leaf">{s.category}</Badge>
                        <ArrowUpRight size={18} className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-leaf" />
                      </div>
                      <h3 className="text-xl">{s.title}</h3>
                      <p className="text-sm text-muted">{s.description}</p>
                    </CardBody>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
