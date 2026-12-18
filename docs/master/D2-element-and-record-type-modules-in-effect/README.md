# D2 Element and record-type modules in Effect

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect@4.2.1) and TypeScript |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | demonstration (spike) |
| Evidence | spike-record-modules/RESULTS.md |
| Encoded as schema | yes: `Element` ([`element.ts`](../../../packages/naive/src/functions/metamodel/element.ts)) |
| Implemented | partly: element declarations for levels 0 to 5 ([`functions/metamodel/`](../../../packages/naive/src/functions/metamodel/README.md), EE-336, EE-337); no process programs, record-type modules or `importRecord` |
| Sources | 16 2. The element module; 16 3. Method, top down; 13 6. What changes in the code (for the build plan, not now); 19 5. Level 2 and level 3 in code |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z; complete-spec shape added 2026-12-17, not yet verified |

**Binds:** [B2](../B2-the-element-contract-icom/README.md) (element contract), [B4](../B4-output-types-and-derivation/README.md) (output types, record-type modules, derivation), [B8](../B8-inputs-import-fail-request/README.md) (import, fail, request), [B3](../B3-theorems-t1-to-t8/README.md) (sealed by checks).

Rule (12-14 06:32Z): no runtime agent-written modules. Ad hoc questions are saved views; new derivations are pull requests to Naive.

## Stakeholders and concerns

This view binds the element contract, the output types and the import rule to TypeScript and Effect: the Element schema and its declarations, the level 3 program module, the record-type modules and `importRecord`.

| Stakeholder | Concern |
|---|---|
| Builders of Naive (Claude threads, Cursor, Hermes) | One place to read what a declaration, a program module and a record-type module look like in code, and which check seals each. |
| Authors of the function views | Where each function's declarations live and the order a function is filled in (part 2). |
| The founder and the people of a business | That a missing record becomes one request to its owner, never a silent gap, and that person-only records are written only by person steps. |
| Auditors | That a run decodes every record with the schema version it is pinned to, and every output names the versions it read. |

## Context

The entity of interest is the code that encodes elements and record types. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| The element contract and the output types views | The metamodel | The shapes this view encodes. |
| APQC's framework | Outside, reference data | The generator wrote each declaration once from it; from then on the file is source. |
| The checks | The repository | `check-pcf-elements` and `check-programs` hold the declarations and programs to the theorems. |
| The programs and their runs | The Naive platform's engine | Programs import records through `importRecord` and write through `store`. |
| The door and the store | The Naive platform | Every write and every request a miss raises. |
| The vendored Effect source | The tools zone | Schema, Workflow and Activity, at the pinned version. |

```mermaid
flowchart LR
  APQC[APQC PCF] -- generated once --> DEC[Element declarations, pcf folders]
  EL[Element schema] --> DEC
  DEC --> CHK[check-pcf-elements, check-programs]
  DEC --> PRG[Level 3 program modules]
  RTM[Record-type modules: Effect Schema] -- generates --> JS[JSON Schema files]
  PRG -- importRecord --> ST[Store, through the door]
  PRG -- store --> ST
  ST -- RecordMissing --> RQ[Request to the owning element]
  EFF[Vendored Effect: Schema, Workflow, Activity] --> EL
  EFF --> PRG
```

## Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The purpose slot in code, a hole until a person or a proposal fills it. | None: goals are the Decisions view's records. |
| Function | The Element schema and one declaration per PCF element, one file per process group and process (part 1); one program module per level 3 process (part 3). | The element tree: `B1:element`. |
| Authority | Level 1 slots verified only by a person; person-only records written only by person steps; no runtime agent-written modules. | Every write is an act at the door: `B12:permission`. |
| Behavior | A slot's states read back from its tag; a run decodes with the schema version it is pinned to. | The slot's lifecycle: `B1:element-slot`. A program runs as a run: `B15:workflow-run`. |
| Structure | Record-type modules as canonical Effect Schema, with JSON Schema generated from them (record-type modules part). | None. |
| Derivation | A derived record imports its sources with `record:` imports, re-derived on write (not built). | None. |
| Effects | `importRecord` as a memoized Activity returning the value with its version, failing with `RecordMissing`; `store` taking `basedOn` (importing a record part). | A miss raises one request per record type and owner: `B8:request`. A write lands on a route: `B7:route`. |
| Observation | Each import and store is a step of the run's trace with the record version it read or wrote. | None: the trace is the run's. |

