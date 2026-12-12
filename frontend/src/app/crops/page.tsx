import type { Metadata } from 'next';
import { CropsClient } from '@/components/crops/CropsClient';

export const metadata: Metadata = { title: 'Crop library', description: 'Browse the 22 crop profiles used by the AgriSathi advisory engine.' };

export default function CropsPage() {
  return <CropsClient />;
}
