'use client';

import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Button, Container, EmptyState, SkeletonCard, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { store } from '@/lib/storage';
import type { PredictResponse } from '@/types/api';
import type { FarmInputs } from '@/types/schemas';
import { ActionBar } from './ActionBar';
import { ConflictFlags } from './ConflictFlags';
import { CropsTab } from './CropsTab';
import { ExplainTab } from './ExplainTab';
import { FertilizerTab } from './FertilizerTab';
import { IrrigationTab } from './IrrigationTab';
import { Limitations } from './Limitations';
import { OverviewTab } from './OverviewTab';
import { RisksTab } from './RisksTab';
import { SoilTab } from './SoilTab';
import { VerdictHero } from './VerdictHero';
import { WhatIfTab } from './WhatIfTab';
import { WorkflowTimeline } from './WorkflowTimeline';

export function ResultClient() {
  const [state, setState] = useState<{ response: PredictResponse | null; inputs: Partial<FarmInputs> } | undefined>();
  const [tab, setTab] = useState('overview');

  useEffect(() => setState(store.loadResult()), []);

  if (!state) {
    return (
      <Container className="py-12">
        <SkeletonCard lines={4} />
      </Container>
    );
  }
  if (!state.response) {
    return (
      <Container className="py-20">
        <EmptyState icon={<ClipboardList size={22} />} title="No assessment to show yet" description="Run an assessment in the Studio, or open a past one from History." action={<><Button href="/studio">Open the Studio</Button><Button href="/history" variant="secondary">Browse history</Button></>} />
      </Container>
    );
  }

  const { response: data, inputs } = state;
  const { prediction, advisory } = data;

  return (
    <Container size="xl" className="space-y-8 py-10">
      <VerdictHero data={data} location={inputs.location} />
      <ActionBar data={data} inputs={inputs} />
      <ConflictFlags flags={advisory.conflict_flags} />

      <Tabs value={tab} onValueChange={setTab} defaultValue="overview">
        <TabsList label="Assessment sections" className="no-print">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="crops">Crops</TabsTrigger>
          <TabsTrigger value="soil">Soil</TabsTrigger>
          <TabsTrigger value="irrigation">Irrigation</TabsTrigger>
          <TabsTrigger value="fertilizer">Fertilizer</TabsTrigger>
          <TabsTrigger value="risks" count={advisory.risks.risk_matrix.length}>Hazards</TabsTrigger>
          <TabsTrigger value="explain">Why this crop</TabsTrigger>
          <TabsTrigger value="whatif">What-if</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><OverviewTab advisory={advisory} onJump={setTab} /></TabsContent>
        <TabsContent value="crops"><CropsTab comparison={advisory.crop_comparison} /></TabsContent>
        <TabsContent value="soil"><SoilTab soil={advisory.soil} /></TabsContent>
        <TabsContent value="irrigation"><IrrigationTab irrigation={advisory.irrigation} /></TabsContent>
        <TabsContent value="fertilizer"><FertilizerTab fertilizer={advisory.fertilizer} /></TabsContent>
        <TabsContent value="risks"><RisksTab risks={advisory.risks} /></TabsContent>
        <TabsContent value="explain"><ExplainTab prediction={prediction} /></TabsContent>
        <TabsContent value="whatif"><WhatIfTab baseline={inputs} /></TabsContent>
      </Tabs>

      <Limitations items={advisory.limitations} />
      <WorkflowTimeline stages={advisory.workflow_stages} />
    </Container>
  );
}
