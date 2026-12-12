/** Six-stage pipeline as an accessible SVG. */
const STAGES = [
  { t: 'Collect', s: 'NPK · pH · EC · weather' },
  { t: 'Audit', s: 'schema · duplicates · outliers' },
  { t: 'Soil', s: 'fertility class' },
  { t: 'Advise', s: 'crop · water · fertilizer' },
  { t: 'Explain', s: 'SHAP + LIME' },
  { t: 'Decide', s: 'conflicts · caveats · PDF' },
];

export function ArchitectureDiagram() {
  return (
    <figure>
      <svg viewBox="0 0 960 250" role="img" aria-labelledby="arch-t arch-d" className="w-full">
        <title id="arch-t">AgriSathi six-stage architecture</title>
        <desc id="arch-d">Data collection flows through audit, soil assessment, parallel crop, irrigation and fertilizer advisors, explainability, and integrated decision support.</desc>
        <path d="M70 90 H890" className="stroke-line" strokeWidth="2" strokeDasharray="4 6" />
        {STAGES.map((s, i) => {
          const x = 20 + i * 156;
          return (
            <g key={s.t}>
              <rect x={x} y={50} width={130} height={80} rx={12} className="fill-card stroke-line" />
              <circle cx={x + 24} cy={50} r={14} className="fill-leaf" />
              <text x={x + 24} y={55} textAnchor="middle" className="fill-[rgb(var(--on-accent))] font-mono text-[13px]">{i + 1}</text>
              <text x={x + 65} y={92} textAnchor="middle" className="fill-ink font-display text-[19px]">{s.t}</text>
              <text x={x + 65} y={113} textAnchor="middle" className="fill-muted text-[10.5px]">{s.s}</text>
            </g>
          );
        })}
        <g className="fill-none stroke-leaf" strokeWidth="1.5">
          <path d="M486 130 V170 M486 170 H250 M486 170 H722 M250 170 V190 M486 170 V190 M722 170 V190" />
        </g>
        {['Crop · 7-model CV', 'Irrigation · rules + ML', 'Fertilizer · deficits + ML'].map((t, i) => (
          <g key={t}>
            <rect x={[170, 406, 642][i]} y={190} width={160} height={36} rx={8} className="fill-leaf-soft stroke-leaf/40" />
            <text x={[250, 486, 722][i]} y={213} textAnchor="middle" className="fill-ink text-[12px]">{t}</text>
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">Stage 4 fans out into crop, irrigation and fertilizer advisors that run on the same inputs.</figcaption>
    </figure>
  );
}
