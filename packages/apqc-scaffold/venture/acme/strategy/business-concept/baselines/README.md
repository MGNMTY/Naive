# baselines

- Baseline pin manifests, owned by L2 1.1 and scoped per process: `<process>-v<N>.json`, for example `1.1.1-v1.json`. Each states `"kind": "baseline"` and `"process": "1.1.1"`.
- A baseline records the exact catalog version of every catalog record it includes: ids and version numbers only, never catalog fields.
- `state` is draft or sealed. A sealed baseline is immutable; its sha256 is kept in `../sealed.lock.json` under the key `1.1.1-v1`, one lock for the whole L2 folder.
- The standard report of the baseline renders from these pins.
- `template.ts` builds the scaffolding default.

## Export

- Always exportable by acme.