## White box

How the binding meets each face, one row per aspect. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | The `purpose` slot of the Element schema. Binding: [element.ts](../../../packages/naive/src/functions/metamodel/element.ts). |
| Function | The declarations generated once and held by the check. Binding: [pcf-elements.ts](../../../packages/naive/src/functions/metamodel/pcf-elements.ts). |
| Authority | A program reads and writes only its process's inputs and outputs. Binding: [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts). |
| Behavior | Slot nodes put on the graph from the declarations. Binding: [element-nodes.ts](../../../packages/naive/src/functions/metamodel/element-nodes.ts). |
| Structure | Record-type modules in Effect Schema. Binding: the vendored [Schema.ts](../../../tools/repos/effect/packages/effect/src/Schema.ts). |
| Derivation | Binding: none: the `record:` import resolver is not built; today derived records are written by their programs. |
| Effects | `importRecord` is a level 6 Activity of a durable run. Binding: the vendored [Activity.ts](../../../tools/repos/effect/packages/effect/src/workflow/Activity.ts). |
| Observation | Binding: none: this view adds no trace of its own; each step is traced by its run. |

## 1. The element declaration

Every element of levels 0 to 5 is a value of the `Element` schema ([`functions/metamodel/element.ts`](../../../packages/naive/src/functions/metamodel/element.ts), EE-336). The declarations are data, not programs. Each function's `pcf/` folder holds one file per process group and one per process, and each process file holds the process with its activities and tasks ([`functions/strategy/pcf/p1-2-1.ts`](../../../packages/naive/src/functions/strategy/pcf/p1-2-1.ts)). `packages/naive/importers/generate-pcf-elements.ts` wrote the files once from APQC's PCF (EE-337). From then on each file is source, and its holes are filled by pull request.

- The tree has one owner of each edge: a child names its `parent`. No element lists its children.
- APQC's name and definition stay verbatim in `apqc`, as notes that never decide anything.
- Each slot (`outputs`, `output_types`, `inputs`, `controls`, `mechanism`, `trigger`, `conditions`, `purpose`, `arrows`) is a hole, a proposal with its source, a declared value or a verified value (EE-302).
- An input is `{ record_type, place, origin? }` and a mechanism is `{ role, place }`. An input also says whether it is required ([B15](../B15-programs/README.md) 8.4 rule 4): a missing required input fails with `RecordMissing`, and a missing optional one makes `importRecord` return `Option.none`, so the output's grade drops one level with the input named. The `required` flag is not built in `element.ts`. What the box reaches outside itself is an input or a mechanism with place `outside`; there is no `needs` slot.
- The function element, the level 1 contract, has its own file (`p1-0.ts`) so the generator never rewrites it. Its ICOM slots are verified only by a person.
- `check-pcf-elements` holds one element per PCF element, the words verbatim, the output-type rules, the level 1 contract rules (each process group's inputs and outputs, computed from its processes, fit inside level 1), and the holes per function to a baseline that only shrinks.
- The `trigger` slot is one of the three typed triggers of [B15](../B15-programs/README.md) 8.3: a request, a schedule (a `Cron` value) or a record state (record type and named state). The check that refuses cycles among record-state triggers builds an Effect `Graph` and fails on `Graph.isAcyclic` false ([D1](../D1-the-levels-in-effect/README.md), Bounds); the typed slot and that check are not built.
- A level 6 step is not a declaration. It is a builder call inside its process's Effect program (part 3).

Our own activities and tasks are added only after the membership test passes ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

## 2. Method, top down

For each function, in this order:

1. Fill the level 1 element's boundary slots: what crosses into and out of the function.
2. Fill the level 2 process groups.
3. Fill the level 3 processes, each with its target outputs table ([C2.1](../C2-1-strategy-apqc-1-0/README.md) is the first).
4. Write each process's Effect program, with its activities and tasks as steps.
5. Write step prompts, only for generate and judge steps.

A function is sealed when `tsc` and the checks for T1 to T8 pass ([B3](../B3-theorems-t1-to-t8/README.md)):

| Theorem | Check |
|---|---|
| T1 Sandbox, T2 Tunnel, T3 Coverage | [`check-pcf-elements`](../../../packages/naive/src/checks/check-pcf-elements.ts) (each process group's ICOM, computed from its processes, fits inside level 1) and [`check-programs`](../../../packages/naive/src/checks/check-programs.ts) (a program reads and writes only its process's inputs and outputs). The same rules at every level, as Lean cases generated from the tree the way `ElementCases.lean` is, are not built |
| T4 Controls inherit | not built: a check that each child carries its parent's controls |
| T5 One owner | a corollary of T8, so it is checked by recomputing each record type's owner by T8; the recompute check is not built |
| T6 Membership | an admission rule, not a check: the membership test's code steps and judge, and a person's call ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) |
| T7 Outside | [`check-authority`](../../../packages/naive/src/checks/check-authority.ts) (one authority point: every write is admitted at the door) |
| T8 Placement | [`Placement.lean`](../B3-theorems-t1-to-t8/models/placement/Placement.lean) |

