# B1. Levels 0 to 6

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | inspection (Torian verified 02:48Z) and analysis: TLA+ models [VersionPin](models/version-pin/VersionPin.tla), [Upcast](models/box-upcasters/Upcast.tla) and [ElementSlot](models/element-slot/ElementSlot.tla) |
| Evidence | [element tests](../../../packages/naive/src/functions/metamodel/element-test.ts), [PCF element check tests](../../../packages/naive/src/checks/check-pcf-elements-test.ts), [VersionPin](models/version-pin/VersionPin.tla), [box-upcasters](models/box-upcasters/README.md), [ElementSlot](models/element-slot/ElementSlot.tla) |
| Encoded as schema | partly: [metamodel element module](../../../packages/naive/src/functions/metamodel/element.ts) (levels, slots, level 1 contract rules), [element contract](kinds/element.json), [element-slot contract](kinds/element-slot.json) |
| Implemented | yes: `check-pcf-elements`, `element` and `element-slot` kinds built; runs pin program and schema versions ([run](../../../packages/naive/src/engine/program/run.ts), [door-migration](../../../packages/naive/src/engine/program/door-migration.ts)); section 13 items 1 to 4 built (PRs #1144 to #1180); Strategy level 1 contract declared, awaiting the founder's confirm ([open work 5](#13-open-work)) |
| Sources | 24 Level 0: venture; 24 Level 1: function; 24 Level 2: process group; 24 Level 3: process; 24 Level 4: activity; 24 Level 5: task; 24 Level 6: step; 17 1. The rule; 17 2. The levels; 1 4. Levels |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; updated 2026-12-17 (EE-391) |
| Serves | FD1 (the enterprise is a stateful graph of typed elements), FD3 (every function boundary is sealed and person-confirmed), FD5 (timeline history is append-only and never rewritten) |

## 2. Stakeholders and concerns

| Stakeholder | Primary concern |
|---|---|
| Founder (Torian) | Every enterprise decomposes into one clean seven-level hierarchy (0 to 6) with sealed boundaries, person-authored level 1 contracts, append-only timeline history and zero silent drift when schemas or versions move. |
| Function and process owners | Clear accountability at levels 1 and 2 (record ownership, sets of documents, authored contracts) and customization freedom at level 5 tasks without breaking parent contracts. |
| Performers (people, models, code) | Unambiguous level 6 operation-to-engine rules: code computes and compiles, the judge judges, a person decides, and every step is idempotent on retry. |
| Binding architects | A metamodel independent of the Effect platform whose kinds (`element`, `element-slot`) and versioning rules (R5, EE-391) bind cleanly to [D1](../D1-the-levels-in-effect/README.md) without leaking runtime mechanics into the metamodel. |

## 3. Context

B1 defines the seven-level enterprise metamodel (Levels 0 to 6) grounded in [IDEF0](ref:idef0) (IEEE 1320.1) hierarchical boundary sealing and [APQC PCF](ref:apqc-pcf) 8.0 taxonomy.

- **The nesting rule:** Levels nest strictly. Only level 1 declares arrows crossing a function boundary (inputs, outputs, controls, mechanisms). Every lower level receives only what its parent hands it and returns outputs to its parent. The parent declares wiring between siblings; a child never names a sibling or anything outside its parent ([B10](../B10-wiring-hand-off-and-resource-lifetime/README.md)).
- **Single authored source per contract:** Level 1 contracts are authored, confirmed by a person, versioned, and changed only through a need and an amendment ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). Level 3 is authored first. Level 2 is computed from its processes and statically checked against level 1: an arrow level 1 lacks is a static error before anything runs.
- **Boundary:** Runtime execution bindings live in [D1](../D1-the-levels-in-effect/README.md); ICOM arrow contracts live in [B2](../B2-the-element-contract-icom/README.md); record ownership lives in [B7](../B7-ownership-and-master-records/README.md); documents live in [B9](../B9-documents-and-snapshots/README.md); programs and waits live in [B15](../B15-programs/README.md).

