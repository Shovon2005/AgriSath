import React from 'react';
import Link from 'next/link';

const FOOTER_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/workbench', label: 'Workbench' },
  { href: '/result', label: 'Advisory' },
  { href: '/history', label: 'History' },
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/crops', label: 'Crops' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/report-card', label: 'Report Card' },
];

export function Footer() {
  return (
    <footer className="w-full bg-white border-t border-neutral-200 mt-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-500">
        <div>
          <span className="font-semibold text-neutral-800">AgriSathi</span> &mdash; Agronomic
          Decision Support System &copy; {new Date().getFullYear()}
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-1.5 font-medium" aria-label="Footer Navigation">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-neutral-600 hover:text-agri-700 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
