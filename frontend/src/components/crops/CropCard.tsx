import Link from 'next/link';
import { Droplets, Snowflake, Thermometer } from 'lucide-react';
import { Badge, Card, CardBody, RangeBar, toneForLevel } from '@/components/ui';
import type { CropProfile } from '@/types/api';

export function CropCard({ id, crop }: { id: string; crop: CropProfile }) {
  return (
    <Link href={`/crops/${id}`} className="group block h-full rounded-card focus-visible:outline-none focus-visible:shadow-focus">
      <Card interactive className="h-full">
        <CardBody className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl capitalize group-hover:text-leaf">{id.replace(/([a-z])(\d)/g, '$1 $2')}</h2>
              <p className="text-xs italic text-muted">{crop.display_name.replace(/^[^(]*\(|\)$/g, '') || crop.display_name}</p>
            </div>
            <Badge>{crop.category}</Badge>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="saffron">{crop.season}</Badge>
            <Badge tone={toneForLevel(crop.water_demand === 'High' ? 'Low' : crop.water_demand === 'Low' ? 'High' : 'Medium')}>
              <Droplets size={11} /> {crop.water_demand} water
            </Badge>
            {crop.frost_sensitive && (
              <Badge tone="sky">
                <Snowflake size={11} /> Frost-tender
              </Badge>
            )}
          </div>
          <div className="mt-auto space-y-3">
            <RangeBar label="Soil pH" scaleMin={3.5} scaleMax={9.5} low={crop.min_ph} high={crop.max_ph} />
            <RangeBar label="Temperature" unit="°C" scaleMin={0} scaleMax={45} low={crop.min_temp} high={crop.max_temp} />
          </div>
          <p className="flex items-center gap-1.5 border-t border-line pt-3 font-mono text-[11px] text-muted">
            <Thermometer size={12} /> {crop.duration_days} · {crop.yield_potential}
          </p>
        </CardBody>
      </Card>
    </Link>
  );
}
