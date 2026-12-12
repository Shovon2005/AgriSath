import type { Metadata } from 'next';
import { ResultClient } from '@/components/result/ResultClient';

export const metadata: Metadata = { title: 'Assessment result' };

export default function ResultPage() {
  return <ResultClient />;
}
