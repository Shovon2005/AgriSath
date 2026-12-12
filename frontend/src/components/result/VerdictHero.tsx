import { Badge, RadialGauge } from '@/components/ui';
import { toPercent } from '@/lib/format';
import { titleCase } from '@/lib/utils';
import type { PredictResponse } from '@/types/api';

export function VerdictHero({ data, location }: { data: PredictResponse; location?: string }) {
  const { prediction: p, advisory: a } = data;
  const conf = toPercent(p.confidence);
  const tone = conf >= 70 ? 'leaf' : conf >= 40 ? 'saffron' : 'clay';
  const runners = (p.top_three ?? p.probabilities.slice(0, 3)).slice(1);
  const profile = a.crop_profile as { display_name?: string; description?: string; yield_potential?: string; duration_days?: string } | undefined;

  return (
    <section aria-labelledby="verdict" className="relative overflow-hidden rounded-hero border border-line bg-card p-8 shadow-card sm:p-10">
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="leaf">Recommended crop</Badge>
            {location && <Badge>{location}</Badge>}
            {p.model_name && <Badge tone="sky">{p.model_name}</Badge>}
          </div>
          <h1 id="verdict" className="text-display-xl capitalize">
            {titleCase(p.recommended_crop)}
          </h1>
          {profile?.display_name && <p className="font-display text-lg italic text-muted">{profile.display_name}</p>}
          {profile?.description && <p className="prose-note">{profile.description}</p>}
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            {profile?.yield_potential && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">Yield potential</dt>
                <dd>{profile.yield_potential}</dd>
              </div>
            )}
            {profile?.duration_days && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">Duration</dt>
                <dd>{profile.duration_days}</dd>
              </div>
            )}
            {runners.length > 0 && (
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">Runners-up</dt>
                <dd className="capitalize">{runners.map((r) => `${r.crop} ${Math.round(toPercent(r.probability))}%`).join(' · ')}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="flex flex-col items-center gap-2">
          <RadialGauge value={conf} size={176} tone={tone} caption="model confidence" label="Model confidence" />
          <p className="max-w-[12rem] text-center text-xs text-muted">Probability assigned by the classifier — not a yield guarantee.</p>
        </div>
      </div>
      {p.caveat && <p className="mt-8 border-t border-line pt-4 text-xs text-muted">{p.caveat}</p>}
    </section>
  );
}
