# Master design, section 13: derive instead of read, and record types as modules

> MOVED 2026-12-15: this section's pieces now live in [B4](views/B4-output-types-and-derivation.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [assessments](outside-the-design/assessments.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Base: naive main c45ceaf, effect 4.2.1. Design only; nothing here is built.

## 1. Decided

| When (UTC) | Decision | By |
|---|---|---|
| 06:02-06:22Z | Placement is proved (T8, section 12), not asked. Reads never count toward placement. | Torian |
| 06:22Z | Little read access. A record that needs another record's facts derives them: as soon as a source is written, everything derived from it sees the new value. | Torian |
| 06:29Z | All code is ours. A business supplies only data (JSON records). A record type is one module of our code. Documents and reports are rendered output. | Torian |
| 06:32Z | No modules written at runtime by agents. An ad hoc question is a saved view; a new derivation is a pull request to Naive. | Torian (option 1) |
| 07:18Z | The module is canonical and JSON Schema is generated from it. This reverses the 12-07 audit line "JSON Schema stays canonical". The trial (section 4) found no gaps, so no type keeps a hand-written schema. | Torian ("go") |
| (reopened, no objection) | Section 11 E2 and E3 become splits under T8: one service-level record per service, survey split by audience. | Torian |

## 2. The model

```mermaid
flowchart LR
  subgraph Code["Naive's code (versioned, ours)"]
    T1["record type module<br/>schema + lifecycle + owner (T8)"]
    D1["derived record module<br/>imports its sources"]
    R["renderer"]
  end
  subgraph Data["The business's data (JSON, in the owner's place)"]
    A1["authored record<br/>Ref&lt;T&gt; to other records"]
    O1["derived output<br/>value + built_from + seq"]
  end
  Doc["document / report<br/>(rendered output)"]
  T1 -- "validates" --> A1
  A1 -- "import record:&lt;route&gt;" --> D1
  D1 -- "writes, as the projector" --> O1
  A1 --> R
  O1 --> R
  R --> Doc
```

There are three kinds of thing:

1. A **record type module** is the one place a type is defined: its Effect Schema, its lifecycle block (generated node kind), its owner by T8, and, for a derived type, its derivation. `Schema.toJsonSchemaDocument` emits the JSON Schema that outside readers, Ajv and Naive's `validate.ts` use.
2. An **authored record** is JSON a person or an agent writes through the router. It names other records only by typed reference, `Ref<"customer">`, exported as `{"$ref": "ref.schema.json", "x-record": "customer"}`. The door refuses a reference to a record that does not exist.
3. A **derived record** is the output of a module that imports its sources with `import x from "record:<route>"`. The import is the edge: the graph reads it statically from the module, so the edges cannot drift from the code. The computation is pure. Its stored output carries `built_from` (the blob hash of every source it read) and `seq` (the timeline position it was read as of).

Code reading another function's record directly is the exception. Code that does it is listed in a shrink-only list, as with direct writes.

## 3. Freshness, checked

Recompute is lazy: a read checks the cache key and recomputes on a miss. Writes never trigger work, so a write stays as cheap as it is today and a crash can lose only caches, which the timeline rebuilds.

The key is the versions of everything the record imports, at every level. For a chain (D2 imports D1, which imports sources), D2's read first brings D1 current, then compares D2's `built_from` with D1's result.

Model: `models/derive/Derive.tla`, checked with TLC 2.19.

- `Derive.cfg` (cache keyed by the source versions): 516 distinct states. `ReadIsCurrent` (every read returns a value built from the latest version of every source) and `NeverAhead` hold.
- `DeriveKeyByRecord.cfg` (cache keyed by the record alone): `ReadIsCurrent` breaks in 5 states. Write a, read D1, write a again, read D1: the second read is served the cache built before the second write.

```mermaid
stateDiagram-v2
  [*] --> unbuilt
  unbuilt --> fresh: read (compute from sources)
  fresh --> stale: a source it imports is written
  stale --> fresh: read (recompute)
  fresh --> unbuilt: crash (cache lost, timeline kept)
  stale --> unbuilt: crash
```

