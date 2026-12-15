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
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B2](../B2-the-element-contract-icom/README.md) (element contract), [B4](../B4-output-types-and-derivation/README.md) (output types, record-type modules, derivation), [B8](../B8-inputs-import-fail-request/README.md) (import, fail, request), [B3](../B3-theorems-t1-to-t8/README.md) (sealed by checks).

Rule (12-14 06:32Z): no runtime agent-written modules. Ad hoc questions are saved views; new derivations are pull requests to Naive.

## 1. The element declaration

Every element of levels 0 to 5 is a value of the `Element` schema ([`functions/metamodel/element.ts`](../../../packages/naive/src/functions/metamodel/element.ts), EE-336). The declarations are data, not programs. Each function's `pcf/` folder holds one file per process group and one per process, and each process file holds the process with its activities and tasks ([`functions/strategy/pcf/p1-2-1.ts`](../../../packages/naive/src/functions/strategy/pcf/p1-2-1.ts)). `scripts/generate-pcf-elements.ts` wrote the files once from APQC's PCF (EE-337). From then on each file is source, and its holes are filled by pull request.

- The tree has one owner of each edge: a child names its `parent`. No element lists its children.
- APQC's name and definition stay verbatim in `apqc`, as notes that never decide anything.
- Each slot (`outputs`, `output_types`, `inputs`, `controls`, `mechanism`, `trigger`, `conditions`, `purpose`, `arrows`) is a hole, a proposal with its source, a declared value or a verified value (EE-302).
- An input is `{ record_type, place, origin? }` and a mechanism is `{ role, place }`. What the box reaches outside itself is an input or a mechanism with place `outside`; there is no `needs` slot.
- The function element, the level 1 contract, has its own file (`p1-0.ts`) so the generator never rewrites it. Its ICOM slots are verified only by a person.
- `check-pcf-elements` holds one element per PCF element, the words verbatim, the output-type rules, the level 1 contract rules (each process group's inputs and outputs, computed from its processes, fit inside level 1), and the holes per function to a baseline that only shrinks.
- A level 6 step is not a declaration. It is a builder call inside its process's Effect program (part 3).

Our own activities and tasks are added only after the membership test passes ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

## 2. Method, top down

For each function, in this order:

1. Fill the level 1 element's boundary slots: what crosses into and out of the function.
2. Fill the level 2 process groups.
3. Fill the level 3 processes, each with its target outputs table ([C2.1](../C2-1-strategy-apqc-1-0/README.md) is the first).
4. Write each process's Effect program, with its activities and tasks as steps.
5. Write step prompts, only for generate and judge steps.

A function is sealed when `tsc` and the checks for T1 to T8 pass. Strategy is the pilot. After it, the other 12 run in parallel, and the dependency order (strategy, then finance, then products) decides which reviews come first.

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

A missing `stakeholder-profile` fails with `RecordMissing` and raises one request to 1.2.8 ([B8](../B8-inputs-import-fail-request/README.md)). (confirmed by Torian 04:43Z) Mission and values are person-only, so the person steps raise decision cards and an agent never writes them.


<!-- moved from B4 (fold, confirmed 04:18Z) -->
## How a derived record imports its sources

A derived record module imports its sources with `import x from "record:<route>"`. The graph reads the edge statically from the module. Not built: the `record:` import resolver.

## Record-type modules and output types (moved from B4, 04:18Z)

A record type module is an Effect Schema module and is canonical; its `*.schema.json` is generated from it (`Schema.toJsonSchemaDocument`), and `--check` fails when a generated file is stale, so outside readers (Ajv, `validate.ts` today) keep their files (12-14 07:18Z flip). The output types of [B4](../B4-output-types-and-derivation/README.md) are written as, sketch, not built:

```ts
declare const store:   <T>(route: Route) => (value: T) => Effect<Stored<T>, GateRefused>
declare const compute: <I, T>(fn: (inputs: I) => T) => (inputs: I) => Computed<T>      // pure, code only
declare const compile: <K extends CompileKind, T>(rule: K) => (items: readonly Ref[]) => Effect<Compiled<K, T>>
```

Re-derivation on write is `effect/reactivity` within one process, and a timeline event across processes ([D5](../D5-other-effect-modules/README.md)).

## Importing a record (moved from B8, 04:18Z)

The import is an Effect, and its key is typed by the element's declared `inputs`: a program can import only a record its declaration lists, and a check fails a declared input the program never reads (Torian, 2026-12-15 13:45Z, EE-338). When the record is missing it fails with a tagged error:

```ts
const budget = yield* importRecord("finance/budget")
class RecordMissing extends Schema.TaggedError<RecordMissing>()("RecordMissing", {
  type: Schema.String,        // finance/budget
  owner: Schema.String,       // the owning element and its role
  missing: Schema.Array(Ref), // what blocks the owner; empty means the owner is ready
}) {}
```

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

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for element and record-type modules as code.

| # | State | Answer |
|---|---|---|
| 1 | answered | a record-type module carries a version and a breaking change ships a checked migration; pinned runs decode with their own version ([Record-type versions and migrations](#record-type-versions-and-migrations-r4-r5), model [VersionPin](../models/version-pin/VersionPin.tla)) |
| 2 | answered | `importRecord` returns the version and `store` writes `basedOn` from what the step read ([Record-type versions and migrations](#record-type-versions-and-migrations-r4-r5)) |
| 3 | open | not built: the `trigger` slot is not typed as B15 8.3's three triggers, and `check-pcf-elements` does not run the trigger-cycle check |
| 4 | open | not built: an input slot has no required or optional flag, so an optional input cannot lower the output's grade |
| 5 | open | not built: `step.person` declares no reminder or escalation deadline |
| 6 | open | not built: a second `RecordMissing` for the same record is not bound to one request by act id |
| 7 | open | not built: the checks that enforce T1 to T7 are not named |
| 8 | open | not built: the step builders carry no budget check before a model call |
| 9 | answered | there is no send builder here; a send is a level 6 `Activity` that leaves only as a `Send` on the `Business` entity ([D1](../D1-the-levels-in-effect/README.md#how-each-level-runs-in-effect-agreed-0300z)) |
| 10 | answered | a process group owns its master record and provides its only write handle ([3. Level 3 processes in code](#3-level-3-processes-in-code), [B7](../B7-ownership-and-master-records/README.md)) |
| 11 | open | not built: retiring an element declaration or a record-type module while records, requests or runs reference it |
| 12 | answered | level 1 slots are verified only by a person, and person-only records raise decision cards ([1. The element declaration](#1-the-element-declaration), [3. Level 3 processes in code](#3-level-3-processes-in-code)) |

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
| 7 | answered | the rule is pure and broken on copies in [element-test.ts](../../../packages/naive/src/engine/kinds/element-test.ts); a wrong slot value is caught at the slot ([ElementSlot.tla](../models/element-slot/ElementSlot.tla)) |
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
| 2 | answered | a structural proof that stops holding moves `verified` back to `declared`, and never takes back a person's confirmation (the `proved` guard, [element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts), [ElementSlot.tla](../models/element-slot/ElementSlot.tla)) |
| 3 | answered | only an act starts it: anyone proposes with a source, a person declares ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)); it never moves by itself |
| 4 | answered | a missing value is the `absent` state, and a proposal without a source is refused (the `sourced` guard, [element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 5 | open | a deadline on a declaration held for a person is not built; the escalation it would use is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | every move lands in the same state when repeated, and `clear` on `absent` is `same` ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 7 | answered | a proposal never lands over a declared or verified value, and a proof never verifies a proposal or a level 1 slot ([ElementSlot.tla](../models/element-slot/ElementSlot.tla): each guard off breaks an invariant) |
| 8 | answered | a move calls nothing; a model's proposal is paid from its run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | not applicable | a slot is part of a declaration in the repository; nothing leaves the box |
| 10 | answered | the door admits one act at a time per business ([B12](../B12-authority-and-threat-model/README.md) section 3), and a declare over a proposal or another declaration replaces it |
| 11 | answered | `clear` returns a slot to `absent`; nothing absorbs, so a value can always change by pull request ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |
| 12 | answered | anyone proposes; a person declares, confirms and clears; the evidence reader alone proves or observes a failed proof; an agent's declare is held and its confirm refused ([element-slot.ts](../../../packages/naive/src/engine/kinds/element-slot.ts)) |

## Folded out of this view
- 2026-12-15 review (EE-338): `importRecord` is typed by the declared `inputs`, so the declaration is the one owner of what an element reads. `RecordMissing.ready` is removed: it repeated `missing` being empty.
- 2026-12-15 review: part 2 "The element module" (one module per element, `element({... children })`, path `functions/finance/9.2/9.2.1.ts`) replaced by the element declaration as main has it (EE-336, EE-337): data, one file per process, `parent` edges, slots with holes and proposals. The 1.2 `element({...})` sketch with `children`, `owns` and `wiring` removed for the same reason.
- 2026-12-15 review: part 6 "What this binding changes in the code" (counts measured at c45ceaf) moved to [assessments](../outside-the-design/assessments.md), because a view holds no measurements. Parts renumbered 1 to 3.
- Added the "Binds" line and the 06:32Z rule (no runtime agent-written modules).
- "owns its folder" and the comment "folder strategy/business-strategy/" replaced by the process group's master record (section 20, [B7](../B7-ownership-and-master-records/README.md)).
- The stakeholder-profile writer in the pilot conflicts with C3's owner (confirmed 04:32Z); marked confirmed by Torian 04:43Z, settled in the C2.1 re-derivation.
- Section 13's "What changes in the code (for the build plan, not now)" kept as this binding's code changes, marked not built with the measurement commit.
- Added from B4 (confirmed 04:18Z): Effect Schema canonical with JSON Schema generated, and the `store`/`compute`/`compile` signatures. Added from B8: `importRecord` and `RecordMissing`.
- Section numbers replaced by view links.
