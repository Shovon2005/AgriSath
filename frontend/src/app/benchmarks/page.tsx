import type { Metadata } from 'next';
import { BenchmarksClient } from '@/components/benchmarks/BenchmarksClient';

export const metadata: Metadata = { title: 'Benchmarks', description: 'Cross-validated model comparison, dataset audit and explanation-stability results.' };

export default function BenchmarksPage() {
  return <BenchmarksClient />;
}
