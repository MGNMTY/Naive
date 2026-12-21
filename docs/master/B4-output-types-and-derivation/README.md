# B4 Output types and derivation

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis (freshness model checked with TLC) |
| Evidence | [Derive.tla](./models/derive/Derive.tla), [Derive.cfg](./models/derive/Derive.cfg), [DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg) |
| Encoded as schema | no |
| Implemented | no |
| Sources | Operations and output types, definitions inside the modules, freshness model, runtime view (folded 2026-12-15, verified by Torian 04:18Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |

## Stakeholders and concerns

- **Founder and business operators.** Want every derived figure (such as monthly spend or a roll-up) to reflect the latest authored facts without manual recalculation, while keeping all business data as plain records rather than code.
- **Metamodel and Naive platform architects.** Want one canonical home for every record type (schema, lifecycle, owner, and derivation), static dependency edges that cannot drift from code, and strict separation between platform-independent derivation rules here and the Effect binding in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md).
- **Builders and verifiers.** Want a machine-checked freshness contract so lazy recomputation never serves stale data after a source write or loses truth across a crash.

## Context

This view defines how Naive classifies step operations and their outputs (Stored, Computed, Compiled), how authored records reference one another, and how derived records stay fresh on top of the event-first timeline.

- **Inside this view:** the six step operations mapped onto [IDEF0](ref:idef0) ICOM roles, the three output types (Stored, Computed, Compiled) and why Missing is a procedure result rather than an output type, the rules for splitting mixed verbs, snapshotting outbound compilations, and keeping custom queries as saved views (data, never runtime code), verbatim APQC source definitions alongside authored ICOMs, the three-part derivation model (record type module, authored record, derived record), and the lazy freshness lifecycle checked in [Derive.tla](./models/derive/Derive.tla).
- **Outside this view:** the seven levels and step operation ladder live in [the levels view](../B1-levels-0-to-6/README.md); the element ICOM contract lives in [the element contract view](../B2-the-element-contract-icom/README.md); the T8 placement theorem lives in [the theorems view](../B3-theorems-t1-to-t8/README.md); T8's venture applications live in [the venture and the 13 functions view](../C1-the-venture-and-the-13-functions/README.md); the Effect Schema encoding, JSON Schema generator, and static record import syntax live in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md).

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Guarantee that every fact in Naive has one authored owner, every derived figure is a pure function of its imported sources, and every read sees current values without slowing writes or letting businesses or agents author code at runtime. |
| Function | Classify every element transformation as one of six typed operations (store, compute, compile, judge, decide, communicate) and every output as Stored, Computed, or Compiled; resolve derived reads lazily against source versions; keep ad hoc questions as data-only saved views and lasting derivations as reviewed pull requests. |
| Authority | Authored records are written only through the router under the owning function's rights. Derived outputs are computed and cached solely by the projector; no person or agent writes a derived output directly. A person confirms each element's operation type (never inferred from prose). |
| Behavior | Source writes append to the timeline without triggering eager recomputation. Reading a derived record checks its cache key against the current versions of every imported source (recursively through upstream derived records), recomputing on a miss and serving the cached output on a hit. Crashes drop caches without losing truth. |
| Structure | Three distinct artefacts: a versioned record type module (Naive code), an authored JSON record with typed references to other records (business data), and a cached derived output carrying value, source version map, and timeline sequence number (never appended to the timeline). |
| Derivation | Static imports in a derived record module declare its dependency edges. Every derived record is a derived node kind with states unbuilt, fresh, and stale, computed on demand from the cache key versus timeline heads rather than stored as a timeline fact. |
| Effects | Source writes append a provenance line and blob to the timeline. Outbound compilations that leave the box are snapshotted as Stored entries in the disclosure log. Saved views read through the router and write nothing. |
| Observation | Every cached derived output carries the blob hashes of every source it was built from and the timeline sequence position it read as of, making staleness and provenance inspectable on every read. |

