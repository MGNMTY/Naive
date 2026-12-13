# industry-regulations

- Entity type: industry regulation, keyed by (industry, jurisdiction) (answer 4). One folder per pair, named `<industry>--<jurisdiction>`, for example `payments--US/`.

## What it holds

- `regulation`: none, light, licensed or heavy, each level described in `engine/scales.ts`.
- `industry` (a catalog industry id) and `jurisdiction` (an ISO 3166 code). The checker (C23) requires the folder id to be `<industry>--<jurisdiction>` and the industry to exist.
- Written only by naive.catalog-writer.
- A venture selects the records that apply through its industry pointer and its `jurisdictions.json`.

## Export

- A copy of catalog fields: paying users only.

## Versions

- Versioned and append-only like industries. `../versions.lock.json` section `industry-regulations`.
- Naive approves each version; a new version starts as draft.