## 4. Black box

| Aspect | Specification |
|---|---|
| Purpose | Define the seven-level metamodel (venture through step), its boundary-sealing rules, its slot-verification lifecycle (`element`, `element-slot`), its version-pinning rules (R5) and its append-only upcaster rules (EE-391). |
| Function | Partition enterprise work across levels 0 to 6; check level 2 computed ICOM against person-confirmed level 1 contracts; govern allowed operation-to-engine pairs at level 6; validate model-generated task/step plans against parent contracts; track slot verification (`Hole`, `Proposed`, `Declared`, `Verified`); pin live runs to versions and upcast old timeline lines without rewriting history. |
| Authority | Only a person authors/confirms level 1 contracts, declares or clears `element-slot` values, performs `decide` steps, approves external `communicate` acts, and moves a box's release pin. The judge proposes slot values with evidence; code checks plans, computes level 2 ICOM, proves level 3+ slots and derives `element` state. |
| Behavior | Each `element-slot` moves `Hole -> Proposed -> Declared -> Verified` (by person or structural proof; proofs never verify level 1). `element` derives its state as the weakest of its slots. Versioned definitions follow drain (programs/contracts), migrate-and-upcast-writes (record schemas), code-hash cache keys (derived modules), append-only upcasters (timeline events), and append-only wire fields (persisted messages). Waits on confirmation follow R1; retirements follow R3. |
| Structure | Seven nested levels (0 Venture, 1 Function, 2 Process group, 3 Process, 4 Activity, 5 Task, 6 Step); two node kinds (`element`, `element-slot`); six level 6 operations (`store`, `compute`, `compile`, `judge`, `decide`, `communicate`); four engines (code, judge, model, person). |
| Derivation | Level 2 ICOM derives from its child level 3 processes. `element` verification state derives purely from its child `element-slot` states (weakest wins: any `Hole` -> `Hole`, any `Proposed` -> `Proposed`, any `Declared` -> `Declared`, all `Verified` -> `Verified`). |
| Effects | Static contract checking over declarations; append-only timeline writes with per-event version tags; pure upcaster chains on read; migration acts appending new record lines without rewriting prior hashes. |
| Observation | Static error reports for undeclared boundary crossings and unverified slot holes; derived `element` state rollups; hash-chain and checkpoint verification across release pin moves. |

### The levels at a glance

| Level | Is | Names from | Owns records | ICOM |
|---|---|---|---|---|
| 0 Venture | Versioned model of one enterprise (A-0 context, A0 wiring); not the company, people, the Naive platform or a harness | Naive | Cross-function records ([B7](../B7-ownership-and-master-records/README.md)) | A-0: venture-to-outside; A0: function-to-function |
| 1 Function | Lasting division of work by kind of result, one accountable owner role | APQC PCF 8.0 category, verbatim (13) | Cross-group records | Authored, person-confirmed, versioned; groups must fit inside |
| 2 Process group | Coherent part of a function's work, accountable for one body of output and one master document | APQC, verbatim | Lowest level owning records (one master record) | Computed from processes, checked against level 1 |
| 3 Process | Repeatable transformation with trigger, typed primary result, end state, quality/rate/cost measures | APQC, verbatim | None | Authored here first |
| 4 Activity | One key milestone / state a process run passes through (parallel activities are parallel regions); entry guard and exit check, performs nothing itself | APQC, or Naive after membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) | None (writes only) | Refines parent's |
| 5 Task | Smallest piece handed to one performer with code-checkable done condition; open to per-business customization (13.1.2); implicit single task if activity has none | APQC, or Naive after membership test | None | Refines parent's |
| 6 Step | One act on one node by one engine; decomposition stops here; idempotent on retry (evidence first) | Naive | None | Refines task's |

