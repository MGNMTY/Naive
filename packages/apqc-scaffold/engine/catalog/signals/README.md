# signals

- Entity type: signals about one company, keyed by the company.

## What it holds

- Funding rounds, funding, launches, prices, hiring, first seen, last seen, and a forecast of a raise.
- Rounds, launches, first seen and last seen are the landscape facts (moved here from the old landscape record). The landscape itself is not stored: it is a view derived over the companies a customer tracks.
- Written only by Naive's catalog writer, `naive.catalog-writer` (since Dec 12, 2026).

## Versions

- Signals are versioned and append-only, like companies: `stripe/v1.json`, `stripe/v2.json`, and so on.
- An existing version file is never edited or deleted.
- Each version stores `version` and `previous_sha256`. `../versions.lock.json` records, under `signals`, the latest version and its sha256.
- A baseline pins the signals version it includes.
- `template.ts` builds the scaffolding default.

## Export

- A copy of catalog fields: paying users only.