Strategy is the pilot. After it, the other 12 run in parallel, and the dependency order (strategy, then finance, then products) decides which reviews come first.

## 3. Level 3 processes in code

A process group owns its master record ([B7](../B7-ownership-and-master-records/README.md)), and its children are wired by their `arrows` slots. A level 3 process gets one Effect program, in a module beside its declaration that names the declaration by id. The program imports only what its parent hands it. Shape only, not built:

```ts
// functions/strategy/programs/1.2.1.ts (shape only, not built; declaration e1_2_1 in pcf/p1-2-1.ts)
export const program = Effect.fn("strategy/1.2.1")(function* () {
  const problem  = yield* importRecord("strategy/validation-problem")   // handed by 1.2
  const customer = yield* importRecord("strategy/stakeholder-profile")  // wired from 1.2.8
  const draft    = yield* step.generate("define-current-business", { problem, customer })
  const mission  = yield* step.person("formulate-mission", { draft, writes: "strategy/mission" })
  const values   = yield* step.person("define-values", { writes: "strategy/values" })   // the added activity
  return { mission, values }
})
```

A missing `stakeholder-profile` fails with `RecordMissing` and raises one request to 1.2.8 ([B8](../B8-inputs-import-fail-request/README.md)). (confirmed by Torian 04:43Z) Mission and values are person-only, so the person steps raise decision cards and an agent never writes them. `step.generate`, `step.judge` and every worker or outside-call step call the budget service before they spend, and fail with `BudgetExceeded` instead of calling ([D1](../D1-the-levels-in-effect/README.md), Bounds).


<!-- moved from B4 (fold, confirmed 04:18Z) -->
## How a derived record imports its sources

A derived record module imports its sources with `import x from "record:<route>"`. The graph reads the edge statically from the module. Not built: the `record:` import resolver.

The `record:` imports form a graph that must have no cycle, because `reactivity` re-derives along it and a cycle would feed itself; the one cycle check of [D1](../D1-the-levels-in-effect/README.md) (Bounds) covers it.

## Record-type modules and output types (moved from B4, 04:18Z)

A record type module is an Effect Schema module and is canonical; its `*.schema.json` is generated from it (`Schema.toJsonSchemaDocument`), and `--check` fails when a generated file is stale, so outside readers (Ajv, `validate.ts` today) keep their files (12-14 07:18Z flip). The output types of [B4](../B4-output-types-and-derivation/README.md) are written as, sketch, not built:

```ts
declare const store:   <T>(route: Route) => (value: T, basedOn: readonly RecordVersion[]) => Effect<Stored<T>, GateRefused>
declare const compute: <I, T>(fn: (inputs: I) => T) => (inputs: I) => Computed<T>      // pure, code only
declare const compile: <K extends CompileKind, T>(rule: K) => (items: readonly Ref[]) => Effect<Compiled<K, T>>
```

