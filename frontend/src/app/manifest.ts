import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AgriSathi',
    short_name: 'AgriSathi',
    description: 'Explainable decision support for soil, crop, water and fertilizer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4EFE4',
    theme_color: '#2E6B3B',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