The derived record is a **derived node kind** on the graph machine (unbuilt, fresh, stale), read on every call from `built_from` against the timeline heads and stored nowhere. This is the same rule the document rung already uses. Not built: the kind, the `record:` import resolver, and the cache.

## 4. The trial behind the flip

Five types with the most conditional keywords (bet, idea-profile, reception, experiment, target-architecture) were written as Effect Schema modules: `spike-record-modules/RESULTS.md`.

- **Mutation cases.** On 13,572 cases, today's schema in `validate.ts`, the module's decoder, and the exported schema in `validate.ts` and in Ajv agree every time.
- **Generated values.** On 16,711 variants of values generated from the modules, the module and today's schema agree every time.
- **Form only.**
  - `oneOf` becomes `anyOf`; the branches are disjoint, so verdicts do not change.
  - A cross-file `$ref` becomes an imported module with an `identifier`, exported under `$defs`.
  - A pattern needs the `u` flag, or Effect omits it from the export.
  - Descriptions move into `.annotate`.
- **Cost.** `if`/`then`, `not` and `dependentRequired` have no Effect builder. The `when` and `dependentRequired` helpers write each rule once, as data, and give both the check and the fragment. A rule on a nested field needed a hand-written check and fragment (one case in five types).
- **Gain.** A discriminator rule becomes a type: a selection-rule bet without `rule`, or with `claim`, fails `tsc`.

## 5. Runtime view

### Scenario 1: a founder adds a spend line, then opens the monthly spend

Trigger: the person runs a write through the CLI on their machine.

```mermaid
sequenceDiagram
  box Local
    actor P as Founder
    participant CLI as naive CLI
    participant RT as router
    participant TL as timeline
    participant DV as derive (monthly-spend module)
  end
  P->>CLI: write finance/spend/hosting
  CLI->>RT: write (as person)
  RT->>RT: decode with the spend module (Effect Schema)
  RT->>TL: append provenance line, blob, seq n
  Note over RT,TL: route finance/spend/[id]: open. spend record: active. derived monthly-spend: fresh to stale (computed, not stored)
  P->>CLI: read finance/monthly-spend
  CLI->>RT: read
  RT->>DV: key = blob hashes of every spend record at seq n
  alt key differs from stored built_from
    DV->>DV: compute (pure) from the imported records
    DV->>RT: output + built_from + seq n
    RT->>TL: append as the projector
    Note over DV: monthly-spend: stale to fresh
  else key matches
    DV-->>RT: cached output
  end
  RT-->>P: monthly spend by function
  Note over DV: not built: record: import resolver, derive cache, derived kind
```

- **Authority.** Only the projector writes a derived record (the `writer: "projection"` rule that exists today). A person or an agent who wants a different number writes the source, never the output.
- **Credentials and money.** None: everything runs locally and calls no model.
- **End state.** The founder sees totals built from the line they just wrote.

### Scenario 2: the failure path (the TLC bug path)

A cache keyed only by the record:

1. Write a.
2. Read D1: computed and cached.
3. Write a again.
4. Read D1: the stored cache is served, stale.

The design refuses this because the key is the hash of every imported source, and for a chain the sources are reached through D1's own freshly checked result. The bug-path config stays as a regression test against the code.

A crash between a source write and a read loses nothing: the write is on the timeline, and the next read recomputes.

### Scenario 3: a new question

- **An ad hoc question.** The person or an agent drafts a saved view (`views/<id>.json`, data, no code). It reads through the router and writes nothing.
- **A lasting derivation.** It is a pull request to Naive adding a module. The graph gains its import edges when it merges. No module is written at runtime.

## 6. What changes in the code (for the build plan, not now)

1. A record type module per schema, 303 in all. Each generates its `*.schema.json`, and `--check` fails when one is stale, so outside readers keep their files. Descriptions move into the modules.
2. `record-types.ts` (types from JSON Schema) is replaced by types from the modules.
3. The `record:` import resolver, the derive cache keyed as in section 3, and the derived node kind.
4. `Ref<T>` for the 533 reference fields, with the door refusing a dangling one.
5. Workflow `reads` become derived from the imports where a derivation exists.

## 7. Open questions

None from this section. The fold build F0 to F9 and this build both wait for a build go.
