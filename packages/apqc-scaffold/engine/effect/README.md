# engine/effect

The Effect side of the venture conventions (design doc section 20). The reserved code files of a venture import from here as `@naive/engine/effect/*`.

| File | What it holds |
|---|---|
| conventions.ts | The type each reserved file satisfies (NaiveConfig, Report, Template, Route, ...), plus the declaration shape of process inputs (`defineInputs`). |
| services.ts | The services: RecordStore, Vault, Proxy and RecordReader. Also the errors StoreError, VaultError and ProxyRejected. |
| proxy.ts | The record-store Layer every write goes through (gate 2). |
| writers.ts | One writer service per L2, so a process can only ask for its own L2's writer (gate 1). |
| schema.ts | Effect Schemas derived from the stored record schemas. |
| adapters.ts | Bring-your-own Layers: fileStore, memoryStore, envVault (Config.Redacted) and memoryVault. |
| run.ts | `runProcess`: one span per run, error boundaries, failure records, and refusal span events. |
| render.ts | `renderReport`: report.ts with its layouts. Sealed snapshots go to public/; drafts render on demand, with loading.ts. |
| inputs.ts | Start inputs (the StartInputs Layer, NotReady), the seal gate (SealRefused), and the input declarations by process. |
| refusal.ts | The Refusal Schema, the table of every refusal (REFUSALS) and the trace helpers. No gate fails silently. |

Proofs: `node tools/prove_runtime.ts` runs everything in this folder. `tools/compile_gate.ts` proves gate 1 with tsc.
