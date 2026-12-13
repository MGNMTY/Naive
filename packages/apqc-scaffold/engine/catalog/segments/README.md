# segments

- Entity type: demographic segment. One folder per segment, named by its id, for example `us-adults-25-34/`.

## Versions

- A segment is versioned and append-only, like a company. Each change is a new file: `us-adults-25-34/v1.json`, `v2.json`, and so on.
- An existing version file is never edited or deleted.
- Each version stores `version` and `previous_sha256`. `../versions.lock.json` records, under `segments`, the latest version and its sha256.
- `template.ts` builds the scaffolding default of the segment record.

## What it holds

- The public dataset facts of one segment: id, count, query, dataset_id, source, date.
- Written only by Naive's catalog writer, `naive.catalog-writer`.

## Venture side

- Which segments a customer targets, derived from its ICP, lives in that customer's venture tree, in `strategy/business-concept/segments/<segment>.json`. That record keeps a version number (pin), never a copy of catalog fields.

## Export

- A copy of catalog fields: paying users only.
