# REST API (`/api/v1`)

All responses are JSON unless noted. Errors use one envelope:

```json
{ "status": "error", "error": "Validation Error", "message": "…", "details": { "N": "…" }, "request_id": "a1b2c3d4e5f6" }
```

Send `X-Request-ID` to propagate your own correlation id; it is echoed back.

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Liveness and model-loaded flag (503 when degraded) |
| GET | `/meta` | Version, module list, crop/feature counts, endpoint index |
| POST | `/predict` | Full pipeline: crop ranking, soil, irrigation, fertilizer, hazards, SHAP + LIME; stores history |
| POST | `/what-if` | `{baseline, adjustments}` → simulated crop and probability shifts |
| POST | `/report` | Farm inputs → advisory PDF (`application/pdf`) |
| GET | `/weather?location=` or `?lat=&lon=` | Live Open-Meteo conditions; `503` when the service or location cannot be resolved |
| GET | `/crops`, `/crops/<name>` | Agronomic profiles |
| GET/POST/DELETE | `/scenarios`, `/scenarios/<key>` | User-saved farm scenarios (empty until created) |
| GET | `/history?crop=&limit=` | Recent assessments |
| GET | `/history/stats` | Aggregates: totals, averages, top crops, breakdowns |
| GET/DELETE | `/history/<id>` | One record |
| DELETE | `/history` | Clear all |
| GET | `/experiments`, `/experiments/audit` | Benchmark summary; dataset audit and preprocessing report |
| GET | `/college-report-card`, `/college-report-card/snapshot` | Report-card PDF and live metrics |
| GET/POST | `/rules`, `/rules/reload` | Editable agronomic rule data |

## Example
```bash
curl -s -X POST http://127.0.0.1:5001/api/v1/predict \
  -H 'Content-Type: application/json' \
  -d '{"N":90,"P":42,"K":43,"temperature":24,"humidity":82,"ph":6.5,"rainfall":202,"soil_type":"Clay"}' | jq '.prediction.recommended_crop'
```

## CORS
Allowed origins come from `CORS_ORIGINS` (default `http://localhost:3000,http://127.0.0.1:3000`).