A process group has a set of documents, each with its own owner, and a one-page cover that lists them ([EE-566](../../decisions/EE-566.json)). This replaces the "one master document" in its row above. The row itself changes together with the table of level limits in the code, because a test holds the two equal.

APQC names and definitions stay verbatim as reference notes separate from authored definitions.

**Venture ontology (decided by Torian 2026-12-20):** "venture" was filed under party in [ontology.json](../../../packages/naive/src/terms/ontology.json) (`broader: ["party"]`). It is reclassified under box: the company is the party, and the venture is the box, the level 0 versioned model of one enterprise. **Migration note:** the `venture` noun moves from `broader: ["party"]` to `broader: ["box"]`, and the party top category stops naming a venture among its members, so only a person, group, organization or company is a party. A reference that files a venture under party is read as naming the company when it means the legal or deciding organization, and as naming the venture when it means the box and its records. The name "venture" stays where it is a name in code (`venture.json`, `create-venture`, `--venture`). The move is built (PR #1144, open work 4).

Running: [what each level shows](what-each-level-shows.md).

### Level 5 generated plans and research suggestions

- **Generated plans (decided 02:44Z):** A model may propose a task/step plan as data; code checks it against the parent's contract (must-have outputs, tightening-only controls, budget, done conditions) before running. Person-only acts remain person-only; missing record types become needs; verified cheap plans become candidate templates via 13.1.2.
- **Research suggestions:** Every research task contract requires suggesting missing record types, document types, computations and compilations as needs ([B5](../B5-needs-amendments-and-the-membership-test/README.md), source 5).

### Level 6 allowed operation-to-engine pairs

| Operation | Allowed engines |
|---|---|
| `store` | code (captured source), model (draft accepted by person or gate), person |
| `compute` | code only |
| `compile` | code only |
| `judge` | the judge answering a written question; code reads the answer at a line |
| `decide` | person only (a rule-settled answer is a `compute`, not a `decide`) |
| `communicate` | code sends only what a person approved or a standing approval covers |

### Versions: everything versioned is pinned (R5), and upcasters (EE-391)

| Definition | Version | Live dependents | Breaking change carried by |
|---|---|---|---|
| Program (level 3 and below) | Hash of element modules and prompts ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)) | Runs | Drain: old version stays loaded while any run is pinned |
| Level 1 contract and ICOM arrows ([B2](../B2-the-element-contract-icom/README.md)) | Part of program hash | Runs, open requests | Drain for runs; request for removed input closes ([B8](../B8-inputs-import-fail-request/README.md)) |
| Record-type schema ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) | Schema version in module | Stored records, pinned runs writing the type | Migrate: append migrated records as new lines; door migrates writes from pinned runs before storing |
| Derived-module code ([B4](../B4-output-types-and-derivation/README.md)) | Module code hash | Cached derived values | Key: cache key includes code hash so changes recompute |
| Timeline event type (EE-391) | Event version on each line | Written lines and checkpoints | Upcast: pure `v -> v + 1` upcasters on read; never rewrite lines; pin move refused if any box version lacks a chain; signed snapshots retire old upcasters; a signed snapshot is cut on each explicit release pin move, and periodic snapshots every N events come later only if replay latency warrants it (decided by Torian 2026-12-20) |
| Persisted message schemas ([D4](../D4-durability-cluster-and-workers/README.md)) | Released schema | Waiting messages across deploy | Append-only: new fields optional, none removed or retyped |
| Runtime dependency pin ([D5](../D5-other-effect-modules/README.md)) | Vendored runtime version | Journals, messages, queue items | Replay: pin bump passes live journal replay before rollout |
| Session or installed plugin | Naive platform version | Live session or installed copy | Drain ([D6](../D6-our-harness/README.md), [D7](../D7-what-ships-per-harness/README.md)) |

Owner changes under T8 follow the same migration-act pattern ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)).

### Waits and endings (R1, R3)

