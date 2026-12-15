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
