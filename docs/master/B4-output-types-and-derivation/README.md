# B4 Output types and derivation

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis (13 freshness) |
| Evidence | models/derive/Derive.tla (Derive.cfg, DeriveKeyByRecord.cfg) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 22 4. Operations and output types; 22 5. Definitions inside the modules; 13 1. Decided; 13 2. The model; 13 3. Freshness, checked; 13 5. Runtime view |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Operations and output types

In IDEF0, computing and compiling are neither mechanisms nor outputs. They are the box itself, the transformation the verb names. Each ICOM role has one job:

| ICOM | What it is here |
|---|---|
| Box (transformation) | a typed function: `store`, `compute`, `compile`, `judge`, `decide`, `communicate` (the step operations of [B1](../B1-levels-0-to-6/README.md)) |
| Mechanism | what runs it: code, the judge, a model, a person |
| Control | the rule it follows: formula, compilation kind, route, constraint, decision rights |
| Output | the result, typed by how it was made |

- **Stored.** An authored or captured fact. It has one home, one owner and a lifecycle, and is written only through the router.
- **Computed.** A pure function over its inputs. It is never stored as truth, because it can always be recomputed, and its mechanism is always code.
- **Compiled.** Records selected and arranged by a rule. It adds no facts, and its mechanism is code. Mapping is one kind of compilation.
- **Missing** is not an output type. It is the result of the procedure: an output something needs that nothing produces.

Rules:
1. **A mixed verb splits into steps.** 1.1.4.2 "Map ... and position the organization" becomes `compile("map")` (code, Compiled) followed by "decide our position" (person, Stored configuration).
2. **A compilation that leaves the box is snapshotted.** The copy that was sent becomes Stored, as an entry in the disclosure log, so it can be reproduced later. The live view stays Compiled.
3. **Custom compilations are saved views; there are no custom computations.** Businesses supply data, not code. A custom compilation is a saved view: a fixed kind plus filter, sort and grouping, stored as data and run by our code. A formula stored as data would be a derivation written at run time, which the decision of 2026-12-14 06:32Z rules out, so a new computation is a pull request to Naive.

Why the PCF wording isn't enough: it is prose, not typed. "Map" in APQC text becomes `compile` with kind `"map"` in our version, checked by the compiler. Each element's operation type is drafted by a model and confirmed by a person, never inferred from the name. "Determine", for one, is used both for computing and for choosing.

## Definitions inside the modules

- The APQC text stays verbatim in each element module as its source (from `pcf-definitions/`, EE-335).
- The ICOM is our definition and the only authored form.
- A one-sentence definition in our conventions is generated from the ICOM, so it can't drift.

## Decisions this view rests on

| When (UTC) | Decision | By |
|---|---|---|
| 06:02-06:22Z | Placement is proved (T8, section 12), not asked. Reads never count toward placement. | Torian |
| 06:22Z | Little read access. A record that needs another record's facts derives them: as soon as a source is written, everything derived from it sees the new value. | Torian |
| 06:29Z | All code is ours. A business supplies only data (JSON records). A record type is one module of our code. Documents and reports are rendered output. | Torian |
| 06:32Z | No modules written at runtime by agents. An ad hoc question is a saved view; a new derivation is a pull request to Naive. | Torian (option 1) |
| 07:18Z | The module is canonical and JSON Schema is generated from it (for Naive on the Effect platform: an Effect Schema module, [D2](../D2-element-and-record-type-modules-in-effect/README.md)). This reverses the 12-07 audit line "JSON Schema stays canonical". The trial (old section 13 section 4, now in outside-the-design/assessments) found no gaps, so no type keeps a hand-written schema. | Torian ("go") |

## The model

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

1. A **record type module** is the one place a type is defined: its schema, its lifecycle block (generated node kind), its owner by T8, and, for a derived type, its derivation. The JSON Schema that outside readers use is generated from it (how, on the Effect platform: [D2](../D2-element-and-record-type-modules-in-effect/README.md)).
2. An **authored record** is JSON a person or an agent writes through the router. It names other records only by typed reference, `Ref<"customer">`, exported as `{"$ref": "ref.schema.json", "x-record": "customer"}`. The door refuses a reference to a record that does not exist.
3. A **derived record** is the output of a module that imports its sources (how the import is written is in [D2](../D2-element-and-record-type-modules-in-effect/README.md)). The import is the edge: the graph reads it statically from the module, so the edges cannot drift from the code. The computation is pure. Its cached output carries `built_from` (the blob hash of every source it read) and `seq` (the timeline position it was read as of).

Code reading another function's record directly is the exception. Code that does it is listed in a shrink-only list, as with direct writes.

## Freshness, checked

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

## Runtime view

### Scenario 1: a founder adds a spend line, then opens the monthly spend

Trigger: the person runs a write through the CLI, a client of the hosted door.

```mermaid
sequenceDiagram
  box Outside
    actor P as Founder
    participant CLI as naive CLI
  end
  box Hosted (Naive platform)
    participant RT as router
    participant TL as timeline
    participant DV as derive (monthly-spend module)
  end
  P->>CLI: write finance/spend/hosting
  CLI->>RT: write (as person)
  RT->>RT: decode with the spend module
  RT->>TL: append provenance line, blob, seq n
  Note over RT,TL: route finance/spend/[id]: open. spend record: active. derived monthly-spend: fresh to stale (computed, not stored)
  P->>CLI: read finance/monthly-spend
  CLI->>RT: read
  RT->>DV: key = blob hashes of every spend record at seq n
  alt key differs from stored built_from
    DV->>DV: compute (pure) from the imported records
    DV->>DV: cache output + built_from + seq n (a cache, not a timeline line)
    Note over DV: monthly-spend: stale to fresh
  else key matches
    DV-->>RT: cached output
  end
  RT-->>P: monthly spend by function
  Note over DV: not built: record: import resolver, derive cache, derived kind
```

- **Authority.** Only the projector computes a derived record (the `writer: "projection"` rule that exists today). A person or an agent who wants a different number writes the source, never the output.
- **Credentials and money.** None: the write and the read call no model.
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

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 5): custom computations stored as typed formulas are dropped; a new computation is a pull request to Naive.
- pstack review 2026-12-15: a derived output is a cache and is never appended to the timeline; scenario 1 runs on the hosted Naive platform (07:33Z card: no local boxes); `judge` joins the operations; the TypeScript sketch was dropped (a B view names no TypeScript; D2 holds the binding); the count of "determine" uses moved out.
- The three `declare const store / compute / compile` lines return Effect types; they move to [D2](../D2-element-and-record-type-modules-in-effect/README.md). The output types (Stored, Computed, Compiled) stay.
- "its Effect Schema" and `Schema.toJsonSchemaDocument`, Ajv, `validate.ts` move to D2; this view says only that the module is canonical and JSON Schema is generated (the 07:18Z flip). The runtime view's "(Effect Schema)" label is dropped for the same reason.
- The `import x from "record:<route>"` mechanism moves to D2 (confirmed by Torian 04:18Z); this view keeps "the import is the edge".
- The E2 and E3 row of section 13's decisions moves with T8's applications to [C1](../C1-the-venture-and-the-13-functions/README.md) ([B3](../B3-theorems-t1-to-t8/README.md) notes it).
- Section 13 section 7 (no open questions; "the fold build F0 to F9 and this build both wait for a build go") is a plan, not design: dropped here, kept in outside-the-design/plans.
- Section 1's types sketch moved to [B2](../B2-the-element-contract-icom/README.md).