### Operations and output types

In [IDEF0](ref:idef0), computing and compiling are neither mechanisms nor outputs. They are the box itself, the transformation the verb names. Each ICOM role has one job:

| ICOM | What it is here |
|---|---|
| Box (transformation) | a typed function: store, compute, compile, judge, decide, communicate (the step operations of [the levels view](../B1-levels-0-to-6/README.md)) |
| Mechanism | what runs it: code, the judge, a model, a person |
| Control | the rule it follows: formula, compilation kind, route, constraint, decision rights |
| Output | the result, typed by how it was made |

- **Stored.** An authored or captured fact. It has one home, one owner and a lifecycle, and is written only through the router.
- **Computed.** A pure function over its inputs. It is never stored as truth, because it can always be recomputed, and its mechanism is always code. An element that declares a computed output names the computation that works it out, by import, or an owed name; a computed output that names no function fails, and so does a stored or compiled output that names one (build `computed-output-function`).
- **Compiled.** Records selected and arranged by a rule. It adds no facts, and its mechanism is code. Mapping is one kind of compilation.
- **Missing** is not an output type. It is the result of the procedure: an output something needs that nothing produces.

Rules:
1. **A mixed verb splits into steps.** APQC 1.1.4.2 ("Map ... and position the organization") becomes a compile operation of kind map (code, Compiled) followed by a decide operation for our position (person, Stored configuration).
2. **A compilation that leaves the box is snapshotted.** The copy that was sent becomes Stored, as an entry in the disclosure log ([the documents and snapshots view](../B9-documents-and-snapshots/README.md)), so it can be reproduced later. The live view stays Compiled.
3. **Custom compilations are saved views; there are no custom computations.** Businesses supply data, not code. A custom compilation is a saved view: a fixed kind plus filter, sort and grouping, stored as data and run by Naive code. A formula stored as data would be a derivation written at runtime, which the 2026-12-14 06:32Z decision rules out, so a new computation is a pull request to Naive.

Why the PCF wording is not enough: it is prose, not typed. "Map" in APQC text becomes a compile operation with kind map in our version, checked by the compiler. Each element's operation type is drafted by a model and confirmed by a person, never inferred from the name. "Determine", for one, is used both for computing and for choosing.

### What an output is

An output is a typed result an element produces when its transformation completes, handed to its parent. Torian agreed the terms and the nine parts on 2026-12-15 (06:36Z and 06:49Z).

Terms the parts use:

- **Record.** One instance of a record type, in the data-management sense.
- **Data category** of a type: master (a lasting fact, edited in place), reference (lists and settings), transactional (one event or piece of work), derived (Computed, above). [EE-184](../../decisions/EE-184.json).
- **Fixity.** The point after which a record never changes. Master data is never fixed. A transactional type is fixed at a named state.
- **Evidence.** Fixed proof of an activity: timeline acts, decided decisions, issued documents and sent snapshots.

| # | Part | Holds |
|---|---|---|
| 1 | Type | Stored, Computed or Compiled. A decision and a request are Stored outputs of record types `decision` and `request`, each with its own node kind ([the decisions view](../B6-decisions/README.md), [the inputs view](../B8-inputs-import-fail-request/README.md)) |
| 2 | Made of | a record type (Stored); a function and typed inputs (Computed); a rule kind and an item type (Compiled) |
| 3 | Producer | exactly one element |
| 4 | Consumers | the parent, below level 1; named functions, at level 1 |
| 5 | Cardinality per run | one or many |
| 6 | State when produced | drafted (held for a person) or accepted |
| 7 | Done condition | checked by code, with evidence (the outcomes view (B11)) |
| 8 | Fixity point | the named state, for a transactional type |
| 9 | Boundary | stays in the box or leaves it |

A message sent outside is not an output. The output is the delivery record, fixed once sent, plus the snapshot of what was sent. Something needed that nothing produces is a need (the needs view (B5)), as "Missing" above says.