1. **Person waits (R1):** A level 1 contract or level 0 end awaiting confirmation is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)); until answered it stays a held draft and processes build against the last confirmed version.
2. **Retirements (R3):** Switching a function off or removing an element is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends)), refused while any pinned run or open request targets it. Stored records remain frozen and readable under their last owner.

## 5. White box

| Aspect | Metamodel and contract binding |
|---|---|
| Purpose | Encoded by the level and contract rules in [metamodel element module](../../../packages/naive/src/functions/metamodel/element.ts) and the kind contracts `B1:element` and `B1:element-slot`. |
| Function | Level 1 contract checking and PCF element validation are realized by [check-pcf-elements](../../../packages/naive/src/checks/check-pcf-elements.ts) and [element-nodes](../../../packages/naive/src/functions/metamodel/element-nodes.ts). |
| Authority | Person-only declaration/confirmation and level 1 proof guards are encoded in [element-slot contract](kinds/element-slot.json) (`B1:element-slot`) and [element-slot kind](../../../packages/naive/src/engine/kinds/element-slot.ts). |
| Behavior | Pure slot transitions and weakest-slot element derivation are encoded in [element-slot kind](../../../packages/naive/src/engine/kinds/element-slot.ts) and [element kind](../../../packages/naive/src/engine/kinds/element.ts); program version hashing starts in [program run](../../../packages/naive/src/engine/program/run.ts) (`versionOf`). |
| Structure | Kind contracts [element](kinds/element.json) (`B1:element`) and [element-slot](kinds/element-slot.json) (`B1:element-slot`); APQC catalog in [pcf-elements](../../../packages/naive/src/functions/metamodel/pcf-elements.ts). |
| Derivation | Weakest-slot rollup in [element kind](../../../packages/naive/src/engine/kinds/element.ts) and level 2 ICOM computation in [metamodel element module](../../../packages/naive/src/functions/metamodel/element.ts). |
| Effects | Hash-chained timeline lines ([run-chain](../../../packages/naive/src/core/run-chain.ts)); run pins and door migration ([version-pin](../../../packages/naive/src/engine/program/version-pin.ts), [door-migration](../../../packages/naive/src/engine/program/door-migration.ts)); timeline versions and upcasters ([upcasters](../../../packages/naive/src/platform/graph/upcasters.ts), [timeline-versions](../../../packages/naive/src/platform/graph/timeline-versions.ts)); the runtime binding in [D1](../D1-the-levels-in-effect/README.md) is not built. |
| Observation | Verified by [element tests](../../../packages/naive/src/functions/metamodel/element-test.ts), [PCF element check tests](../../../packages/naive/src/checks/check-pcf-elements-test.ts), [element kind tests](../../../packages/naive/src/engine/kinds/element-test.ts) and [element-slot kind tests](../../../packages/naive/src/engine/kinds/element-slot-test.ts). |

## 6. Relationships

- **Bound to runtime by:** [D1. The levels in Effect](../D1-the-levels-in-effect/README.md).
- **Refined by metamodel views:** [B2](../B2-the-element-contract-icom/README.md) (ICOM contract), [B4](../B4-output-types-and-derivation/README.md) (output types and derivation), [B5](../B5-needs-amendments-and-the-membership-test/README.md) (needs, amendments, membership test), [B7](../B7-ownership-and-master-records/README.md) (ownership and master records), [B8](../B8-inputs-import-fail-request/README.md) (inputs and requests), [B9](../B9-documents-and-snapshots/README.md) (documents and snapshots), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (wiring and hand-off), [B11](../B11-outcomes-and-cost-metering/README.md) (outcomes and cost), [B14](../B14-operators/README.md) (operators) and [B15](../B15-programs/README.md) (programs, waits, retire).
- **Realized by binding views:** [D2](../D2-element-and-record-type-modules-in-effect/README.md), [D4](../D4-durability-cluster-and-workers/README.md), [D5](../D5-other-effect-modules/README.md), [D6](../D6-our-harness/README.md), [D7](../D7-what-ships-per-harness/README.md).

