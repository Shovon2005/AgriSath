import type { Metadata } from 'next';
import { CropDetailClient } from '@/components/crops/CropDetailClient';

export async function generateMetadata({ params }: { params: { name: string } }): Promise<Metadata> {
  return { title: params.name.charAt(0).toUpperCase() + params.name.slice(1) };
}

export default function CropDetailPage({ params }: { params: { name: string } }) {
  return <CropDetailClient name={decodeURIComponent(params.name)} />;
}
