import type { MetadataRoute } from 'next';

const ROUTES = ['', '/studio', '/crops', '/benchmarks', '/methodology', '/history', '/report-card'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return ROUTES.map((path) => ({ url: `${base}${path}`, changeFrequency: 'weekly', priority: path === '' ? 1 : 0.7 }));
}