## 7. Runtime view

### 7.1 Budget schema changes while a run waits on the founder (R5)

Model: [`VersionPin.tla`](models/version-pin/VersionPin.tla). TLC holds `RecordReadable`, `RunVersionLoaded` and `DerivedFresh` on [`vp-design.cfg`](models/version-pin/vp-design.cfg) in 58 distinct states.

1. Finance 9.2.1 runs pinned to program v1 and waits on the founder to confirm a draft budget (person wait).
2. A Naive release splits `budget.limit` into `amount` and `currency` (schema v2) and ships a pure migration; CI refuses breaking schema changes without one.
3. The release loads v2 while keeping v1 loaded (a run is pinned), runs one migration act appending v2 budget lines to the timeline, and records the schema move.
4. The founder confirms the draft; the run resumes under v1 and attempts to store `finance/budget` in v1 shape.
5. The door migrates the write from v1 to v2 before gating and storing it with `basedOn` preserved. Once the run ends and no run pins v1, the retire guard unloads v1.
6. **Failure paths:** [`vp-nomigration.cfg`](models/version-pin/vp-nomigration.cfg) (3 steps) leaves stored v1 records undecodable under v2; [`vp-noupcast.cfg`](models/version-pin/vp-noupcast.cfg) (3 steps) skips door-side write migration so the resumed v1 run writes undecodable v1 bytes after publish; [`vp-noguard.cfg`](models/version-pin/vp-noguard.cfg) (3 steps) unloads v1 under a pinned run; [`vp-nocachekey.cfg`](models/version-pin/vp-nocachekey.cfg) (3 steps) serves stale v1 derived cache entries under v2.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant C as build check
  end
  box Hosted (Naive platform)
    participant R as workflow-run 9.2.1 (pinned v1)
    participant D as door (router and gate)
    participant M as finance master record
    participant T as timeline
  end
  box Outside
    participant F as founder
  end
  Note over R: run: waiting on the founder (DurableDeferred)
  C->>C: budget schema v1 to v2 is breaking; migration shipped, so allowed
  C->>D: release installs: v2 loaded, v1 kept (a run is pinned)
  D->>M: migration act: stored budget rewritten to v2's shape
  D->>T: one entry: budget schema v1 to v2
  F->>D: confirm the draft (signed act)
  D->>R: resume, replay under v1
  R->>D: store finance/budget in v1's shape
  D->>D: migrate the write to v2, then gate
  D->>M: write budget, v2 shape, basedOn kept
  Note over M: section budget: current, v2
  R-->>D: run done; no run pinned to v1
  D->>D: unload v1 (retire guard passes)
  alt the door stores the pinned run's write as is (vp-noupcast)
    D->>M: budget written in v1's shape
    Note over M: v2 readers fail to decode the budget
  end
```

### 7.2 Box pin move with timeline upcasters (EE-391)

Model: [`Upcast.tla`](models/box-upcasters/Upcast.tla) ([README](models/box-upcasters/README.md)). TLC holds on [`Upcast-design.cfg`](models/box-upcasters/Upcast-design.cfg).

1. A Naive release moves the budget event type from v3 to v4 and ships a pure `v3 -> v4` upcaster.
2. The founder submits a signed act to move the box's release pin.
3. The door scans every event version in the box timeline and verifies an unbroken upcaster chain to v4; if any version lacks a chain, the move is refused naming the missing upcaster.
4. The pin move is admitted without touching prior lines; reads of old v3 lines apply the upcaster on the fly while preserving original bytes and hash chains.
5. **Failure paths:** [`Upcast-nocheck.cfg`](models/box-upcasters/Upcast-nocheck.cfg) moves the pin without verifying chains and leaves old lines unreadable; [`Upcast-rewrite.cfg`](models/box-upcasters/Upcast-rewrite.cfg) rewrites old lines and breaks published checkpoints.

```mermaid
sequenceDiagram
  participant F as Founder (outside)
  participant D as Door (Naive platform)
  participant T as Box timeline
  participant R as Reader (Naive platform)
  F->>D: signed act: move the pin to the new release
  D->>T: list every event version in the box
  alt a version has no upcaster chain
    D-->>F: refused, the version and the missing upcaster named
  else every version is chained
    D->>T: admit the pin move; no line rewritten
  end
  R->>T: read an old line
  T->>R: version 3 bytes, upcast to version 4 on read
