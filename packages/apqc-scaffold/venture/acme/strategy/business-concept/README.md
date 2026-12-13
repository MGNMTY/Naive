# business-concept

- PCF id: 1.1
- PCF name: Define the business concept and long-term vision

## What it holds

- Every record whose kind is owned by L2 1.1, and the code that reports on them. The folder is what makes acme's records "owned by 1.1".
- Each record file states its own kind (`"kind": "company-relationship"`). The checker finds it anywhere below this folder.
- Folders below this one are acme's choice. This example has no L3 folder (no `external-environment/`): its collections sit directly here.

| What | Where in this example | Kind |
|---|---|---|
| Companies acme tracks, and acme's relationship to each | `companies/<company>.json` | company-relationship |
| Trends and acme's relationship to them | `trends/<trend>.json` | trend-relationship |
| Targeted segments | `segments/<segment>.json` | segment-relationship |
| Market analysis, one file per catalog market | `markets/<market>.json` | market-analysis |
| Comparison dimensions (venture-wide) | `comparison-dimensions.json` | comparison-dimensions |
| Jurisdictions acme operates in (venture-wide; 1.1.1 only reads it) | `jurisdictions.json` | jurisdictions |
| Baselines of 1.1.1 | `baselines/1.1.1-v1.json` | baseline |
| Sealed baseline hashes | `sealed.lock.json` | reserved name, this folder's root |
| Failures of 1.1 processes (written only by the error boundary) | `failures.json` | failures |
| Private notes (never read by Naive) | `_drafts/` | none |

Reserved code files in this folder:

| File | What it does |
|---|---|
| `layout.ts` | The 1.1 frame inside the root frame, for every report below this folder. |
| `error.ts` | Handles the typed failures of 1.1 processes. It retries a store or vault outage on a Schedule, and stops on a refused write, an invalid record or a missing start input. |
| `route.ts` | Serves this folder's records read-only. It never serves a sensitive value. |
| `companies/report.ts`, `companies/loading.ts` | The competitor landscape report, and its pending state: what is done, what is missing, which inputs it waits on. |
| `<collection>/template.ts` | Builds a new empty record of the collection's kind. |

- The venture profile (name, legal entity, industry pointer) is not here: it is owned by the venture and sits at the venture root, `venture.json`.
- Each collection's `template.ts` builds the empty record of its kind, with every part unwritten. It replaces the old `_empty.json` files.
- A rendered report is not saved here. Its sealed snapshot goes to `public/strategy/business-concept/companies/`.
- There is no landscape file: the landscape is a view the report skill derives over the companies acme tracks.

## Export

- Records and reports: always exportable by acme.
- A copy of catalog fields: paying users only.
