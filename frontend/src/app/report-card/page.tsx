import type { Metadata } from 'next';
import { ReportCardClient } from '@/components/report-card/ReportCardClient';

export const metadata: Metadata = { title: 'Report card', description: 'Printable project verification report generated from live repository metrics.' };

export default function ReportCardPage() {
  return <ReportCardClient />;
}
