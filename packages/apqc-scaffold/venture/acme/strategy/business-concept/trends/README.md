# trends

- Owner: L2 1.1. This folder is a collection of the record kind "trend relationship"; its name and place are acme's choice.

## What it holds

- One file per trend acme considers relevant, named by the trend's catalog id, for example `instant-payments-adoption.json`.
- Each file holds `trendId`, which points to that trend in the catalog kept by Naive, and acme's relationship to it:
  - `relevance`: why the trend is relevant to acme, or the geography that makes it relevant;
  - `impact`: acme's judgment of the trend's impact on acme;
  - `sources[]`: acme's sources for its judgment;
  - `trend_version_at_entry`: the catalog trend version that was current when the relationship was created.
- The pin is only a version number. No catalog fields are copied into this folder.
- A trend acme does not consider relevant has no file.
- Written by the activity that wrote that trend's category before: economic 1.1.1.4, political and regulatory 1.1.1.5, environmental 1.1.1.6, social and cultural 1.1.1.7, technology 1.1.1.8. The category is read from the pinned catalog trend version.
- `template.ts` builds the scaffolding default: every key and property is unwritten. `instant-payments-adoption.json` is example data.

## Export

- Always exportable by acme. Catalog fields of the trend are exportable by paying users only.