```

### 7.3 Level 3 element slot moves from hole to verified

Model: [`ElementSlot.tla`](models/element-slot/ElementSlot.tla). TLC holds `DeclaredByPerson`, `ContractByPerson`, `ElementVerifiedOnlyWhenAll` and `ElementHoleWhenAnyAbsent` on [`design.cfg`](models/element-slot/design.cfg) (25 states), [`level1.cfg`](models/element-slot/level1.cfg) (16 states) and [`chart.cfg`](models/element-slot/chart.cfg).

1. The element generator feeds evidence for process 9.2.1's `outputs` slot to the judge, which proposes a value with source (`Hole -> Proposed`); `element 9.2.1` derives `proposed` once no holes remain.
2. An agent's attempt to declare is held for a person; the slot stays `Proposed`.
3. A person declares the value by pull request (`Proposed -> Declared`).
4. The element check runs the structural `producer` proof at level 3 (`Declared -> Verified by proof`); once every slot is verified, `element 9.2.1` derives `verified`.
5. **Failure paths:** [`agentlands.cfg`](models/element-slot/agentlands.cfg) (2 steps) lets an agent's declare land unheld; [`proveproposal.cfg`](models/element-slot/proveproposal.cfg) (3 steps) lets a proof verify an undeclared proposal; [`noguard.cfg`](models/element-slot/noguard.cfg) (3 steps) lets a proof verify a level 1 slot without person confirmation.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant G as element generator
    participant J as judge
    participant A as agent
    participant P as person (author)
    participant C as element checks
  end
  box Graph
    participant S as element-slot 9.2.1/outputs
    participant E as element 9.2.1
  end
  G->>J: evidence for 9.2.1 outputs, with its source
  J->>S: propose (source evidence, p 0.8)
  Note over S: Hole to Proposed
  Note over E: proposed (no hole left, a proposal remains)
  A->>S: declare
  Note over S: held for a person, stays Proposed
  P->>S: declare (pull request merged)
  Note over S: Declared
  C->>S: prove (method producer, level 3)
  Note over S: Verified by a proof
  Note over E: verified when every other slot is verified
  alt a proof may verify a proposal (proveproposal.cfg)
    C->>S: prove while Proposed
    Note over S: verified with no person's choice behind it
  end
  alt an agent's declare is not held (agentlands.cfg)
    A->>S: declare lands
    Note over S: Declared by an agent
  end
  alt no level guard (noguard.cfg)
    C->>S: prove a level 1 slot
    Note over S: the level 1 contract verified without a person
  end
```

## 8. Models

| Model | Design config | Bug configs verified to fail |
|---|---|---|
| [VersionPin](models/version-pin/VersionPin.tla) | `vp-design.cfg` holds (58 states) | `vp-nomigration.cfg` (3 steps), `vp-noupcast.cfg` (3 steps), `vp-noguard.cfg` (3 steps), `vp-nocachekey.cfg` (3 steps) |
| [Upcast](models/box-upcasters/Upcast.tla) | `Upcast-design.cfg` holds | `Upcast-nocheck.cfg`, `Upcast-rewrite.cfg` |
| [ElementSlot](models/element-slot/ElementSlot.tla) | `design.cfg` holds (25 states), `level1.cfg` holds (16 states), `chart.cfg` holds | `agentlands.cfg` (2 steps), `proveproposal.cfg` (3 steps), `noguard.cfg` (3 steps) |

