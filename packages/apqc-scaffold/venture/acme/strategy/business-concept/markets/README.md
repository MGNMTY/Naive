# markets

- acme's market analysis, one file per catalog market: `<market>.json`, keyed by (tenant, marketId).
- Holds only what depends on acme: `segments[]` (catalog segment ids), `serviceable_market`, `obtainable_market`, and `market_version_at_entry`, the catalog market version it was made against.
- The total market size stays in the catalog market (`engine/catalog/markets/`).
- Written by 1.1.1.9 Analyze demographics. Owned by L2 1.1. Essential for the 1.1.1 baseline (answer 1).
- `us-online-payments.json` is example data. `template.ts` builds the scaffolding default.

## Export

- Tenant records: always exportable by acme.
