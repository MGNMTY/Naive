# companies

- Owner: L2 1.1. This folder is a collection of the record kind "company relationship"; its name and place are acme's choice.

## What it holds

- One file per company, named by the company's catalog id, for example `stripe.json`.
- Each file holds `companyId`, which points to that company in the catalog kept by Naive, and `relationships[]`.
- `relationships[]` has one entry per acme product, keyed by (product, company). Each entry says:
  - `against`: which acme product the relationship is about;
  - `role`: competitor or substitute. "Competitor" and "substitute" are roles, not kinds of company;
  - acme's view: status, dropped_reason, claims, target customers, price position;
  - `company_version_at_entry`: the catalog company version that was current when the entry was created.
  - `anticipated_moves[]`: anticipated moves, meaning the company's expected next strategic moves, and how it is likely to respond to this acme product (from Porter's four-corners competitor analysis). Each item pins `judged_against_company_version`. Written by 1.1.1.2 Analyze and evaluate competition.
- Each claim carries `judged_against_company_version`: the catalog company version the claim was judged against.
- These pins are only version numbers. No catalog fields are copied into this folder.
- A company acme does not track has no entry.
- The same company can be a competitor for one acme product and a substitute for another.
- Written by 1.1.1.1 Identify competitors (competitor-role entries) and 1.1.1.3 Identify potential product or service alternatives (substitute-role entries).
- `template.ts` builds the scaffolding default: every key is unwritten and `relationships` is empty. `stripe.json` is example data.

## Export

- Always exportable by acme. Catalog fields of the company are exportable by paying users only.