The code encodes parts 1, 2 and 9 for Stored outputs (`Output` in [element.ts](../../../packages/naive/src/functions/metamodel/element.ts): record type, type, place). Parts 3 to 8 are not built as fields, so rows O-3 to O-6 of [the conditions table](#conditions) have no binding yet.

### Definitions inside the modules

- The APQC text stays verbatim in each element module as its source (EE-335).
- The ICOM is our definition and the only authored form.
- A one-sentence definition in our conventions is generated from the ICOM, so it cannot drift.

## White box

| Aspect | Realization and binding |
|---|---|
| Purpose | Enforces single-owner placement from [the theorems view](../B3-theorems-t1-to-t8/README.md) (T8) and the Effect-bound canonical module layout in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md). |
| Function | Splits every record into one of three kinds (record type module, authored record, derived record) realized on the Effect platform by [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md) and validated against [the element contract view](../B2-the-element-contract-icom/README.md). |
| Authority | The door refuses writes to dangling typed references and restricts derived output caching to the projector role per [the authority and threat model view](../B12-authority-and-threat-model/README.md) and the direct-writes shrink-only list in [the Naive platform direct-writes check](../../../packages/naive/src/platform/README.md). |
| Behavior | Lazy recomputation and transitive chain invalidation are specified and model-checked in [Derive.tla](./models/derive/Derive.tla) with [Derive.cfg](./models/derive/Derive.cfg) and [DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg). |
| Structure | Record type modules carry schema, lifecycle node kind, T8 owner, and optional derivation; JSON Schema for outside readers is generated from the canonical module per [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md). |
| Derivation | Static source imports declared in derived record modules form the dependency graph, realized in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md) and checked for transitive freshness in [Derive.tla](./models/derive/Derive.tla). |
| Effects | Outbound compiled views snapshot into the disclosure log defined in [the documents and snapshots view](../B9-documents-and-snapshots/README.md); ad hoc saved views read through [the router](../../../packages/naive/src/router/README.md) with zero writes. |
| Observation | Freshness state (unbuilt, fresh, stale) is derived on read by comparing the cached source-version map against current timeline heads, matching the document rung rule in [the documents and snapshots view](../B9-documents-and-snapshots/README.md). |

```mermaid
flowchart LR
  subgraph Code["Naive's code (versioned, ours)"]
    T1["record type module<br/>schema + lifecycle + owner (T8)"]
    D1["derived record module<br/>imports its sources"]
    R["renderer"]
  end
  subgraph Data["The business's data (JSON, in the owner's place)"]
    A1["authored record<br/>typed Ref to other records"]
    O1["derived output<br/>value + built_from + seq"]
  end
  Doc["document / report<br/>(rendered output)"]
  T1 -- "validates" --> A1
  A1 -- "static source import" --> D1
  D1 -- "caches, as the projector" --> O1
  A1 --> R
  O1 --> R
  R --> Doc
```

There are three kinds of thing:

1. A **record type module** is the one place a type is defined: its schema, its lifecycle block (generated node kind), its owner by T8, and, for a derived type, its derivation. The JSON Schema that outside readers use is generated from it (realized on the Effect platform in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md)).
2. An **authored record** is JSON a person or an agent writes through the router. It names other records only by typed reference (exported in generated JSON Schema with a record-type marker). The door refuses a reference to a record that does not exist.
3. A **derived record** is the output of a module that imports its sources (how the import is written on the Effect platform is in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md)). The import is the edge: the graph reads it statically from the module, so the edges cannot drift from the code. The computation is pure. Its cached output carries the source blob-hash map (every source it read) and the timeline sequence position it was read as of.

Code reading another function's record directly is the exception. Code that does it is listed in a shrink-only list, as with direct writes.

## Relationships

