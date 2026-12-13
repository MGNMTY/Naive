# industries

- Entity type: industry, keyed by industry only (answer 4). One folder per industry, for example `payments/`.

## What it holds

- The industry anatomy cells: rivalry, supplier power, threat of substitutes, buyer power, capital intensity, time to revenue (days), clockspeed, threat of entrants, cost of error.
- Each cell uses one adopted scale with a one-line description per level: `engine/scales.ts` (answer 5).
- cost_of_error is failure severity: reversible, costly, harmful, safety-critical (IEC 61508, FDA device risk classes; answer 3).
- Regulation is not here: it depends on the jurisdiction, so it lives in `../industry-regulations/`.
- Written only by naive.catalog-writer (answer 11). A venture holds only a pinned pointer: the `industry` part of its venture.json at the venture root.
- `payments/v1.json` is example data. `template.ts` builds the scaffolding default.

## Export

- A copy of catalog fields: paying users only.

## Versions

- Versioned and append-only, so a baseline can pin an exact version: `payments/v1.json`, `payments/v2.json`, and so on.
- Each version stores `version` and `previous_sha256`. `../versions.lock.json` records, under `industries`, the latest version and its sha256.
- Naive approves each version (review part naive.catalog-writer, approved by naive). A new version starts as draft (answer 6).