## 9. Quality

- **Static boundary soundness:** Undeclared level 2 inputs/outputs fail statically against level 1 before execution.
- **Immutability of history:** Timeline lines are hash-chained (`chainLine`) and never rewritten; migrations append new lines and upcasters transform on read.
- **Idempotency:** Every level 6 step is evidence-first and idempotent on retry.
- **Runtime independence:** This view stays independent of the Effect platform ([D1](../D1-the-levels-in-effect/README.md)) and fits within the 32 KB view README budget (EE-416).

## 10. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoint (Metamodel) and stakeholder concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): Life cycle stage and verification methods.
- [IDEF0](ref:idef0) (IEEE 1320.1): Parent diagram as boundary of its children; A-0 context and A0 function wiring; ICOM arrow decomposition.
- [APQC PCF](ref:apqc-pcf) 8.0: Verbatim reference taxonomy for levels 1 to 5 (category, process group, process, activity, task).
- [OMG MDA](ref:mda): Platform-independent metamodel (M2) separated from platform-specific bindings ([D1](../D1-the-levels-in-effect/README.md)).

## 11. Decisions

Settled decisions encoded in this view:

- **Torian 2026-12-15 13:45Z:** Level 1 contracts are authored and person-confirmed; level 2 is computed from processes and checked against level 1.
- **Torian 2026-12-15 02:44Z:** Model-generated task/step plans are checked as data against the parent contract before execution; person-only acts stay person-only.
- **Torian 2026-12-15 04:18Z:** Venture holds records and timeline only; router and decision queue belong to the Naive platform.
- **EE-391 (Torian 2026-12-17 09:17Z):** Versioned timeline events and pure `v -> v + 1` upcasters; never rewrite timeline lines; record migrations append new lines.
- **Torian 2026-12-20:** `venture` is reclassified from party to box in the Naive ontology: the company is the party and the venture is the box, with the migration note in [The levels at a glance](#the-levels-at-a-glance).
- **Torian 2026-12-20:** Strategy (APQC 1.0) is the first level 1 function contract to author and person-confirm, because it sits at the root of the Phase 2 roadmap dependency graph.
- **Torian 2026-12-20 (EE-391 snapshots):** Signed snapshots that retire old timeline upcasters are cut on explicit release pin moves first; periodic snapshots every N events are added later only if replay latency warrants it.

Folded out of this view: process-as-program binding moved to [D1](../D1-the-levels-in-effect/README.md); owner placement lives in [B7](../B7-ownership-and-master-records/README.md); documents live in [B9](../B9-documents-and-snapshots/README.md).

## 12. Gap table

The 12 questions are in [the master design gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | The program's version covers its ancestor contracts, and every versioned definition drains, migrates or is keyed ([Versions](#versions-everything-versioned-is-pinned-r5-and-upcasters-ee-391), model [VersionPin](models/version-pin/VersionPin.tla)). |
| 2 | answered | [Context](#3-context) (level 2 is recomputed from its processes and checked against level 1 before anything runs); for run outputs, [B15](../B15-programs/README.md) 8.2 and model [Staleness](../B15-programs/models/staleness/Staleness.tla). |
| 3 | answered | Level 3 tests (repeatable with trigger and end state); [B15](../B15-programs/README.md) 8.3 (three typed triggers, trigger-cycle check) and model [TriggerCycle](../B15-programs/models/trigger-cycle/TriggerCycle.tla); activities open by entry guard ([B15](../B15-programs/README.md) section 5). |
| 4 | answered | [Context](#3-context) (an input level 1 lacks is a static error); at run time [B8](../B8-inputs-import-fail-request/README.md) (`RecordMissing`, one request) and [B15](../B15-programs/README.md) 8.4 rule 4 (each input's answers, EE-543). |
| 5 | answered | [Waits and endings](#waits-and-endings-r1-r3) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla). |
| 6 | answered | Level 6 tests (idempotent on retry, evidence first); [B15](../B15-programs/README.md) 8.4 smaller rules (idempotency key is process plus subject). |
| 7 | answered | Level 5 (checkable done), level 6 allowed pairs, and generated plans (code checks model plan against parent contract); [B15](../B15-programs/README.md) section 5 (exit check) and 8.4 rule 6 (fixtures and evaluation sets). |
| 8 | answered | Level 3 (measured quality, rate, cost) and generated plans (budget); [B15](../B15-programs/README.md) 8.4 rule 7 and [B11](../B11-outcomes-and-cost-metering/README.md) section 5. |
| 9 | answered | Level 6 `communicate` row (person approval or standing approval); [B15](../B15-programs/README.md) 8.4 smaller rules (send holds until person approves); [B4](../B4-output-types-and-derivation/README.md) rule 2 (what leaves is snapshotted). |
| 10 | answered | [B15](../B15-programs/README.md) 8.4 smaller rules (one run per process and subject); [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) rule 1 (concurrent layers from wiring); [B7](../B7-ownership-and-master-records/README.md) section 3 (per-section base check). |
| 11 | answered | [Waits and endings](#waits-and-endings-r1-r3) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla). |
| 12 | answered | Level 1 and 2 tests (one accountable owner role), level 5 (one performer role), level 6 (`decide` is person only); [B15](../B15-programs/README.md) section 1 rule 4; operator layer resolves role to person at decide time ([B14](../B14-operators/README.md)). |

## 13. Open work

Items 1 to 4 are built. The D1 line still open above is in the [not-built ledger](../../debt/not-built/):

1. **Schema migrations (R5, built, PRs #1148, #1178, #1179):** [version-pin](../../../packages/naive/src/engine/program/version-pin.ts), [door-migration](../../../packages/naive/src/engine/program/door-migration.ts) and [schema-catalog-check](../../../packages/naive/src/records/schema-catalog-check.ts) wire door migration, run pins, retire guards and CI schema checks ([door](../../../packages/naive/src/engine/program/door-migration-test.ts), [catalog](../../../packages/naive/src/records/schema-catalog-check-test.ts)).
2. **Timeline event versions, upcasters and signed snapshots (EE-391, EE-482, built, PRs #1150, #1180):** [upcasters](../../../packages/naive/src/platform/graph/upcasters.ts) and [timeline-versions](../../../packages/naive/src/platform/graph/timeline-versions.ts) wire event versions into `appendJournal`, upcasted reads into `timelineOf`, and signed snapshots into `naive box pin move` ([tests](../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)).
3. **Judge-only slot proposals and timeline slot events (built, PR #1145):** [element-slot](../../../packages/naive/src/engine/kinds/element-slot.ts) admits `propose` only from the judge; [element-slot-timeline](../../../packages/naive/src/engine/kinds/element-slot-timeline.ts) appends admitted slot transitions to the timeline ([tests](../../../packages/naive/src/engine/kinds/element-slot-timeline-test.ts)).
4. **Venture ontology fix (EE-480, built, PR #1144):** [ontology.json](../../../packages/naive/src/terms/ontology.json) files `venture` under `box` and adds the `box` noun, following the migration note in [The levels at a glance](#the-levels-at-a-glance) ([tests](../../../packages/naive/src/terms/upper-test.ts)).
5. **First level 1 function contract (EE-481, PRs #1146, #1176):** Strategy (APQC 1.0) is authored in [level-1-contract](../../../packages/naive/src/functions/strategy/level-1-contract.ts); its six contract slots are declared, awaiting the founder's confirm, and only `confirmStrategyContract` by a person moves them on ([tests](../../../packages/naive/src/functions/strategy/level-1-contract-test.ts)).
