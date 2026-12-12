# companies

- Entity type: company. One folder per real-world company, named by its id, for example `stripe/`.

## Versions

- A company is versioned and append-only. Each change is a new file: `stripe/v1.json`, `stripe/v2.json`, and so on.
- An existing version file is never edited or deleted.
- Each version stores `version` and `previous_sha256`, the sha256 of the previous version file. `../versions.lock.json` records the latest version and its sha256.
- `template.ts` builds the scaffolding default of the company record.

## What it holds

- Public, sourced facts about a company: id, name, domain, products, positioning, go-to-market, target customer, key people, sources, last checked.
- The former `next_move` is no longer here: as `anticipated_moves[]` it is a judgment about each customer, so it lives in the customer's company relationship.
- Written only by Naive's catalog writer, `naive.catalog-writer`. The customer's 1.1.1 activities only read the catalog.

## Roles

- "Competitor" and "substitute" are roles in a customer's relationship to a company, not kinds of company. So there is one entry per company here, with no kind or role.
- Each customer's roles live in its own venture tree, in `strategy/business-concept/companies/<company>.json`. The customer's record keeps only version numbers (pins), never a copy of catalog fields.

## Export

- A copy of catalog fields: paying users only.
