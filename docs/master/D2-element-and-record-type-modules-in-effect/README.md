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
| Encoded as schema | no |
| Implemented | no |
| Sources | 16 2. The element module; 16 3. Method, top down; 13 6. What changes in the code (for the build plan, not now); 19 5. Level 2 and level 3 in code |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B2](../B2-the-element-contract-icom/README.md) (element contract), [B4](../B4-output-types-and-derivation/README.md) (output types, record-type modules, derivation), [B8](../B8-inputs-import-fail-request/README.md) (import, fail, request), [B3](../B3-theorems-t1-to-t8/README.md) (sealed by checks).

Rule (12-14 06:32Z): no runtime agent-written modules. Ad hoc questions are saved views; new derivations are pull requests to Naive.

## 2. The element module

Every APQC element, from level 1 to level 5, becomes one TypeScript module. A level 6 step is a builder call inside its parent's Effect program. Shape only, not built:

```ts
// functions/finance/9.2/9.2.1.ts
export default element({
  id: "9.2.1",
  inputs:   [importRef("strategy/goal"), importRef("finance/budget")], // record types it reads or derives
  controls: [importRef("governance/decision-rights")],                 // records that govern it
  outputs:  ["finance/budget-line"],                                    // record types it writes; T8 places them
  mechanism:{ role: "finance-agent", engine: "generate" },
  children: [a1, a2, a3],
})
```

APQC names and ids stay verbatim. Our own activities and tasks are added only after the membership test passes ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

## 3. Method, top down

For each function, in this order:

1. Level 1 module: the category, with its boundary ICOM (what crosses into and out of the function).
2. Level 2 process groups.
3. Level 3 processes, each with its target outputs table ([C2.1](../C2-1-strategy-apqc-1-0/README.md) is the first).
4. Level 4 activities and level 5 tasks, as steps of the process's Effect program.
5. Step prompts, only for generate and judge steps.

A function is sealed when `tsc` and the checks for T1 to T8 pass. Strategy is the pilot. After it, the other 12 run in parallel, and the dependency order (strategy, then finance, then products) decides which reviews come first.

## 6. What this binding changes in the code (not built; counts measured at naive main c45ceaf)

1. A record type module per schema, 303 in all. Each generates its `*.schema.json`, and `--check` fails when one is stale, so outside readers keep their files. Descriptions move into the modules.
2. `record-types.ts` (types from JSON Schema) is replaced by types from the modules.
3. The `record:` import resolver, the derive cache keyed as in [B4](../B4-output-types-and-derivation/README.md), and the derived node kind.
4. `Ref<T>` for the 533 reference fields, with the door refusing a dangling one.
5. Workflow `reads` become derived from the imports where a derivation exists.

## 5. Level 2 and level 3 in code

A process group wires its processes and owns its master record ([B7](../B7-ownership-and-master-records/README.md)). A process is one Effect program. It imports only what its parent hands it.

```ts
// functions/strategy/1.2.ts (shape only, not built)
export default element({
  id: "1.2",
  inputs: [importRef("strategy/validation-problem"), importRef("products/product")], // handed by 1.0
  outputs: ["strategy/mission", "strategy/values", "strategy/value-proposition", "strategy/goal",
            "strategy/stakeholder-profile"],
  owns: ["mission", "values", "value-proposition", "stakeholder-profile"],          // master record of 1.2 (B7)
  children: [p1_2_1, p1_2_2, p1_2_3, p1_2_6, p1_2_8, /* boundary-only: */ p1_2_4, p1_2_5, p1_2_7, p1_2_9],
  wiring: [
    pass("1.2.8", "strategy/stakeholder-profile", { to: ["1.2.1", "1.2.2"] }),
    pass("1.2.1", "strategy/mission", { to: ["1.2.2", "1.2.3"] }),
  ],
})
```

```ts
// functions/strategy/1.2/1.2.1.ts (shape only, not built)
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

The import is an Effect. When the record is missing it fails with a tagged error:

```ts
const budget = yield* importRecord("finance/budget")
class RecordMissing extends Schema.TaggedError<RecordMissing>()("RecordMissing", {
  type: Schema.String,        // finance/budget
  owner: Schema.String,       // the owning element and its role
  ready: Schema.Boolean,      // owner's requirements met?
  missing: Schema.Array(Ref), // what blocks it
}) {}
```

When a harness's model meets this failure, it is returned as typed data on the tool result ([D3](../D3-models-and-ai/README.md)).

## Folded out of this view
- Added the "Binds" line and the 06:32Z rule (no runtime agent-written modules).
- "owns its folder" and the comment "folder strategy/business-strategy/" replaced by the process group's master record (section 20, [B7](../B7-ownership-and-master-records/README.md)).
- The stakeholder-profile writer in the pilot conflicts with C3's owner (confirmed 04:32Z); marked confirmed by Torian 04:43Z, settled in the C2.1 re-derivation.
- Section 13's "What changes in the code (for the build plan, not now)" kept as this binding's code changes, marked not built with the measurement commit.
- Added from B4 (confirmed 04:18Z): Effect Schema canonical with JSON Schema generated, and the `store`/`compute`/`compile` signatures. Added from B8: `importRecord` and `RecordMissing`.
- Section numbers replaced by view links.
