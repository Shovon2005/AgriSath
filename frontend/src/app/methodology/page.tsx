import type { Metadata } from 'next';
import { ArchitectureDiagram } from '@/components/methodology/ArchitectureDiagram';
import { Formulations } from '@/components/methodology/Formulations';
import { LimitationsList } from '@/components/methodology/LimitationsList';
import { Reproduce } from '@/components/methodology/Reproduce';
import { Container, PageHeader, SectionHeading } from '@/components/ui';

export const metadata: Metadata = { title: 'Methodology', description: 'Architecture, formulations, limitations and reproduction steps for AgriSathi.' };

export default function MethodologyPage() {
  return (
    <Container size="lg" className="space-y-20 py-12">
      <PageHeader eyebrow="Method" title="How AgriSathi reaches a recommendation" description="A modular pipeline with typed contracts between stages, leakage-free evaluation, and two independent explainers." />
      <section aria-labelledby="arch" className="space-y-8">
        <SectionHeading as="h2" eyebrow="Architecture" title={<span id="arch">Six stages</span>} />
        <div className="overflow-x-auto rounded-hero border border-line bg-card p-6"><div className="min-w-[640px]"><ArchitectureDiagram /></div></div>
      </section>
      <section aria-labelledby="math" className="space-y-8">
        <SectionHeading eyebrow="Formulations" title={<span id="math">The arithmetic behind the advice</span>} />
        <Formulations />
      </section>
      <section id="limitations" aria-labelledby="lim" className="scroll-mt-24 space-y-8">
        <SectionHeading eyebrow="Limitations" title={<span id="lim">What this system does not do</span>} description="Stated plainly, because an explainable system that hides its weaknesses is not explainable." />
        <LimitationsList />
      </section>
      <section aria-labelledby="repro" className="space-y-8">
        <SectionHeading eyebrow="Reproducibility" title={<span id="repro">Run it yourself</span>} />
        <Reproduce />
      </section>
    </Container>
  );
}
