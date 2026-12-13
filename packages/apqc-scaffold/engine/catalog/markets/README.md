# markets

- Entity type: market. One folder per market, for example `us-online-payments/`.

## What it holds

- `definition`: what is bought, by whom, where.
- `total_market_size`: amount, currency, year, sources (answer 10).
- Written only by naive.catalog-writer.
- A venture's market analysis (`markets/<market>.json` in its business-concept folder) pins one version and holds only the serviceable and obtainable market and its segments.

## Export

- A copy of catalog fields: paying users only.

## Versions

- Versioned and append-only like companies. `../versions.lock.json` section `markets`.
- Naive approves each version; a new version starts as draft.
