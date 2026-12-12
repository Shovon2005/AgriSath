import { ArrowRight } from 'lucide-react';
import { Button, Container } from '@/components/ui';

export function CtaBand() {
  return (
    <section className="py-24">
      <Container size="lg">
        <div className="rounded-hero bg-leaf px-8 py-14 text-center text-on-accent sm:px-16">
          <h2 className="text-display-md !text-on-accent">Bring a soil test. Leave with a plan you can defend.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-85">Takes about two minutes. Your inputs stay on your machine and in the local history database.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Button href="/studio" variant="secondary" size="lg" trailingIcon={<ArrowRight size={18} />}>
              Open the Studio
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