Re-derivation on write is `effect/reactivity` within one process, and a timeline event across processes ([D5](../D5-other-effect-modules/README.md)).

Not built (owner F-master): record types taken from the record type modules in place of `record-types.ts`, a `Ref<T>` for each reference field with the door refusing a dangling one, and a workflow's reads derived from its imports where a derivation exists.

## Importing a record (moved from B8, 04:18Z)

The import is an Effect, and its key is typed by the element's declared `inputs`: a program can import only a record its declaration lists, and a check fails a declared input the program never reads (Torian, 2026-12-15 13:45Z, EE-338). When the record is missing it fails with a tagged error:

```ts
const budget = yield* importRecord("finance/budget")   // Versioned<Budget>: the value and its record version
class RecordMissing extends Schema.TaggedError<RecordMissing>()("RecordMissing", {
  type: Schema.String,        // finance/budget
  owner: Schema.String,       // the owning element and its role
  missing: Schema.Array(Ref), // what blocks the owner; empty means the owner is ready
}) {}
```

`importRecord` is a level 6 `Activity`, memoized by run and step, and returns `Versioned<T>`: the value with the record version it read. A replay reads the version the run first read, and `store` takes the versions the step read, so `basedOn` ([B15](../B15-programs/README.md) 8.2) is written by code ([D1](../D1-the-levels-in-effect/README.md), level 6 row).

The request a `RecordMissing` raises is written through the door with an act id derived from the record type and the owning element, so a second miss, from this run or another, joins the open request instead of raising a second one ([B8](../B8-inputs-import-fail-request/README.md); [ImportRequest.tla](../B8-inputs-import-fail-request/models/import-request/ImportRequest.tla), whose `NoDedupe` config breaks without it).

When a harness's model meets this failure, it is returned as typed data on the tool result ([D3](../D3-models-and-ai/README.md)).

## Record-type versions and migrations (R4, R5)

The rules are in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5) and [B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4). In the modules, sketch, not built:

