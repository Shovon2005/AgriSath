import React from 'react';
import Link from 'next/link';
import { Sprout } from 'lucide-react';

const FOOTER_LINKS = [
  { href: '/', label: 'Decision Studio' },
  { href: '/result', label: 'Advisory Dashboard' },
  { href: '/history', label: 'Assessment History' },
  { href: '/benchmarks', label: 'Model Benchmarks' },
  { href: '/crops', label: 'Crops Knowledge Base' },
  { href: '/methodology', label: 'Methodology & XAI' },
];

export function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-slate-400 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white font-extrabold text-lg">
              <div className="w-8 h-8 rounded-lg bg-agri-600 flex items-center justify-center text-white">
                <Sprout className="w-4 h-4" />
              </div>
              <span>AgriSathi</span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Explainable AI-Driven Intelligent Decision Support Framework for Integrated Soil
              Assessment, Smart Irrigation, and Crop-Fertilizer Recommendation.
            </p>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2.5 text-xs font-semibold" aria-label="Footer Navigation">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-300 hover:text-emerald-400 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-5 border-t border-slate-800/80 flex flex-wrap justify-between items-center gap-2 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} AgriSathi Decision Systems.</span>
          <span>6-Stage Framework &bull; SHAP + LIME Dual XAI &bull; Scikit-Learn + Flask + Next.js</span>
        </div>
      </div>
    </footer>
  );
}
