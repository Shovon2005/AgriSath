/** Decorative topographic contours — pure SVG, drawn on load. */
export function ContourField({ className }: { className?: string }) {
  const rings = Array.from({ length: 11 });
  return (
    <svg viewBox="0 0 600 520" fill="none" aria-hidden className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="fieldGlow" cx="62%" cy="45%" r="55%">
          <stop offset="0" stopColor="rgb(var(--saffron))" stopOpacity=".22" />
          <stop offset="1" stopColor="rgb(var(--saffron))" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="520" fill="url(#fieldGlow)" />
      {rings.map((_, i) => {
        const k = i + 1;
        const rx = 28 + k * 24;
        const ry = 18 + k * 17;
        return (
          <path
            key={i}
            pathLength={1}
            strokeDasharray={1}
            className="animate-draw stroke-leaf"
            strokeOpacity={0.12 + (11 - k) * 0.05}
            strokeWidth={1.2}
            style={{ animationDelay: `${i * 90}ms` }}
            d={`M ${360 - rx} ${250 + Math.sin(k) * 6}
                C ${360 - rx} ${250 - ry * 1.3}, ${360 + rx * 0.4} ${250 - ry * 1.15}, ${360 + rx} ${250 - ry * 0.1}
                S ${360 + rx * 0.6} ${250 + ry * 1.2}, ${360 - rx * 0.2} ${250 + ry}
                S ${360 - rx} ${250 + ry * 0.6}, ${360 - rx} ${250 + Math.sin(k) * 6}Z`}
          />
        );
      })}
      <circle cx="372" cy="246" r="5" className="fill-saffron" />
      <circle cx="372" cy="246" r="14" className="stroke-saffron" strokeOpacity=".4" />
    </svg>
  );
}
