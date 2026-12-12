import { CtaBand } from '@/components/landing/CtaBand';
import { EvidenceSnapshot } from '@/components/landing/EvidenceSnapshot';
import { ExplainShowcase } from '@/components/landing/ExplainShowcase';
import { LandingHero } from '@/components/landing/LandingHero';
import { LimitationsStrip } from '@/components/landing/LimitationsStrip';
import { ModulesSection } from '@/components/landing/ModulesSection';
import { ScenariosSection } from '@/components/landing/ScenariosSection';
import { StatStrip } from '@/components/landing/StatStrip';
import { WorkflowSection } from '@/components/landing/WorkflowSection';

export default function HomePage() {
  return (
    <>
      <LandingHero />
      <StatStrip />
      <WorkflowSection />
      <ModulesSection />
      <ExplainShowcase />
      <ScenariosSection />
      <EvidenceSnapshot />
      <LimitationsStrip />
      <CtaBand />
    </>
  );
}
