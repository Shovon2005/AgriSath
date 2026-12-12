import { ArrowRight, FlaskConical } from 'lucide-react';
import { Button, Container, Eyebrow } from '@/components/ui';
import { ContourField } from './ContourField';

export function LandingHero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <ContourField className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[62%] md:block" />
      <Container size="xl" className="relative grid gap-10 py-20 sm:py-28 lg:py-32">
        <div className="max-w-3xl space-y-8">
          <Eyebrow>Explainable decision support</Eyebrow>
          <h1 className="text-display-xl animate-rise">
            Crop, irrigation and fertilizer advice, with the reasoning shown.
          </h1>
          <p className="prose-note animate-rise text-lg [animation-delay:80ms]">
            Enter soil chemistry and local climate once. AgriSathi ranks crops, plans irrigation and fertilizer, flags where its modules disagree, and shows which inputs drove each result.
          </p>
          <div className="flex animate-rise flex-wrap gap-3 [animation-delay:160ms]">
            <Button href="/studio" size="lg" trailingIcon={<ArrowRight size={18} />}>
              Run an assessment
            </Button>
            <Button href="/benchmarks" size="lg" variant="secondary" leadingIcon={<FlaskConical size={17} />}>
              See the benchmarks
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