- A record-type module exports its schema version beside its schema. A breaking change raises the version and exports a migration from the previous version: a pure `Schema` transformation that decodes the old shape and encodes the new one.
- The build check classifies each schema change against main. A breaking change without a migration fails. With one, the check decodes every recorded fixture of the old shape through the migration and the new schema, and fails on the first that does not decode.
- `importRecord` returns the value with its record version, and `store` takes the versions the step read, so `basedOn` is written by code ([B15 8.2](../B15-programs/README.md#82-an-output-records-the-input-versions-it-was-computed-from)).
- A run decodes with the schema of the program version it is pinned to. The door migrates its writes to the current version before the gate ([D1](../D1-the-levels-in-effect/README.md#versions-and-owner-changes-in-effect-r4-r5)).
- A derived record's cache key holds the hash of its module's code as well as its sources' versions, so a code change recomputes it.
- When T8 moves a record type's owner, the generator moves the type's line in the owner's master record module, and the same pull request carries the placement migration.

```ts
// sketch, not built
declare const importRecord: <K extends DeclaredInput>(key: K) => Effect<Versioned<RecordOf<K>>, RecordMissing>
declare const store: <T>(route: Route, read: readonly Version[]) => (value: T) => Effect<Stored<T>, GateRefused>
type RecordTypeModule<T, Prev> = { schema: Schema<T>; version: number; migrate?: Schema<T, Prev> }
```

## Runtime view: a program imports a record that is missing, twice

The trigger is two runs of Strategy's 1.2.1 starting while Strategy's stakeholder profile, which 1.2.8 owns, has no record yet. This walks [ImportRequest](../B8-inputs-import-fail-request/models/import-request/ImportRequest.tla): Design holds, and NoDedupe breaks when the request key is left out.

```mermaid
sequenceDiagram
  participant R1 as Run A of 1.2.1 (workflow-run: running)
  participant R2 as Run B of 1.2.1 (workflow-run: running)
  participant D as Door
  participant Q as Request to 1.2.8 (request)
  participant O as 1.2.8's role holder (a person)
  R1->>D: importRecord strategy/stakeholder-profile
  D-->>R1: RecordMissing (owner 1.2.8)
  R1->>D: raise request, act id from record type and owner
  D->>Q: absent to open
  R2->>D: importRecord strategy/stakeholder-profile
  D-->>R2: RecordMissing
  R2->>D: raise request, same act id
  D->>Q: open, joined (no second request)
  O->>D: write the stakeholder profile (signed act)
  D->>Q: open to answered
  D-->>R1: resume: the record and its version
  D-->>R2: resume: the record and its version
```

| Step | Where it runs | Node and state | Reads and writes |
|---|---|---|---|
| Import fails | The run's Activity, the Naive platform | run A, running | reads the store; nothing written |
| Raise | The door | the request, absent to open | writes the request |
| Second miss | The door | the request, open (joined) | no new request |
| Answer | The door, a person's act | the request, open to answered; the route of the profile, live | writes the profile |
| Resume | The durable engine | both runs, running | each reads the record with its version, kept as `basedOn` |

Person decisions: 1.2.8's role holder writes the profile; an agent's draft of it is held for that person. Failure path: without the act id (ImportRequest NoDedupe) the second miss raises a second request, so the owner is asked twice for one record. End state: one request answered, both runs resumed with the same record version.

## Gap table for the `element` kind

The 12 questions of the [gap table](../README.md#gap-table) for `element/<id>`, the derived kind built by #606 (B3). Its state is the weakest of its slots, read on every read and stored nowhere.

| # | State | Answer |
|---|---|---|
| 1 | answered | derived on every read from its slot nodes, so a changed declaration is read at once ([element.ts](../../../packages/naive/src/engine/kinds/element.ts)) |
| 2 | answered | it reads only its slot nodes over `contains` edges, and a slot's change changes it on the next read ([element.ts](../../../packages/naive/src/engine/kinds/element.ts)) |
| 3 | not applicable | a derived kind is never started; it has no events, so it cannot start itself |
| 4 | answered | an absent slot, or no slot nodes at all, reads `hole` ([element.ts](../../../packages/naive/src/engine/kinds/element.ts)) |
| 5 | not applicable | no person acts on an element; the person steps are on its slots (the `element-slot` table, row 5) |
| 6 | not applicable | it has no events, so nothing can arrive twice |
| 7 | answered | the rule is pure and broken on copies in [element-test.ts](../../../packages/naive/src/engine/kinds/element-test.ts); a wrong slot value is caught at the slot ([ElementSlot.tla](../B1-levels-0-to-6/models/element-slot/ElementSlot.tla)) |
| 8 | answered | one read covers at most its eleven slot nodes and nothing else ([element.ts](../../../packages/naive/src/engine/kinds/element.ts)) |
| 9 | not applicable | a derived state never leaves the box |
| 10 | not applicable | it writes nothing, and one node exists per element id |
| 11 | open | retiring an element on the machine is not built: its running state (started, operating, retired) stays in `engine/element-state.ts`, listed as `graph:element` in graph-coverage.json |
| 12 | answered | no one acts on an element; every change is an act on one slot ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |

## Gap table for the `element-slot` kind

The 12 questions for `element-slot/<element id>/<slot>`, built by #606 (B3), with its TLC model.

| # | State | Answer |
|---|---|---|
| 1 | answered | the declaration is the source and changes by pull request; a slot's state is read back from its tag ([element-nodes.ts](../../../packages/naive/src/functions/metamodel/element-nodes.ts)) |
| 2 | answered | a structural proof that stops holding moves `verified` back to `declared`, and never takes back a person's confirmation (the `proved` guard, [element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts), [ElementSlot.tla](../B1-levels-0-to-6/models/element-slot/ElementSlot.tla)) |
| 3 | answered | only an act starts it: anyone proposes with a source, a person declares ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)); it never moves by itself |
| 4 | answered | a missing value is the `absent` state, and a proposal without a source is refused (the `sourced` guard, [element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 5 | open | a deadline on a declaration held for a person is not built; the escalation it would use is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | every move lands in the same state when repeated, and `clear` on `absent` is `same` ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 7 | answered | a proposal never lands over a declared or verified value, and a proof never verifies a proposal or a level 1 slot ([ElementSlot.tla](../B1-levels-0-to-6/models/element-slot/ElementSlot.tla): each guard off breaks an invariant) |
| 8 | answered | a move calls nothing; a model's proposal is paid from its run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | not applicable | a slot is part of a declaration in the repository; nothing leaves the box |
| 10 | answered | the door admits one act at a time per business ([B12](../B12-authority-and-threat-model/README.md) section 3), and a declare over a proposal or another declaration replaces it |
| 11 | answered | `clear` returns a slot to `absent`; nothing absorbs, so a value can always change by pull request ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 12 | answered | anyone proposes; a person declares, confirms and clears; the evidence reader alone proves or observes a failed proof; an agent's declare is held and its confirm refused ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |

## Relationships

| View | Relationship |
|---|---|
| The element contract view | The contract this view encodes as the Element schema. |
| The output types view | The output types `store`, `compute` and `compile` encode. |
| The inputs and requests view | The import rule and the request a miss raises. |
| The theorems view | The checks that seal a function. |
| The programs view | The program module and the run it runs as. |
| The levels in Effect view | The one cycle check and the budget service the step builders call. |
| The ownership view | The master record a process group owns, and the route a write lands on. |

## Models

| Model | What it checks | Result |
|---|---|---|
| [import-request](../B8-inputs-import-fail-request/models/import-request/ImportRequest.tla) | One request per missing record type and owner; person records only from persons | Design holds; NoDedupe, NoLock, Cycle and AgentProducesPersonRecord break |
| [version-pin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | A run decodes with its pinned version | as its README says |
| [element-slot](../B1-levels-0-to-6/models/element-slot/ElementSlot.tla) | A slot's lifecycle | as its README says |
| [placement](../B3-theorems-t1-to-t8/models/placement/Placement.lean) | T8: a record type's owner is the lowest common ancestor of its writers | proved |

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Coverage | One declaration per PCF element, words verbatim. | `check-pcf-elements` (built). |
| Containment | A program reads and writes only its process's slots. | `check-programs` (built). |
| Completeness | The holes per function only shrink. | The holes baseline (built). |
| Replay safety | A run decodes with its pinned schema version. | VersionPin holds; record-type versions are not built. |
| Effect foundation | Every module here that does I/O is an Effect program. | `check-effect-foundation` against its baseline (built). |

## Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): this is a binding view of the master design.
- [APQC PCF](ref:apqc-pcf): the declarations keep APQC's numbers and verbatim words.
- [IDEF0](ref:idef0): the slots the Element schema encodes.
- [JSON Schema](ref:json-schema): generated from the record-type modules for outside readers.
- [TLA+](ref:tla-plus) for the models; [arc42](ref:arc42) section 6 for the runtime view.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-125 | Effect is the foundation. | `check-effect-foundation` |
| EE-336 | Every element is an Element in Effect Schema. | the element tests |
| EE-337 | Every PCF element is an Element in code, one module per process. | `check-pcf-elements` |
| EE-338 | Imports are typed by the declared inputs. | not built |
| EE-348 | Each kind's build contract, here element and element-slot. | `check-design-docs` contract gates |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view (the element and record-type modules). The kinds have their own tables above.

| # | State | Answer |
|---|---|---|
| 1 | answered | a record-type module carries a version and a breaking change ships a checked migration; pinned runs decode with their own version ([Record-type versions and migrations](#record-type-versions-and-migrations-r4-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | `importRecord` returns the value with its record version and `store` takes `basedOn` ([Importing a record](#importing-a-record-moved-from-b8-0418z)) |
| 3 | answered | the `trigger` slot is one of three typed triggers, and record-state cycles are refused by `Graph.isAcyclic` ([part 1](#1-the-element-declaration)) |
| 4 | answered | a missing required input fails with `RecordMissing`; a missing optional one lowers the grade ([part 1](#1-the-element-declaration), [Importing a record](#importing-a-record-moved-from-b8-0418z)) |
| 5 | answered | `step.person` raises a decision card ([part 3](#3-level-3-processes-in-code)) and is a person step with a deadline, a reminder and a delegate ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla)) |
| 6 | answered | the request a `RecordMissing` raises is keyed by record type and owning element, so a second miss joins it ([Importing a record](#importing-a-record-moved-from-b8-0418z), [ImportRequest.tla](../B8-inputs-import-fail-request/models/import-request/ImportRequest.tla)) |
| 7 | answered | the check for each of T1 to T8 is named ([part 2](#2-method-top-down)); a declaration is held by `check-pcf-elements` ([part 1](#1-the-element-declaration)) |
| 8 | answered | the step builders that spend call the budget service first ([part 3](#3-level-3-processes-in-code), [D1](../D1-the-levels-in-effect/README.md) Bounds) |
| 9 | answered | there is no send builder; a send is an `Activity` that leaves only as a `Send` on the `Business` entity and holds for a person ([D4](../D4-durability-cluster-and-workers/README.md) section 1) |
| 10 | answered | a process group provides the only write handle to its master record ([part 3](#3-level-3-processes-in-code), [B7](../B7-ownership-and-master-records/README.md)); one run per process and subject ([B15](../B15-programs/README.md) 8.4) |
| 11 | answered | retiring an element or record-type module is the one retire act, refused while records, requests or pinned runs reference it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | level 1 slots are verified only by a person ([part 1](#1-the-element-declaration)); person-only records are written only by person steps ([part 3](#3-level-3-processes-in-code)); no runtime agent-written modules (rule above) |

## Open work

- Program modules for level 3 processes, `importRecord`, `store` and the step builders (part 3). Not built; owner F-master.
- Record types taken from the record-type modules, their versions and migrations, and the `record:` import resolver. Not built; owner F-master.
- The input's `required` flag and the typed `trigger` slot in the Element schema (part 1). Not built; owner F-master.

## Folded out of this view
- 2026-12-15 gap rules (R6, R7, R8) and local fixes: `importRecord` returns `Versioned<T>` and `store` takes `basedOn`; the input's `required` flag and the typed `trigger` slot; the T1 to T8 check table; request dedupe by record type and owning element; the budget check in the step builders; derived imports in the one cycle check.
- 2026-12-15 review (EE-338): `importRecord` is typed by the declared `inputs`, so the declaration is the one owner of what an element reads. `RecordMissing.ready` is removed: it repeated `missing` being empty.
- 2026-12-15 review: part 2 "The element module" (one module per element, `element({... children })`, path `functions/finance/9.2/9.2.1.ts`) replaced by the element declaration as main has it (EE-336, EE-337): data, one file per process, `parent` edges, slots with holes and proposals. The 1.2 `element({...})` sketch with `children`, `owns` and `wiring` removed for the same reason.
- 2026-12-15 review: part 6 "What this binding changes in the code" (counts measured at c45ceaf) was dropped, because a view holds no measurements; its code changes not already in this view are its not-built line in the record-type modules part. Parts renumbered 1 to 3.
- Added the "Binds" line and the 06:32Z rule (no runtime agent-written modules).
- "owns its folder" and the comment "folder strategy/business-strategy/" replaced by the process group's master record (section 20, [B7](../B7-ownership-and-master-records/README.md)).
- The stakeholder-profile writer in the pilot conflicts with C3's owner (confirmed 04:32Z); marked confirmed by Torian 04:43Z, settled in the C2.1 re-derivation.
- Section 13's "What changes in the code (for the build plan, not now)" kept as this binding's code changes, marked not built with the measurement commit.
- Added from B4 (confirmed 04:18Z): Effect Schema canonical with JSON Schema generated, and the `store`/`compute`/`compile` signatures. Added from B8: `importRecord` and `RecordMissing`.
- Section numbers replaced by view links.
