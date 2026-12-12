import { Container, SectionHeading } from '@/components/ui';

export function ExplainShowcase() {
  return (
    <section className="py-24">
      <Container size="xl" className="max-w-3xl space-y-6">
        <SectionHeading
          eyebrow="Explainability"
          title="Two explanations of every crop result"
          description="SHAP gives exact attributions for tree models. LIME fits a local surrogate and reports how faithful it is. Where they disagree, both are shown."
        />
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
          <li>A waterfall of how each input moved the prediction away from the base rate</li>
          <li>Local fidelity (R²) and perturbation stability for each explanation</li>
          <li>A what-if simulator: change an input and see how the ranking shifts</li>
        </ul>
      </Container>
    </section>
  );
}
