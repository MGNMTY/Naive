# trends

- Entity type: trend. One folder per trend, named by its id, for example `instant-payments-adoption/`.

## Versions

- A trend is versioned and append-only, like a company. Each change is a new file: `instant-payments-adoption/v1.json`, `v2.json`, and so on.
- An existing version file is never edited or deleted.
- Each version stores `version` and `previous_sha256`, the sha256 of the previous version file. `../versions.lock.json` records, under `trends`, the latest version and its sha256.
- `template.ts` builds the scaffolding default of the trend record.

## What it holds

- The public facts of one trend: id, category, text, geography, true_on, sources.
- `category` is one of economic, political-regulatory, environmental, social-cultural, technology. These are the five old trend lists (PCF 10022, 10023, 10027, 10026, 10024).
- Written only by Naive's catalog writer, `naive.catalog-writer`.

## Venture side

- Whether a trend matters to a customer, and how, lives in that customer's venture tree, in `strategy/business-concept/trends/<trend>.json`. That record keeps a version number (pin), never a copy of catalog fields.

## Export

- A copy of catalog fields: paying users only.