- **[The levels view](../B1-levels-0-to-6/README.md):** defines the six step operations (store, compute, compile, judge, decide, communicate) that this view maps onto ICOM transformations and output types.
- **[The element contract view](../B2-the-element-contract-icom/README.md):** defines the ICOM box contract that this view specializes for operation kinds, output types, and verbatim APQC source definitions.
- **[The theorems view](../B3-theorems-t1-to-t8/README.md):** proves Theorem T8 (record placement), which determines the single owning function of every record type module; reads never count toward placement.
- **[The documents and snapshots view](../B9-documents-and-snapshots/README.md):** owns the disclosure log where outbound compilations are snapshotted as Stored entries, and shares the same read-time derived-state rule for staleness.
- **[The authority and threat model view](../B12-authority-and-threat-model/README.md):** enforces router-only writes for authored records, dangling-reference refusal at the door, and projector-only authority for derived caches.
- **[The venture and the 13 functions view](../C1-the-venture-and-the-13-functions/README.md):** applies T8 placement to the 13 venture functions that own authored record types and saved views.
- **[The element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md):** binds this platform-independent specification to Effect Schema modules, JSON Schema generation, and static record imports.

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
  alt key differs from cached built_from
    DV->>DV: compute (pure) from the imported records
    DV->>DV: cache output + built_from + seq n (a cache, not a timeline line)
    Note over DV: monthly-spend: stale to fresh
  else key matches
    DV-->>RT: cached output
  end
  RT-->>P: monthly spend by function
