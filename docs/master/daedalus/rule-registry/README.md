# The rule registry: one permanent id per rule, in one list a consumer can pin

Up: [Daedalus's part of the master design](../README.md)

Daedalus refuses a build with rules. This view says where those rules are declared, what one rule record holds, how a rule's state is derived and never stored, how a rule lands advisory before anyone has set its threshold, and why a decision pins a rule by its id, not by the path of the file that runs it. It designs roadmap item [`daedalus-rule-registry`](../../roadmap/items/daedalus-rule-registry.json) ([EE-392](../../../decisions/EE-392.json), narrowing [EE-359](../../../decisions/EE-359.json)), and nothing in it is built yet.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [`docs/master/daedalus/models/rule-life`](../models/rule-life/README.md), TLC 1.7.4, one holding config and five breaking; inspection by Torian on the design spec, 2026-12-17 22:06Z |
| Evidence | [the model](../models/rule-life/RuleLife.tla), [its runs](../models/rule-life/README.md), [the canary cases](../../../../packages/daedalus/corpus/cases/model-rule-life.json) |
| Encoded as schema | not yet: the `Rule` struct is designed here and `packages/daedalus/src/standard/` is not built |
| Implemented | no. Five pieces it reuses are built: the corpus's rule ids, the `daedalus:check` kind, the rule map, the registry check and the enforcer field on each decision. The registry, the two new states and the five candidate rules are not built |
| Sources | the rule registry design spec, 2026-12-17, verified by Torian 22:06Z (message cmsg_01TRojivaFzywKqAKrsycdv8HDrGhipGSPHtyV53RF2CTp) |
| Fold pass | new 2026-12-18. Its nine open decisions were settled on the spec's recommendations in that message, and written up as EE-429 to EE-436 |

## Stakeholders and concerns

- **Torian.** He sets every threshold and signs every promotion and retirement. His concern is that nothing starts refusing his builds because an agent thought it should.
- **An agent adding a check.** Where the rule goes and what id it may claim, answered by one declaration and one claim rule.
- **A repository that pins a release.** Listing everything that can refuse its build, and pinning one rule, without reading or running the kit's code ([EE-368](../../../decisions/EE-368.json)).
- **The step 8 builder.** Moving a check's file without touching a decision file, which is what an id buys.
- **The verifier.** That a rule the repository claims to enforce is one a step of the suite actually runs.

## Context

```mermaid
flowchart TB
  subgraph kit["packages/daedalus, the build kit"]
    decl["src/standard/rules.ts<br/>one Rule declaration each"]
    data["src/standard/rules.json<br/>generated, committed, shipped"]
    kind["src/kinds.ts<br/>daedalus:check, the state rule"]
    corpus["corpus/<br/>cases keyed by rule id"]
    health["src/testing/health.ts<br/>one issue per rule that did not fire"]
  end
  subgraph consumer["a repository that pins the kit, Naive first"]
    pin["daedalusVersion pin (EE-478)"]
    own["its own rules, through the extension SDK"]
    dec["docs/decisions/EE-NNN.json<br/>enforcer names a rule id"]
    suite["test.ts, the suite's steps"]
    lists["the shrink-only baselines"]
  end
  person["A person: sets a threshold, promotes, retires"]

  decl -->|generated into| data
  data --> kind
  data -->|names the cases| corpus
  data -->|names the issue| health
  pin -->|resolves ids at| data
  own -->|registers through Extension.make| data
  dec -->|pins| data
  suite -->|wires| data
  data -->|names| lists
  person -->|only a person promotes or retires| data
```

Outside the box: Torian, the forge (the required status checks, the open pull requests and the health issues), and any other repository that pins a release. Inside: the declarations, the generated data, the state rule, the corpus cases and the coverage rule.

### The one judgment it encodes

A rule belongs to Daedalus when it is true of **any** repository that pins the kit: it reads the architecture description, the placement of code against it, or the binding's own conventions. A rule stays with Naive when its subject is a Naive **product** fact, a business's records or a catalog Naive ships. That judgment is the `subject` field, a tagged union, so the verdict is derived from a value a compiler checks, not from a comment ([EE-429](../../../decisions/EE-429.json), which carries the counts over all 150 check modules).

## Black box

Each aspect's two faces, in the purpose-first order of the [architecture standard](../architecture-standard/README.md) ([EE-375](../../../decisions/EE-375.json)).

| Aspect | Provided face | Required face |
|---|---|---|
| **Purpose** | One count per state, so a roadmap item can read how many rules report and how many refuse | The roadmap item `daedalus-rule-registry` and its `scope`, read as the goal it serves. Nothing else |
| **Function** | `rules()` lists every rule of the pinned release, `rule(id)` resolves one, `rulesFor(path)` lists the rules a change to a path starts, `generate()` writes the data file and `check()` fails on drift | From the consumer: the suite's steps, the required status checks on main, and the shrink-only list each rule names. From the forge: the open pull requests |
| **Authority** | Only a person promotes a rule to required and only a person retires one. An agent may add a rule, which lands advisory or registered unless the corpus already covers it | The signed act and the role of whoever promotes or retires, read through the router. It decides nothing about who a person is |
| **Behavior** | Six states and their moves. One event an outside reader may rely on: a rule's state changed between two commits | The merge of a pull request, the only thing that changes a declaration, and the result of a run on main, which `failing` reads |
| **Structure** | `Rule` and `RuleId`, one sorted array in `rules.json`, and the node id `daedalus:check/<local>` | The `module.json` of the module holding each runner, one entry in the registry check's list, and the corpus's `Case` shape |
| **Derivation** | A rule's state from five facts, its move verdict from its `subject`, the shrink-only set from each rule's `list`, and the coverage gaps from the registry against the cases | The five facts: `registered`, `wired`, `advisory`, `required` and `lastRun`, each from one consumer-side source named in the Function row |
| **Effects** | `generate()` writes one file. Nothing else leaves the box, and a read is pure and may be replayed | `VentureFs` for every read and write, `NaiveProcess` for git and the forge, and a tagged failure. An unreachable forge is `CannotRun`, never a pass |
| **Observation** | One span per `generate()` and one per `check()`, with the rule count and the drift count as attributes. A rule's state is readable at any commit from the data at that commit | The one clock, for a retirement date. No other time is read |

Two faces are `none` with a reason. **Purpose, required face beyond the roadmap item: none**, because a rule's worth is not a weighted goal; a rule that serves nothing is caught by `daedalus:first-consumer`, not by a purpose edge. **Effects, outbound beyond one file: none**, because the registry sends nothing, opens no issue and merges nothing; the health run and the ship steward are each their own rule that reads the registry.

## White box

Every answer names the code it binds to. The registry is not built, so each binding is the module holding that fact today.

| Aspect | How it is met |
|---|---|
| **Purpose** | `rules()` grouped by state gives the counts. No goal record is read. The goal is the roadmap item, [`docs/master/roadmap/items/daedalus-rule-registry.json`](../../roadmap/items/daedalus-rule-registry.json) |
| **Function** | `rules()` decodes the generated data, `rule(id)` is a map lookup, and `rulesFor(path)` matches a change against each rule's `run` argv and its `file`, which `scripts/quick-check.ts` does by hand today. `generate()` and `check()` are the drift pattern of `packages/naive/src/checks/rule-map.ts` |
| **Authority** | `lands` is a field a pull request sets, so a move from advisory to required is a reviewed change carrying a signed act, and a retirement needs a person in `by`. The gate that reads it is `packages/daedalus/scripts/preflight.ts` |
| **Behavior** | `ruleState(facts)`, the pure rule of the [Models](#models) section, extends `checkState` in `packages/daedalus/src/kinds.ts` and keeps the order of its four existing states |
| **Structure** | `packages/daedalus/src/standard/` holds the declarations and the generated file ([EE-436](../../../decisions/EE-436.json)); the record shape is below; the registry check gains one entry in `packages/daedalus/scripts/registries.json`, keyed by id and not by path, so it uses that file's `own-check` mode |
| **Derivation** | Five facts, each from one source: `registered` from the data file, `wired` from the suite's steps in `test.ts`, `advisory` and `required` from `lands` and the required status checks, and `lastRun` from the forge. The shrink-only set folds into `BASELINES` in `packages/daedalus/scripts/preflight-baselines.ts` ([EE-433](../../../decisions/EE-433.json)) |
| **Effects** | One `Effect.fn("daedalus.rules.generate")` that writes through `VentureFs`, run only at the module's own entry point; every read is `Effect.fnUntraced`. The forge is reached through the port `packages/daedalus/scripts/claims.ts` already uses, and a forge it cannot reach is `CannotRun` from `packages/naive/src/core/effect/errors.ts` |
| **Observation** | The `Effect.fn` names give the spans, and a retirement date is read from the one clock, `packages/naive/src/platform/clock.ts`. Nothing else reads time |

### The record shape

```ts
/** `<namespace>:<rule>`, with an optional dotted member for one finding of a many-rule runner. */
export const RuleId = Schema.String.check(
  Schema.isPattern(/^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)?$/),
);
/** What a rule judges; the move verdict is derived from it, never written. And where it sits on the way in. */
export const Subject = Schema.Literals(["tree", "binding", "kit", "product", "business"]);
export const Move = Schema.Literals(["in-kit", "step-8", "step-9", "stays"]);

export const Rule = Schema.Struct({
  id: RuleId,
  about: Schema.String,
  subject: Subject,
  move: Move,
  file: Schema.String,                 // the module that holds the rule today, repository relative
  run: Run,                            // a command with its argv, TLC on one config, or none while its own check is not written
  says: Schema.String,                 // the finding it prints, so a known-bad case can name it
  list: Schema.optional(Schema.String),// its shrink-only list, when it has one
  lands: Schema.Literals(["advisory", "registered", "required"]),
  before_required: Schema.Array(Schema.String),  // what a person must settle before promotion
  decisions: Schema.Array(Schema.String),
  // Set only on retirement: the date, the reason and the person. The id stays spent.
  retired: Schema.optional(Schema.Struct({ on: Schema.String, why: Schema.String, by: Schema.String })),
});
```

`CheckEntry` in [`packages/daedalus/src/testing/case.ts`](../../../../packages/daedalus/src/testing/case.ts) already holds `id`, `file`, `about` and `run`, so it becomes `Pick<Rule, "id" | "file" | "about" | "run">` and [`checks.json`](../../../../packages/daedalus/corpus/checks.json) is generated from the registry: one fact, one place. Every id there parses under the wider grammar, so nothing migrates.

### How a decision's enforcer points at a rule id

Every in-force decision already names its enforcer, which is the architecture standard's rule and [`check-decisions.ts`](../../../../packages/daedalus/src/checks/check-decisions.ts)'s job ([EE-357](../../../decisions/EE-357.json)). Only the target changes, in three steps. [`decision.schema.json`](../../../../packages/naive/src/records/decision.schema.json) gains `{ "kind": "rule", "target": "<RuleId>" }` to the enforcer's `oneOf` and the five existing forms stay valid. Then three of the seven findings read off a derived state instead of a grep: `enforcer-absent` becomes "names a rule id the registry does not hold", `enforcer-unrun` becomes "names a rule whose state is `written`, so nothing runs it", and a new `enforcer-advisory` warns that the repository can disagree with the decision and still merge, which is a warning and not a failure, because an advisory enforcer is honest about what is enforced. Then each decision on a path target is repointed at a rule id, a shrink-only list holds the ones still on a path, and the old forms leave the schema when it is empty. Measured on 2026-12-18: 283 in-force decisions, 98 with an enforcer, 55 of those naming a path (38 `check`, 9 `bug-path`, 6 `test`, 2 `gate`) and 43 needing judgment.

The payoff is in step 8. Once an enforcer names `daedalus:docs-claims`, moving the runner into the kit changes one `file` field and touches no decision file.

### One claim rule for a rule id and a decision id

`node packages/daedalus/scripts/decisions.ts --check` sees one tree, so two open pull requests can each add the same `EE-NNN`; that is item 8 of [the Daedalus list of what is found on main and not yet fixed](../README.md#found-on-main-and-not-yet-fixed), and it happens. `daedalus:decision-id-collision` refuses an id that main holds or that another open pull request claims, reading main through git and the other branches through the forge port, with `CannotRun` when the forge cannot be reached ([EE-435](../../../decisions/EE-435.json)). A rule id is claimed by the same rule, so there is one mechanism and not two. It is not built.

### How the candidate rules register

The five candidate checks of [the Daedalus view](../README.md#candidate-checks) all land advisory, the state the registry adds for exactly this ([EE-431](../../../decisions/EE-431.json)). None of them is built.

| Rule | `lands` | `before_required` |
|---|---|---|
| `daedalus:subsystem.unrecognized` | advisory | Torian sets the modularity threshold; a list of known groups with no view |
| `daedalus:subsystem.leaky-view` | advisory | the black-box contract exists, so reaching past it has a meaning; a list of known leaks |
| `daedalus:subsystem.split-candidate` | advisory | empty, and it is never promoted: it is evidence for the split triggers of [EE-368](../../../decisions/EE-368.json) |
| `daedalus:first-consumer` | advisory | the `uses` edge from a consumer; Torian sets how many releases |
| `daedalus:readiness-real-use` | advisory | a readiness level per capability; a record of real operation |

`before_required` is not prose for a reader; it is the list the promotion gate reads: a rule with a non-empty `before_required` cannot be promoted, and clearing an entry is a change a person signs. Two of the five never become ordinary checks and say so, which the registry records, not memory.

### What it fixes on the way past

- **Coverage.** `coverage()` in [`packages/daedalus/src/testing/coverage.ts`](../../../../packages/daedalus/src/testing/coverage.ts) reads the tree's check files, which `readTree` globs as `check-*.ts` under two folders of `packages/naive/src/`. Reading the registry instead makes the rules outside that glob visible, `packages/daedalus/scripts/preflight.ts` and `packages/daedalus/scripts/tla.ts` among them, which have corpus entries today and are not in the glob. It is not built.
- **The rule map's TLA+ reader.** `tlaRules` in [`packages/naive/src/checks/rule-map.ts`](../../../../packages/naive/src/checks/rule-map.ts) matches one line, while a config puts `INVARIANTS` on its own line with the names below, so every name after the first is skipped. Item 9 of the Daedalus list blames an invariant whose definition opens with a parenthesis; that is not the cause, because `OnlyUpgradeGrowsList` opens with none and is skipped too. All 422 configs under `docs/master/models/` go through that expression. The fix is to read the block, and it is not built.

## Relationships

| Edge | The other side |
|---|---|
| uses the corpus, the release pin and the health run | [testing and releases](../testing-and-releases/README.md) |
| uses the gates a rule is wired into and the shrink-only baseline rule it folds into | [D11, build readiness](../../D11-build-readiness/README.md) |
| uses the architecture graph, the node kinds and the placement rule | [D14, the build method in Effect](../../D14-the-build-method-in-effect/README.md) |
| uses the rule that every decision names its enforcer, and the fitness-function slot a candidate rule fills | [the architecture standard](../architecture-standard/README.md) |
| uses the roadmap item that is the goal it serves | [D12, roadmap state](../../D12-roadmap-state/README.md) |
| is used by every decision whose enforcer names a rule id | [B6, decisions](../../B6-decisions/README.md) |
| is checked by WSV-2 (upgrade and version-pin trace) and WSV-3 (static cross-view contract check) | [whole-system verification](../whole-system-verification/record.md) |

They are written here and not in an `interface.json`, because [`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts) reads a view as a folder of `docs/master/` named by an id such as `D11`, so it does not count a folder of the Daedalus partition as a view and would not read one. Declaring these edges as data is not built.

## Runtime view

Each step names the graph node it touches and the state that node is in. A rule is `daedalus:check/<local>`, a decision is `decision/EE-NNN`, a view is `daedalus:view/<id>` and a module is `daedalus:module/<path>`.

### A new rule lands advisory and a person promotes it

```mermaid
sequenceDiagram
  autonumber
  participant A as An agent
  participant R as daedalus:check/subsystem-unrecognized
  participant C as the corpus and the suite
  participant T as Torian
  participant G as the forge, required checks

  A->>R: declares the Rule and claims the id<br/>[state: written]
  Note over R: the claim rule refuses an id main holds<br/>or another open pull request claims
  A->>C: adds the suite step that runs it, and a known-good case
  A->>R: the pull request merges, landing advisory<br/>[state: advisory]
  R-->>A: prints findings on every pull request and refuses nothing<br/>[before_required holds the threshold nobody has set]
  T->>R: sets the threshold and clears before_required
  A->>C: adds the known-bad case the threshold catches
  T->>R: promotes it<br/>[gate: before_required empty, both cases in the corpus]
  R->>G: a required status check now runs it<br/>[state: required]
```

The gate on the promotion is `RequiredIsCanaried` together with `before_required`. Without the known-bad case the promotion is refused, and the health run then expects one issue if the rule ever stops firing.

### Step 8 moves a check and no decision file changes

```mermaid
sequenceDiagram
  autonumber
  participant B as the step 8 builder
  participant R as daedalus:check/docs-claims
  participant D as decision/EE-357
  participant P as the preflight, gate 1

  B->>R: reads the Rule: move step-8, and the file it names<br/>[state: required]
  B->>R: moves the runner into the kit and updates one file field<br/>[daedalus:module/packages/daedalus: built; rule: required]
  Note over D: the enforcer already names daedalus:docs-claims<br/>and not a path, so nothing here changes
  B->>P: the build record names the views it realizes<br/>[gate 1: the view is on main]
  R-->>B: the canary replays both cases at the new path<br/>[state: required]
```

Without the id, this move rewrites the enforcer of every decision that names the moved path.

### Failure scenario: two branches claim one id

The shortest path of `blindtoprs.cfg`, five states, replayed as what it means in the repository. This is the claim rule reading main alone, which is how the decision log's check works today.

```mermaid
sequenceDiagram
  autonumber
  participant A1 as Branch A
  participant A2 as Branch B
  participant Main as main

  Note over Main: State 1. the registry is empty and no id is taken
  A1->>Main: State 2. claims id 1; the ids on main are none<br/>[daedalus:check/rule-one: written]
  A2->>Main: State 3. claims id 1 too; it cannot see branch A<br/>[daedalus:check/rule-two: written]
  A1->>Main: State 4. branch A merges<br/>[rule-one: registered, id 1]
  A2->>Main: State 5. branch B merges<br/>[rule-two: registered, id 1]
  Note over Main: two rules now hold id 1
```

What it costs: every decision pinned to that id names two rules, the health run's issue title matches two, and one rule's corpus cases judge the other. The fix is the model's, a claim that avoids the ids on main and on every other open pull request. This path cannot be replayed against the real code yet, since neither the registry nor the claim rule exists; the equivalent replays against the decision log today.

## Models

The lifecycle is [`docs/master/daedalus/models/rule-life`](../models/rule-life/README.md), model checked with TLC 1.7.4. Its six configs, with verdicts, are in [the build method view's runtime view of a rule's life](../../D14-the-build-method-in-effect/README.md#runtime-view-a-rule-of-the-registry-is-written-promoted-and-retired) and replayed by [`packages/daedalus/corpus/cases/model-rule-life.json`](../../../../packages/daedalus/corpus/cases/model-rule-life.json) on every pull request.

Six states. The first four are `checkState`'s today, in its order; `advisory` and `retired` are new and are not built.

| State | Stage | When |
|---|---|---|
| `written` | proposed | It exists in code, and either the registry does not hold it or nothing in the suite runs it |
| `registered` | open | The registry holds it and the suite runs it, and no required status check does |
| `advisory` | open | It runs and reports, and its findings never fail a build |
| `required` | done | A required status check runs it and its findings fail a build |
| `failing` | open | Its last run on main failed, read from the forge as the kind does today |
| `retired` | done | Retired with a date, a reason and a person. Its id stays spent |

```ts
/** The rule's state, derived on every read. Pure. It keeps the order checkState already has. */
export function ruleState(f: RuleFacts): RuleState {
  if (f.retired) return "retired";
  if (!f.registered || !f.wired) return "written";
  if (f.advisory) return "advisory";
  if (f.lastRun === "fail") return "failing";
  if (f.required) return "required";
  return "registered";
}
```

`advisory` sits above `failing` on purpose: an advisory rule's findings are findings and not a failure, so a run never puts it in `failing`. `retired` sits above everything, so a retired rule reads as retired whatever the forge last said.

```mermaid
stateDiagram-v2
  [*] --> Written: an agent declares the rule and claims an id
  Written --> Registered: the pull request merges and the suite gains the step that runs it
  Written --> Advisory: the pull request merges as advisory
  Written --> Required: it merges as required [both cases]
  Registered --> Required: a required status check gains it [both cases]
  Registered --> Advisory: a person marks it advisory
  Required --> Advisory: a person demotes it to reporting only
  Advisory --> Required: a person promotes it [before_required empty, both cases]
  Required --> Failing: its last run on main failed
  Failing --> Required: a later run on main passes
  Required --> Retired: a person retires it
  Advisory --> Retired: a person retires it
  Registered --> Retired: a person retires it
  Retired --> [*]

  note right of Advisory: reports and never fails a build; a retired id is never handed on
```

The rule map lists none of this model's eight invariants, where it lists one of the inherit model's four: the reader matches a single line, these configs put `INVARIANTS` on its own line, and the one name it then finds is `TypeOK`, which the map skips on purpose. That is a second reproducible instance of item 9 of the Daedalus list, and its fix is not built.

## Quality

Against [ISO/IEC 25010](ref:iso-iec-25010), the characteristics this design is answerable for.

| Characteristic | Promise | How it is shown |
|---|---|---|
| Functional correctness | A rule never refuses a build before the corpus can show it fires, and two rules never share an id | `RequiredIsCanaried` and `OneIdPerRule` over the complete graph of `design.cfg` |
| Reliability, fault tolerance | A forge that cannot be reached never reads as a pass | `CannotRun` on every forge read, and the claim rule's bug path |
| Maintainability, modularity | The shrink-only set, the corpus's check list and the rule map's checker source all derive from the registry | [EE-430](../../../decisions/EE-430.json), [EE-433](../../../decisions/EE-433.json) |
| Compatibility | A pinned release's ids keep their meaning for ever | [EE-434](../../../decisions/EE-434.json), `reuseid.cfg` |

## Standards

| Standard | Role here |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | This page is a view with a named viewpoint, and the registry is part of the metamodel the master design conforms to |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Architecture definition is the stage it sits in. The registry controls that stage; it is not a life-cycle process of its own |
| [ISO/IEC 25010](ref:iso-iec-25010) | The quality characteristics above, the general quality slot of the architecture standard |
| TLA+ and TLC 1.7.4 | One holding config and one breaking config per design rule |

## Decisions

Nine decisions settle this view, all on 2026-12-17 and 2026-12-18. [EE-392](../../../decisions/EE-392.json): the kit holds the checks and the gates, and the registry is its list of its own rules. [EE-429](../../../decisions/EE-429.json): one registry, two namespaces, the namespace derived from the subject. [EE-430](../../../decisions/EE-430.json): checks only, with the rule map reading the registry. [EE-431](../../../decisions/EE-431.json): `lands` and `before_required` per rule. [EE-432](../../../decisions/EE-432.json): the unit is the rule, named from the findings the code prints, and the kind keeps its name. [EE-433](../../../decisions/EE-433.json): the shrink-only set folds into the one baseline registry. [EE-434](../../../decisions/EE-434.json): an id resolves at the pin, an unknown id fails, and no rule retires until release migrations exist. [EE-435](../../../decisions/EE-435.json): one claim rule for a rule id and a decision id. [EE-436](../../../decisions/EE-436.json): declared in `src/standard/`, generated into data, checked for drift, with no stored state.

Inherited, not restated: [EE-371](../../../decisions/EE-371.json) for the encoded standard and the pin, [EE-368](../../../decisions/EE-368.json) for release consumption, [EE-359](../../../decisions/EE-359.json) for the canary corpus and the health run, [EE-357](../../../decisions/EE-357.json) for the enforcer field, [EE-354](../../../decisions/EE-354.json) for state derived on every read, and [EE-409](../../../decisions/EE-409.json) for the one registry of shrink-only baselines.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changing while an instance is live: `about`, `says` and `run` change by a merge like anything else, and nothing is stored about a live run, so no instance is stranded. The id must not change, which `OneIdPerRule` checks in [design.cfg](../models/rule-life/design.cfg) |
| 2 | answered | Something it read changing: every fact is derived on every read, which is why [`ruleState`](#models) stores nothing. A suite step going away flips `wired`, the state falls back to `written`, and `RequiredIsWired` catches it |
| 3 | answered | What starts it, and whether it can start itself: only a merge changes a declaration and only a person promotes or retires, so it cannot promote itself, because `before_required` is cleared by a signed change ([the runtime view](#a-new-rule-lands-advisory-and-a-person-promotes-it)) |
| 4 | answered | An input missing: a missing suite step gives `wired` false and the state `written`; an unreachable forge is `CannotRun`, so `lastRun` is null and the state falls back to `required` or `registered`, never silently to pass ([the black box](#black-box)) |
| 5 | answered | A person answering late or never: a rule whose `before_required` is never cleared stays advisory for ever, a legitimate end state. `daedalus:subsystem.split-candidate` is designed to sit there ([the candidate rules](#how-the-candidate-rules-register)) |
| 6 | answered | The same event twice: `generate()` writes the sorted array, so a second run changes nothing, as `check()` proves. Two merges adding one rule collide on the id, and [`reuseid.cfg`](../models/rule-life/reuseid.cfg) is the one way that goes wrong |
| 7 | answered | An answer being wrong: a rule that stops firing is caught by its known-bad case on every pull request and by the health run on main, one that fires wrongly by its known-good case. [`nocanary.cfg`](../models/rule-life/nocanary.cfg) is the path for a rule required before either exists |
| 8 | answered | What bounds its cost: one JSON file of at most a few hundred entries, `generate()` one pass, and `rulesFor(path)` bounds a run by the rules a change touches, which `scripts/quick-check.ts` does today ([the white box](#white-box)) |
| 9 | answered | What leaves the box and cannot be undone: one written file, and nothing is sent. A promotion and a demotion are undone by another signed change; a retired id is never reused, and that is checked ([EE-434](../../../decisions/EE-434.json)) |
| 10 | answered | Two of it at once: two pull requests each claiming an id is the [`blindtoprs.cfg`](../models/rule-life/blindtoprs.cfg) path, fixed by reading every open pull request's claims. Two runs of `generate()` are idempotent, and two people promoting one rule converge on the same field |
| 11 | answered | It being retired part way: `retired` has moves from `registered`, `advisory` and `required`, and `RetiredNeverRuns` checks that it runs nowhere. A rule retired while a decision pins it gives `enforcer-absent`, the right finding ([the enforcer](#how-a-decisions-enforcer-points-at-a-rule-id)) |
| 12 | answered | Who may act, and who decides: [the black box](#black-box), authority. An agent declares; only a person promotes, demotes or retires; a threshold is a person's. Code decides every verdict and no model is asked anything |

No row is open, which is the point of writing it before the build.

## Open work

Five builds, in order. Each is a skeleton with frozen acceptance tests a check can decide, and none is built. Nothing retires a rule until `daedalus-release-migrations` has landed ([EE-434](../../../decisions/EE-434.json)).

1. **`rule-registry-declaration`.** The declarations for the rules already inside the kit, the generated data file, the `generate()` and `check()` drift gate, and one entry in the registry check's list. Frozen test: the gate fails on an edited data file and on a new check file with no id. Not built.
2. **`rule-registry-state`.** `ruleState` extending `checkState`, and the reader that turns a suite step and a required status check into the five facts, which the `daedalus:check` kind has never had. Frozen test: the state table, one case per state and per missing fact. Not built.
3. **`rule-registry-coverage`.** `coverage()` reads the registry in place of the check-file glob, and the corpus baseline becomes the registry's own debt list. Frozen test: a rule outside the old glob is counted, and an uncovered rule fails unless listed. Not built.
4. **`decision-enforcer-rule-ids`.** The `rule` enforcer form, its resolution in `check-decisions.ts`, the `enforcer-advisory` warning and the shrink-only list of decisions still naming a path. Frozen test: each of the three findings on an in-memory tree. Not built.
5. **`decision-id-collision`.** The claim rule reading main through git and every open pull request through the forge port, with `CannotRun` on an unreachable forge, run on the pull request and the merge group. Frozen test: the known-bad pair of branches claiming one id, and an unreachable forge that does not pass. Not built.

Each of those five is owned in [the not-built ledger](../../../debt/not-built/) under `F-master` until its build is planned.
