import { Container, Reveal, SectionHeading } from '@/components/ui';
import { WORKFLOW_STAGES } from '@/lib/constants';

export function WorkflowSection() {
  return (
    <section className="py-24">
      <Container size="xl" className="space-y-14">
        <SectionHeading eyebrow="How it works" title="Six stages, each one inspectable" description="Every recommendation passes the same audited path — from raw readings to a caveated decision." />
        <ol className="grid gap-px overflow-hidden rounded-hero border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STAGES.map((s, i) => (
            <li key={s.n} className="bg-card">
              <Reveal delay={i * 60} className="h-full p-7">
                <span className="font-display text-5xl text-leaf/30">{String(s.n).padStart(2, '0')}</span>
                <h3 className="mt-3 text-xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
