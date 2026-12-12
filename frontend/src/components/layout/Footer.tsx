import Link from 'next/link';
import { NAV_ITEMS, SECONDARY_NAV, SITE } from '@/lib/constants';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="no-print mt-24 border-t border-line bg-sunken/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm text-muted">{SITE.tagline}.</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted">
            AgriSathi is a research prototype. Recommendations are decision support, not a substitute for a local agronomist or a laboratory soil test.
          </p>
        </div>
        <nav aria-label="Product" className="space-y-3 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Product</p>
          <ul className="space-y-2">
            {NAV_ITEMS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-leaf hover:underline">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Project" className="space-y-3 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Project</p>
          <ul className="space-y-2">
            {SECONDARY_NAV.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-leaf hover:underline">
                  {i.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/methodology#limitations" className="hover:text-leaf hover:underline">
                Limitations
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line py-4 text-center font-mono text-[11px] text-muted">
        © {new Date().getFullYear()} AgriSathi · Final-year project · Built with Flask, scikit-learn, SHAP, LIME and Next.js
      </div>
    </footer>
  );
}
