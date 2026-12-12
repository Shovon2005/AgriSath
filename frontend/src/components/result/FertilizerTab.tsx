import { Badge, Callout, Card, CardBody, CardHeader, CardTitle, DataTable, type Column } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import type { FertilizerResult } from '@/types/api';

interface Row {
  product: string;
  nutrient: string;
  perHa: number;
  total: number;
  bags: number;
}

export function FertilizerTab({ fertilizer: f }: { fertilizer: FertilizerResult }) {
  const c = f.commercial_fertilizers;
  const t = f.total_farm_requirements;
  const rows: Row[] = [
    { product: 'Urea', nutrient: 'N · 46%', perHa: c.urea_kg_ha, total: t?.urea_kg ?? 0, bags: t?.urea_bags_50kg ?? 0 },
    { product: 'DAP', nutrient: 'N+P · 18-46-0', perHa: c.dap_kg_ha, total: t?.dap_kg ?? 0, bags: t?.dap_bags_50kg ?? 0 },
    ...(c.ssp_kg_ha !== undefined ? [{ product: 'SSP', nutrient: 'P · 16%', perHa: c.ssp_kg_ha, total: t?.ssp_kg ?? 0, bags: t?.ssp_bags_50kg ?? 0 }] : []),
    { product: 'MOP', nutrient: 'K · 60%', perHa: c.mop_kg_ha, total: t?.mop_kg ?? 0, bags: t?.mop_bags_50kg ?? 0 },
  ];
  const columns: Column<Row>[] = [
    { key: 'product', header: 'Product', render: (r) => <span className="font-medium">{r.product}</span> },
    { key: 'nutrient', header: 'Supplies', hideOnMobile: true, render: (r) => <span className="font-mono text-xs text-muted">{r.nutrient}</span> },
    { key: 'perHa', header: 'kg / ha', align: 'right', sortValue: (r) => r.perHa, render: (r) => formatNumber(r.perHa, 1) },
    { key: 'total', header: `Whole farm (${formatNumber(f.farm_area_ha, 2)} ha)`, align: 'right', sortValue: (r) => r.total, render: (r) => `${formatNumber(r.total, 1)} kg` },
    { key: 'bags', header: '50 kg bags', align: 'right', render: (r) => formatNumber(r.bags, 1) },
  ];
  const nutrients = (['N', 'P', 'K'] as const).map((k) => ({
    k,
    have: f.soil_npk?.[k] ?? 0,
    want: f.target_npk?.[k] ?? 0,
    deficit: f.deficits[k],
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {nutrients.map((n) => (
          <Card key={n.k}>
            <CardBody className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl">{n.k}</span>
                <Badge tone={n.deficit > 0 ? 'clay' : 'leaf'}>{n.deficit > 0 ? `short ${formatNumber(n.deficit, 0)}` : 'sufficient'}</Badge>
              </div>
              <p className="font-mono text-xs text-muted">
                soil {formatNumber(n.have, 0)} → target {formatNumber(n.want, 0)} mg/kg
              </p>
              <div className="relative h-2 rounded-full bg-sunken">
                <span className="absolute inset-y-0 left-0 rounded-full bg-leaf" style={{ width: `${Math.min(100, n.want ? (n.have / n.want) * 100 : 100)}%` }} />
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <DataTable caption="Commercial fertilizer requirement" columns={columns} rows={rows} rowKey={(r) => r.product} />

      <div className="grid gap-6 lg:grid-cols-2">
        {f.application_schedule && f.application_schedule.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Application schedule</CardTitle>
            </CardHeader>
            <CardBody>
              <ol className="space-y-3 text-sm">
                {f.application_schedule.map((s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf-soft font-mono text-xs text-leaf-deep">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        )}
        {f.organic_alternatives && (
          <Card>
            <CardHeader>
              <CardTitle>Organic alternatives</CardTitle>
            </CardHeader>
            <CardBody className="space-y-2 text-sm">
              <p>• Farmyard manure: <strong>{formatNumber(f.organic_alternatives.compost_fym_tonnes, 1)} t</strong></p>
              <p>• Vermicompost: <strong>{formatNumber(f.organic_alternatives.vermicompost_tonnes, 1)} t</strong></p>
              <p>• Neem cake: <strong>{formatNumber(f.organic_alternatives.neem_cake_kg, 0)} kg</strong></p>
              <p className="text-muted">{f.organic_alternatives.biofertilizer}</p>
              <p className="text-muted">{f.organic_alternatives.soil_conditioning}</p>
            </CardBody>
          </Card>
        )}
      </div>

      {f.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardBody>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {f.recommendations.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
      {f.ml_prediction?.available && (
        <Callout kind="caveat" title="About the dosage model">
          The ML regressor ({f.ml_prediction.model_name}) estimates a typical usage of {formatNumber(f.ml_prediction.predicted_usage, 0)} dataset units ({f.ml_prediction.intensity_category} intensity). It explains almost none of the variance (R² ≈ 0) so the doses above come from nutrient-deficit arithmetic. {f.caveat}
        </Callout>
      )}
    </div>
  );
}
