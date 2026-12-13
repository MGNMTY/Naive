# segments

- Owner: L2 1.1. This folder is a collection of the record kind "targeted segment relationship"; its name and place are acme's choice.

## What it holds

- One file per demographic segment acme targets, named by the segment's catalog id, for example `us-adults-25-34.json`.
- Each file holds `segmentId`, which points to that segment in the catalog kept by Naive, and acme's targeted-segment relationship, derived from its ICP:
  - `icp`: the ICP the targeting follows;
  - `why_targeted`: why acme targets the segment;
  - `segment_version_at_entry`: the catalog segment version that was current when the relationship was created.
- The pin is only a version number. No catalog fields are copied into this folder.
- Written by 1.1.1.9 Analyze demographics.
- `template.ts` builds the scaffolding default: every key and property is unwritten. `us-adults-25-34.json` is example data.

## Export

- Always exportable by acme. Catalog fields of the segment are exportable by paying users only.