```

- **Authority.** Only the projector computes a derived record (the projector writer rule). A person or an agent who wants a different number writes the source, never the output.
- **Credentials and money.** None: the write and the read call no model.
- **End state.** The founder sees totals built from the line they just wrote.

### Scenario 2: the failure path (the TLC bug path) and crash recovery

A cache keyed only by the record:

1. Write source a.
2. Read derived record D1: computed and cached.
3. Write source a again.
4. Read derived record D1: the stored cache is served, stale.

The design refuses this because the key is the hash of every imported source, and for a chain (D2 imports D1, which imports sources) D2's read brings D1 current first before comparing its own source map against D1's result. The bug-path config stays as a regression test against the code.

A crash between a source write and a read loses nothing: the write is on the timeline, caches drop to unbuilt, and the next read recomputes from the timeline.

### Scenario 3: a new question

- **An ad hoc question.** The person or an agent drafts a saved view (data only: fixed kind plus filter, sort, and grouping; no code). It reads through the router and writes nothing.
- **A lasting derivation.** It is a pull request to Naive adding a derived record module. The graph gains its static import edges when it merges. No module is written at runtime.

## Models

Model: [Derive.tla](./models/derive/Derive.tla), checked with TLC 2.19.

- **[Derive.cfg](./models/derive/Derive.cfg)** (cache keyed by the source versions): holds (516 distinct states). Both invariants hold: every read returns a value built from the latest version of every source, and no cache ever claims a version the timeline does not have.
- **[DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg)** (cache keyed by the record alone): breaks in 5 states. Write a, read D1, write a again, read D1: the second read serves the stale cache built before the second write.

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

## Quality

| Property | Target and verification |
|---|---|
| Freshness | Every read of a derived record (including transitive chains) reflects the latest timeline version of every imported source; verified by [Derive.cfg](./models/derive/Derive.cfg) (516 states) and regression-tested by [DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg). |
| Write latency | Source writes never trigger synchronous recomputation; writes remain a single timeline append. |
| Crash durability | Derived outputs are caches and never timeline truth; losing the cache on crash loses zero authored data and recovers lazily on the next read. |
| Single canonical definition | Each record type has one canonical module; JSON Schema and one-sentence definitions are generated so they cannot drift. |
| Zero runtime code | Businesses and agents supply data only; saved views are data, and new derivations enter only via reviewed pull requests. |

### Conditions

Each condition this view states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)).

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| O-1 | If a parent lists an output type, then a child produces it; if a child produces a type, then its parent lists it. | code predicate | [element.ts](../../../packages/naive/src/functions/metamodel/element.ts) `familyRule` |
| O-2 | If an element is a step, then it produces one output type, and the type matches its operation. | code predicate | [element.ts](../../../packages/naive/src/functions/metamodel/element.ts) `stepRule` |
| O-3 | If a record type is declared as an output, then exactly one element is its producer. | code predicate | `none: not built` |
| O-4 | If an output is produced by an agent's draft, then its state is drafted until a person accepts it. | person's act | `none: not built` |
| O-5 | If an output is counted as done, then its done condition returned true in code and the evidence is recorded. | code predicate | `none: not built` |
| O-6 | If a record of a transactional type has reached its fixity state, then every later write to it is refused. | code predicate | `none: not built` |
| O-7 | If a compilation leaves the box, then the copy sent is Stored as a snapshot in the disclosure log. | code predicate | `none: not built` |
| O-8 | If a derived record is read, then the value reflects the current version of every source it imports. | model invariant | [Derive.cfg](./models/derive/Derive.cfg) `ReadIsCurrent` |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoint (Metamodel).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): System life cycle processes (design definition stage).
- [IDEF0](ref:idef0): Function modeling ICOM semantics (box transformation vs mechanism, control, and output).
- [MDA](ref:mda): Platform-independent metamodel (M2) separated from the Effect platform binding in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md).

## Decisions

| When (UTC) | Decision | By |
|---|---|---|
| 2026-12-14 06:02-06:22Z | Placement is proved (T8), not asked. Reads never count toward placement. | Torian |
| 2026-12-14 06:22Z | Little read access. A record that needs another record's facts derives them: as soon as a source is written, everything derived from it sees the new value. | Torian |
| 2026-12-14 06:29Z | All code is ours. A business supplies only data (JSON records). A record type is one module of our code. Documents and reports are rendered output. | Torian |
| 2026-12-14 06:32Z | No modules written at runtime by agents. An ad hoc question is a saved view; a new derivation is a pull request to Naive. | Torian (option 1) |
| 2026-12-14 07:18Z | The module is canonical and JSON Schema is generated from it (realized on the Effect platform in [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md)). Reverses the 12-07 audit line. No type keeps a hand-written schema. | Torian ("go") |
| 2026-12-15 06:36Z, 06:49Z | The terms (record, data category, fixity, evidence) and the nine parts of an output, in [What an output is](#what-an-output-is). Rejected: renaming record to "business object" or to "master data". | Torian |
| 2026-12-15 13:45Z | Custom computations stored as typed formulas are dropped; a new computation is a pull request to Naive. | Torian |

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | [White box](#white-box) and [Decisions](#decisions) (2026-12-14 06:32Z): derived record modules are versioned Naive code changed only by pull request; no module is written at runtime, so a live read runs against the merged module version and recomputes on cache miss. |
| 2 | answered | [Models](#models) ([Derive.tla](./models/derive/Derive.tla), `ReadIsCurrent`) and [Runtime view](#runtime-view) Scenario 1 and 2: any source write advances the timeline version, making the cached source-version map mismatch so the next read recomputes transitively from current sources. |
| 3 | answered | [Runtime view](#runtime-view) Scenario 1 and 3: lazy recomputation starts only on a read through the router, never on a source write; static acyclic imports in derived modules prevent self-triggering loops. |
| 4 | answered | [Black box](#black-box) (Operations and output types): Missing is not an output type but the result of the procedure when a needed input has no producer; for authored records, [White box](#white-box) refuses dangling typed references at the door. |
| 5 | not applicable | Derived computations and compilations are pure code steps with no person or outside-party wait; person confirmation of an element's operation type happens at design time before merge ([Black box](#black-box)). |
| 6 | answered | [Models](#models) ([Derive.tla](./models/derive/Derive.tla)): derived outputs are pure functions of timeline source blob hashes, so re-reading or re-computing against the same source versions is idempotent and produces the same cached output. |
| 7 | answered | [Black box](#black-box) (Operations and output types) and [Models](#models) ([DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg)): operation types are confirmed by a person rather than inferred from prose, and stale-cache bugs are caught by the TLC bug-path regression config. |
| 8 | answered | [Quality](#quality) and [Runtime view](#runtime-view) Scenario 1: writes do zero recomputation, reads hit the cache whenever source blob hashes match, and ad hoc saved views execute fixed compilation kinds only (no arbitrary runtime formulas). |
| 9 | answered | [Black box](#black-box) Rule 2 and [Relationships](#relationships): any compilation that leaves the box is snapshotted as a Stored entry in the disclosure log ([the documents and snapshots view](../B9-documents-and-snapshots/README.md)) so sent bytes stay reproducible. |
| 10 | answered | [Models](#models) ([Derive.tla](./models/derive/Derive.tla), `NeverAhead`): derived computations are pure and cached outside the timeline by source blob hashes, so concurrent reads against the same timeline sequence converge to identical cache entries without corrupting truth. |
| 11 | answered | [Models](#models) ([Derive.tla](./models/derive/Derive.tla), `Crash`) and [Runtime view](#runtime-view) Scenario 2: a crash or interrupted read drops only caches (returning the derived node to unbuilt); authored truth stays intact on the timeline and the next read recomputes. |
| 12 | answered | [Black box](#black-box) and [Runtime view](#runtime-view) Scenario 1: only the projector computes and caches derived records; authored sources are written only through the router by their T8 owner; a person confirms each element's operation type. |
## Open work

- **Build 1: Derived node kind and lazy derive cache.** Implement the derived node kind (unbuilt, fresh, stale) and projector-only derive cache keyed by transitive source blob hashes, tested against both [Derive.cfg](./models/derive/Derive.cfg) and [DeriveKeyByRecord.cfg](./models/derive/DeriveKeyByRecord.cfg).
- **Build 2: Static source import resolver and graph edges.** Extract static import edges from derived record modules at build/check time so the dependency graph cannot drift from code.
- **Build 3: Saved view schema and read-only runner.** Define the data-only saved view schema (fixed compilation kind, filter, sort, grouping) and wire its read-only execution through the router plus disclosure-log snapshotting when a compilation leaves the box.
- **Build 4: Dangling typed reference refusal and direct-read shrink-only list.** Enforce reference target existence at the door on write and add the shrink-only check for direct cross-function reads.

## Folded out of this view

- Torian's yes 2026-12-15 13:45Z (pstack review choice 5): custom computations stored as typed formulas are dropped; a new computation is a pull request to Naive.
- pstack review 2026-12-15: a derived output is a cache and is never appended to the timeline; scenario 1 runs on the hosted Naive platform (07:33Z card: no local boxes); judge joins the operations; the TypeScript sketch was dropped (a B view names no Effect platform code; [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md) holds the binding); the count of "determine" uses moved out.
- The three operation declarations returning Effect types, JSON Schema generation tooling, validation tooling, and the static record import syntax moved to [the element and record-type modules in Effect view](../D2-element-and-record-type-modules-in-effect/README.md). The output types (Stored, Computed, Compiled) and the rule "the import is the edge" stay here.
- The E2 and E3 decision row moved with T8's applications to [the venture and the 13 functions view](../C1-the-venture-and-the-13-functions/README.md) ([the theorems view](../B3-theorems-t1-to-t8/README.md) notes it).
- Old section 7 (build go plan) is a plan, not design: dropped.
- Section 1's types sketch moved to [the element contract view](../B2-the-element-contract-icom/README.md).
- The output definition and its terms were folded in on 2026-12-21 from the 2026-12-15 outputs draft (section 1 and 2). The draft's record type parts go to the ownership view (B7), and its document kinds, exports and renderings go to [the documents and snapshots view](../B9-documents-and-snapshots/README.md).
