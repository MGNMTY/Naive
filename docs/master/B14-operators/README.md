# B14 Operators

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel (who performs the work, and who decides) |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform; it says which parts the Naive platform holds and which the box holds |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) model [models/operators/Operators.tla](models/operators/Operators.tla) (design.cfg: holds, 3,336 distinct states; chart.cfg: holds; five bug configs each break) |
| Evidence | [models/operators/Operators.tla](models/operators/Operators.tla), [kinds/role.json](kinds/role.json) |
| Encoded as schema | partly ([role.schema.json](../../../packages/naive/src/records/role.schema.json)) |
| Implemented | partly: the role, worker and permission node kinds and the role library exist; the rest is listed in Open work |
| Sources | fold thread 2026-12-15 11:42Z to 12:08Z (Torian's definition of operators); 14:47Z and 14:49Z (yes to all five recommendations; founder-only start; operators added on need or projection; digital workers as early employees; separation of duties through compensating controls); the 12-15 roles and mechanisms draft (folded in here); [B12](../B12-authority-and-threat-model/README.md) section 2; [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) section 2; EE-235, EE-300, EE-308, EE-309, EE-342, EE-348 |
| Fold pass | 2026-12-15 (verified by Torian 14:49Z); 13-section spec 2026-12-19 |
| Serves | FD3 (signed acts, one door; only a person decides), FD6 (decisions), FD1 (one graph) in [A0](../A0-architecture-drivers/README.md) |

## 1. Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Solo founder | Start running the business with zero upfront org-chart setup, while staying compliant with internal controls | Founder starts as the sole CEO holding; operators are added only on detected need or projection; separation of duties uses recorded compensating controls |
| Appointed person (e.g. CFO, lead) | Know what decisions sit in their inbox, what limits govern their acts, and how to delegate safely to digital workers | Decisions address roles and resolve at decide time; holdings narrow role ceilings; delegation never widens and cascades on suspend or end |
| Digital worker runtime | Read live authority, instructions, tools, model adapter, schedule and remaining budget before each step | Every digital worker is a holding node in the box, read at each turn; run budget never exceeds the holding budget |
| Door and security auditor | Prove that only a live person holder decides, no worker outlives its sponsor, and no stale cache or retired template can admit an act | Door reads only the box; role narrowing and suspend/end cascade in the same act; template versions stay loaded while any live holding pins them |
| Naive platform builder | Separate shared Naive platform definitions (role templates, stock worker kinds) from per-business box state (holdings, role configs, person pointers) | Three-layer split: Definition (Naive platform), Configuration and holding (box through the door), Execution (outside ports) |

## 2. Context

An **operator** is whoever performs the business's operations: a person or a digital worker, acting through a role. [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) defines an operator as an "individual or organization that performs the operations of a system" (wording as the NIST glossary quotes it; the clause in the current edition is to verify). Here the system is the business, and the definition is widened to include a digital worker.

**Operators** is the category that holds them, and it is a third axis beside APQC's two categories:

| Axis | Answers | Examples |
|---|---|---|
| Operating processes (APQC 1.0 to 6.0) | what we do for customers | develop products, sell, deliver |
| Management and support services (APQC 7.0 to 13.0) | what keeps the business running | finance, people, IT, risk |
| **Operators** | **who does it, and who decides** | roles, holdings, people, digital workers |

[ArchiMate](ref:archimate) 3.2 draws the same line between behaviour and active structure, and [IDEF0](ref:idef0) draws it as the mechanism arrow. APQC's two categories differ by their nouns, not their verbs (analysis of 2026-12-15 12:09Z), so neither says who acts.

Operators is **cross-cutting, not a function** (Torian, 11:50Z). It has no processes of its own. Hiring, appointing and ending are work, and they stay in Human capital, which writes holdings. Every element's mechanism slot points into operators.

### The name

A bare "operator" in the master design, the READMEs and user-facing text means only the definition above. Other senses are renamed or qualified:

| Sense | Resolution |
|---|---|
| the people who run a deployment ([D9](../D9-observability/README.md)) | "the Naive platform's on-call staff" |
| the company that runs a channel ([A4](../A4-how-people-reach-the-box-channels-and-harnesses/README.md)) | "channel provider", matching the connection record's provider ([B12](../B12-authority-and-threat-model/README.md) section 4) |
| a kind of person in the venture (EE-082's person kinds) | removed by the five-step pass: holdings replace person kinds |
| comparison and license-expression operators in code | mathematical sense; prose always qualifies them ("comparison operator") |
| "operator console" in the ontology | "console", renamed with the ontology noun (Open work) |
| a formula's operator ([B4](../B4-output-types-and-derivation/README.md)) | gone: typed formulas were dropped on 2026-12-15 |

### Three layers

A fact about this business goes in the box. A rule for every business goes on the Naive platform (decided 2026-12-14 10:21Z).

| Layer | What | Where | Changed by |
|---|---|---|---|
| 1. Definition | role definitions (acts, decision classes, default limits), operator templates, stock worker kinds (steps, prompt texts, allowed tools), each versioned | the Naive platform, shared by every business | Naive pull requests |
| 2. Configuration and holding | the business's own roles; each role's configuration (ceiling of limits, decision rights, tooling); holdings (who holds which role, with what limits, pinned to which template version, sponsored by whom); person pointers; a worker holding's instructions, tools, budget, schedule and model adapter | the box, through the door | a person's signed act, proposed by code or by Human capital |
| 3. Execution | the person's own device; the model provider, harness and compute that run a worker | outside, through ports ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md): mechanism) | not by Naive |

**The agent runtime** is Naive platform engine code, like the door and the step runner, because it is the same for every business. It reads the operator configuration in the box at each act, runs the worker's program durably and calls a model through the model port. Operators is what the runtime reads, not where it lives. Its binding belongs in [D3](../D3-models-and-ai/README.md) and [D4](../D4-durability-cluster-and-workers/README.md).

**Digital workers are a business's early employees** (Torian, 14:47Z). A business configures each one as it needs: its instructions, tools, budget and schedule sit on its holding, and a business may define its own roles for them. No configuration gives a worker a person-only act.

## 3. Black box

| Aspect | Contract |
|---|---|
| Purpose | Define who performs a venture's work (people and digital workers acting through roles) and who may decide, separating shared Naive platform role definitions from per-business box holdings and outside execution. |
| Function | Start every business with one operator (the founder holding CEO); address every element mechanism and decision to a role; detect operator needs and propose roles or holdings; appoint, narrow, delegate, suspend, resume and end holdings; derive role templates from decide steps across level 0 and the 13 functions. |
| Authority | Only a live person holding the addressed role may sign a decide act; workers may draft and recommend but never decide; decisions with no live person holder climb to the CEO; role narrowing and holding suspend/end cascade atomically in the same act; step-up passkey assertion may be required per role config or holding limit (EE-342). |
| Behavior | Role lifecycle: absent -> proposed -> temporary -> durable -> retired (plus absent -> temporary, absent -> durable, proposed -> retired). Holding lifecycle: proposed -> held <-> suspended -> ended (plus proposed -> ended and expiry timer). Person pointer lifecycle: invited -> joined <-> suspended -> removed. Role configuration lifecycle: drafted -> active <-> widening -> superseded. |
| Structure | Four operator node kinds in the box (role, role configuration, holding, person pointer) plus role-addressed decisions from [B6](../B6-decisions/README.md). A digital worker is a holding whose holder is a worker and whose sponsor, deployer, expiry, budget, schedule, instructions and model adapter are fields of that holding. |
| Derivation | Three derived reads, never stored: role decision inbox (open decisions addressed to a role), org chart (holdings tree with workers marked as agents), and operator proposals from the four need detectors. Role status reads missing status as durable (library default). Operator templates are derived on the Naive platform from decide steps, accountability points, separation/coupling/load rules and element controls. |
| Effects | Signed acts through the door mutate roles, role configurations, holdings and person pointers; suspending or ending a holding revokes the holder's session keys and any worker outside credentials in the same act; template versions stay loaded on the Naive platform until no live holding pins them. |
| Observation | Every role write emits span `role.admit` (role, event, from, to) and role loads emit `roles.load` (venture, roles); holding acts, cascades, climbs, detector proposals and budget metering ([B11](../B11-outcomes-and-cost-metering/README.md)) are recorded in the door's timeline. |

## 4. White box

| Aspect | Realization and binding |
|---|---|
| Purpose | Realized as a cross-cutting metamodel partition whose built contract is B14:role ([kinds/role.json](kinds/role.json)) and whose remaining kinds (holding, person pointer) fold into the one graph via [D1](../D1-the-levels-in-effect/README.md) and [D2](../D2-element-and-record-type-modules-in-effect/README.md). |
| Function | Built role state machine and loader in [role.ts](../../../packages/naive/src/engine/kinds/role.ts) and [roles.ts](../../../packages/naive/src/roles/roles.ts); need detectors (decision load, separation conflict, task kind, projection), compensating controls, and template derivation from decide steps are pending build (listed in Open work) and bind to [D1](../D1-the-levels-in-effect/README.md), [D3](../D3-models-and-ai/README.md) and [D4](../D4-durability-cluster-and-workers/README.md). |
| Authority | Door enforcement of `DurableNeedsPerson` (`promote` refused for agents with `door-elsewhere`, `retire` and `drop` with `person-originates`) in [role.ts](../../../packages/naive/src/engine/kinds/role.ts), paired with B12:permission and B12:signing-key ([B12](../B12-authority-and-threat-model/README.md)); role-addressed decision resolution, CEO climb, narrowing cascade, delegate cascade and step-up checks are verified in [Operators.tla](models/operators/Operators.tla) and bind to [D4](../D4-durability-cluster-and-workers/README.md). |
| Behavior | Role transitions are encoded in B14:role ([kinds/role.json](kinds/role.json)) and tested in [role-test.ts](../../../packages/naive/src/engine/kinds/role-test.ts) (matching `Role.tla` in [C5](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/role/Role.tla)); holding, delegation, narrowing, template pinning and decision climb transitions are specified in [Operators.tla](models/operators/Operators.tla). |
| Structure | Role records live at `governance/roles/<id>/role.json` validated by [role.schema.json](../../../packages/naive/src/records/role.schema.json). Today's separate D4:worker kind ([D4](../D4-durability-cluster-and-workers/README.md)) folds into the holding kind; today's B12:permission kind serves as role configuration; decisions remain B6:decision ([B6](../B6-decisions/README.md)). |
| Derivation | Role status default (`statusOf`: missing status reads as `durable`) is bound in [role.ts](../../../packages/naive/src/engine/kinds/role.ts). Decision inbox, org chart, operator proposals and template derivation are pure derived reads (pending build, listed in Open work; bind to [D1](../D1-the-levels-in-effect/README.md) and [D2](../D2-element-and-record-type-modules-in-effect/README.md)). |
| Effects | Role persistence runs through the VentureFs port (readText, exists, listEntries, writeText; MemoryFs in tests) declared in [kinds/role.json](kinds/role.json). Worker run execution and credential revocation bind to D3:reasoning-loop ([D3](../D3-models-and-ai/README.md)), D4:worker ([D4](../D4-durability-cluster-and-workers/README.md)), B15:workflow-run ([B15](../B15-programs/README.md)) and B12:signing-key ([B12](../B12-authority-and-threat-model/README.md)). |
| Observation | Role spans `role.admit` and `roles.load` are declared in [kinds/role.json](kinds/role.json) and emitted by [role.ts](../../../packages/naive/src/engine/kinds/role.ts) and [roles.ts](../../../packages/naive/src/roles/roles.ts); worker spend metering binds to [B11](../B11-outcomes-and-cost-metering/README.md) and operational telemetry to [D9](../D9-observability/README.md). |

### Rules

1. **A business starts with one operator.** The founder holds the level 0 accountable role, the CEO, from the first act. No other holding exists until a person appoints one.
2. **A mechanism names a role, never a person.** Each step names its engine (person, judge, model or code), and each task's performer resolves to a role ([B15](../B15-programs/README.md)).
3. **A decision is addressed to a role, and resolves to a holder when it is taken,** not when it is raised. Resolving at raise time lets a suspended holder decide (bug path 3).
4. **Only a person holder decides.** A worker may hold the same role and draft and recommend, but the door admits a decide act only from a person whose holding of the addressed role is held. "Anyone holding the role" lets a worker decide (bug path 4).
5. **A decision no person can take goes to the CEO.** If no person holds the addressed role when it is raised, it goes straight to the CEO. If the holder is suspended, ended or misses the deadline, it climbs there. This is the same climb as a person step that is never answered ([B15](../B15-programs/README.md) section 8).
6. **A holding narrows its role's configuration, and narrows with it.** Narrowing a role configuration narrows every holding of that role in the same act (bug path 2).
7. **Delegation never widens.** A holder may delegate part of a holding, never more than it holds, and the delegate's holding names its sponsor.
8. **Suspending or ending a holding carries to its delegates in the same act** (bug path 1).
9. **A holding is pinned to the template version it was appointed under.** A new template version on the Naive platform reaches a holding only when a person adopts it. A version stays loaded while any live holding is pinned to it, the same rule as program versions ([B15](../B15-programs/README.md) section 8.1; bug path 5).
10. **A run's budget never exceeds its worker holding's budget.** The holding's budget is the ceiling. Each run spends from what is left of it ([B11](../B11-outcomes-and-cost-metering/README.md) meters the spend).
11. **The door reads only the box.** Account status on the Naive platform reaches the box only as an act, and the Naive platform's permission cache is never read by the door ([B12](../B12-authority-and-threat-model/README.md) section 3).
12. **A role's configuration or a holding's limits may require step-up** for a kind of decision or above an amount, including a decision made through a connector such as a payment: the door then admits that act only with a fresh passkey assertion with user verification, not the holder's session key alone. Off unless a person sets it (EE-342, [B12](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery) section 8). Ending or suspending a holding revokes the holder's session keys in the same act. Not built: step-up in role configuration and holding limits.

### Holding statechart

```mermaid
stateDiagram-v2
  [*] --> proposed: code proposes on a need, or Human capital proposes
  proposed --> held: a person signs the appointment
  held --> suspended: suspend act (carries to its delegates)
  suspended --> held: resume act
  held --> ended: end act or the expiry timer (carries to its delegates)
  suspended --> ended: end act
  proposed --> ended: dropped
  ended --> [*]
```

### Adding operators, compensating controls, and template derivation

**Operators are added only when a need shows up or a projection calls for one** (Torian, 14:47Z). There is no upfront set of roles per business. Code proposes "you may need a CFO" from four detectors, and a person appoints:

| Detector | Fires when |
|---|---|
| decision load | the decisions climbing to the CEO for one role's scope pass a line the business sets |
| separation conflict | one holder would hold two duties that COSO separates, and a second person is available |
| task kind | a process needs a worker the business does not have yet |
| projection | the business's own plan or phase projects a need (a hire, a raise, a regulated activity) |

Until then, everything in that role's scope goes to the CEO (rule 5).

**Separation of duties for a solo founder works through compensating controls** (COSO). Separation cannot hold while one person holds every duty, so the conflict is recorded, not waived, and a detective control applies: a delay before the act takes effect, a worker reviewer that flags but never decides, or an outside reviewer. When a second person joins, the separation conflict detector proposes the split.

**An operator template is a role definition scoped to level 0 or one level 1 function.** It is not a second kind: a CFO is Finance's accountable role and a CEO is level 0's. Templates are derived on the Naive platform by rules from the element modules, which are the same for every business:

1. **Decision classes.** Every step whose operation is `decide` ([B4](../B4-output-types-and-derivation/README.md), [B6](../B6-decisions/README.md)) is one decision class. Decision is not an output type, so the classes come from decide steps.
2. **Accountability points.** Level 0 and each of the 13 functions get one accountable template.
3. **Split or merge by rule.** Separation of duties, coupling (decisions that feed each other stay together) and load.
4. **Configuration.** A template's decision rights are the decision classes in its scope. Its default limits are the controls on those elements. What it may delegate to workers is everything in scope that is not person-only.

Analogs (O*NET, ESCO, APQC's role mapping, real org charts) check the derivation and never source it. A disagreement becomes a question for a person. The derived templates wait until the 13 function passes are done (Torian, 12:08Z), because the decision classes are complete only then.

## 5. Relationships

| Target view | Kind or rule | Direction | Why |
|---|---|---|---|
| [A0](../A0-architecture-drivers/README.md) | FD1, FD3, FD6 (off-graph) | uses | Architecture drivers governing one graph, signed acts through one door, and person-only decisions |
| [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) | mechanism port (off-graph) | uses | Outside execution boundary for people's devices, model providers, harnesses and compute |
| [A4](../A4-how-people-reach-the-box-channels-and-harnesses/README.md) | channel provider naming (off-graph) | uses | Renames channel "operator" to "channel provider" so bare "operator" has one sense |
| [B4](../B4-output-types-and-derivation/README.md) | decide step classes (off-graph) | uses | Decision classes for template derivation come from decide steps; formula operators dropped |
| [B6](../B6-decisions/README.md) | B6:decision | uses | Decisions are addressed to roles, resolved at decide time, and operator proposals are B6 decisions |
| [B11](../B11-outcomes-and-cost-metering/README.md) | cost metering rule (off-graph) | uses | Meters worker run spend against the holding budget ceiling (rule 10) |
| [B12](../B12-authority-and-threat-model/README.md) | B12:permission, B12:signing-key | uses | Role configuration, door admission checks, key revocation on suspend/end, and step-up passkey verification (EE-342) |
| [B15](../B15-programs/README.md) | B15:workflow-run | uses | Task performer resolution to a role, person-step CEO climb, and version pinning parity |
| [C5](../C5-channels-activities-conversations-identity-and-con/README.md) | C5:connection | uses | Hosts `Role.tla` in its plugin-setup model folder; channel provider matches connection provider |
| [D1](../D1-the-levels-in-effect/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md) | Effect graph binding (off-graph) | realized by | Holding kind, person pointer kind and derived reads bind there |
| [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md) | D3:reasoning-loop, D4:worker | realized by | Agent runtime reads holdings; today's separate worker kind folds into holding; door climbs and cascades |
| [D9](../D9-observability/README.md) | on-call naming (off-graph) | uses | Renames deployment operators to "the Naive platform's on-call staff" |

## 6. Runtime view

Every step runs on the hosted Naive platform unless it says otherwise (2026-12-15 07:33Z: no local boxes). Full step-by-step walkthroughs and Mermaid sequence diagrams live in [runtime-scenarios.md](runtime-scenarios.md).

| Scenario | Trigger and actors | End state and refusal path |
|---|---|---|
| 1. Solo founder first run | Founder signs create act on local device; door admits | Venture created; founder holds CEO pinned to v1; all decisions without a person holder go to CEO inbox (rule 5) |
| 2. Need detected and CFO added | Decision load detector proposes CFO; founder appoints P; Finance decide step raises decision to CFO | P signs decide act within limits; if P was suspended after raise (bug path 3), door refuses with typed error and decision climbs to CEO |
| 3. Worker scheduled run loop | Worker holding schedule fires; agent runtime calls outside model port | Each turn reads worker and sponsor holdings, caps run budget at remaining holding budget (rule 10), and writes through door; if sponsor is suspended mid-run, rule 8 suspends worker and revokes outside credential in the same act and the run parks |
| 4. Worker outlives sponsor (refused) | P delegates payments to worker W, then P is suspended (bug path 1) | Rule 8 moves W from held to suspended in P's suspend act, so W's payment is refused with a typed error |
| 5. Agent promotes role (refused) | IT lead adopts temporary bookkeeping role and tries to promote it (`AgentPromotes.cfg` in [Role.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/role/Role.tla)) | Door refuses agent promote (`DurableNeedsPerson`); lead proposes and a person accepts; contract is [kinds/role.json](kinds/role.json) (D11, EE-348) |

The design gives `propose` to code (a detector or a lead's draft) and `adopt` to a person. The code opens both to anyone, so an agent's adopt is held for a person.

Not built (owner F-master): `propose` sent only by code and `adopt` only by a person, for the role kind.

## 7. Models

[models/operators/Operators.tla](models/operators/Operators.tla): the founder holds CEO from the start. A detector may find a need for a CFO. Code proposes P and the founder appoints; P may delegate part of the holding to worker W. The CFO role configuration has a ceiling of limits, the CFO template has versions on the Naive platform, and one decision is addressed to a role. The door reads only the actor's own holding, so the rules hold only if the structure keeps holdings true.

Invariants checked by [TLA+](ref:tla-plus) (TLC): `Authorized` (every admitted payment was within the role ceiling, the holding and, for a delegate, its live sponsor's holding), `DecidedByHolder`, `PersonDecides`, `HoldingWithinRole`, `DelegationCovered`, `PinnedLoaded`, and no deadlock.

| Config | Shape | Result |
|---|---|---|
| design.cfg | rules 1 to 9 | holds, 3,336 distinct states |
| chart.cfg | one amount, chart projection | holds, 356 distinct states |
| noCascade.cfg | suspending P leaves its worker acting | breaks: `DelegationCovered` in 5 steps, `Authorized` in 6 |
| noNarrow.cfg | the role narrows but holdings keep their limits | breaks: `HoldingWithinRole` in 4 steps, `Authorized` in 5 |
| cachedRoute.cfg | the decision is routed to the holder when raised | breaks: `DecidedByHolder` in 6 steps |
| roleOnly.cfg | anyone holding the role may decide | breaks: `DecidedByHolder` and `PersonDecides` in 6 steps |
| noPinGuard.cfg | a template version is retired while a holding is pinned to it | breaks: `PinnedLoaded` in 5 steps |

Bug paths:
1. `noCascade`: need found -> code proposes P -> founder appoints -> P delegates to W -> P suspended while W stays active -> W pays and door admits.
2. `noNarrow`: P appointed -> CFO role limits narrow -> P pays above new ceiling and door admits.
3. `cachedRoute`: P appointed -> decision raised to CFO and routed to P -> P suspended -> P decides.
4. `roleOnly`: P appointed and delegates to W -> decision raised to CFO -> W decides.
5. `noPinGuard`: P appointed under template v1 -> Naive platform publishes v2 -> retires v1 while P is still pinned.

Design chart from `chart.cfg` (356 states, one amount) is rendered in [runtime-scenarios.md](runtime-scenarios.md#design-chart-chartcfg).

Left out of the model: more than one role per holder, teams, compensating controls, budgets (rule 10 is a plain bound), the account lifecycle on the Naive platform (the roles door model of [B12](../B12-authority-and-threat-model/README.md)) and worker expiry ([B12](../B12-authority-and-threat-model/README.md), WorkerReach). Hidden on the chart: payments, refusals, narrowing and template versions, which stay inside one chart state.

## 8. Quality

Grounded in [ISO/IEC 25010](ref:iso-iec-25010):

- **Security (integrity and non-repudiation):** Only a live person holding the addressed role may decide (`PersonDecides`, `DecidedByHolder`). Suspending or ending a holding revokes session keys and outside worker credentials and cascades to delegates in the same atomic act (`DelegationCovered`). Optional step-up passkey user verification protects high-value acts (EE-342).
- **Functional suitability (appropriateness):** Zero upfront org-chart ceremony for a solo founder; operators appear only when a detector or projection calls for them, and compensating controls preserve auditability while one person holds conflicting duties.
- **Reliability (fault tolerance and version stability):** Decisions with no live person holder never stall; they climb deterministically to the CEO. Template versions remain loaded while any live holding pins them (`PinnedLoaded`).
- **Maintainability (modularity):** Clean three-layer boundary keeps shared Naive platform definitions separate from per-business box state and outside execution ports.

## 9. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) and [ISO/IEC/IEEE 12207](ref:iso-iec-ieee-12207): definition of "operator" and design definition stage.
- [ArchiMate](ref:archimate) 3.2: active structure (business actor, business role, assignment) separated from behaviour.
- [IDEF0](ref:idef0): mechanism arrow pointing from every element into operators.
- [TLA+](ref:tla-plus): formal state-machine verification of holding, delegation, narrowing, routing and pinning invariants.
- [ISO/IEC 25010](ref:iso-iec-25010): security, functional suitability, reliability and maintainability quality attributes.
- External references without local term records yet: NIST INCITS 359 (RBAC), COSO internal control (separation of duties and compensating controls), RACI, and O*NET / ESCO (derivation cross-checks only).

## 10. Decisions

- **Adopted:** EE-235, EE-300, EE-308, EE-309 (operators metamodel and role library foundations), EE-342 (optional step-up passkey assertion on role config or holding limits), EE-348 (build contract [kinds/role.json](kinds/role.json)).
- **Folded out of this view:** The 2026-12-15 roles and mechanisms draft is folded in (its five-things table became Context/White box, mechanism binding is rule 2, CFO runtime view is scenario 2; its roles model is superseded by [Operators.tla](models/operators/Operators.tla) and B12's roles door model). Its "solo founder holds every template at once" and upfront configuration proposal were replaced by rule 1 and on-need addition (Torian, 14:47Z). Step 1 of template derivation became "decide steps" because decision is not an output type.
- **Proposed (for Torian's approval in the PR body):** holding kind schema and worker-kind fold, person-pointer kind lifecycle, step-up threshold defaults, and compensating-control record shape.

## 11. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the holding kind and this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | [rules](#rules) 9; [models](#7-models) noPinGuard |
| 2 | answered | [rules](#rules) 6 (role narrows, holdings narrow); [models](#7-models) noNarrow |
| 3 | answered | [Adding operators](#adding-operators-compensating-controls-and-template-derivation): a detector proposes, a person appoints; nothing appoints itself; [models](#7-models) (Detect, ProposeP, AppointP) |
| 4 | answered | no person holder: the decision goes to the CEO ([rules](#rules) 5) |
| 5 | answered | [rules](#rules) 5 (climb on deadline); [models](#7-models) (Climb). An unanswered proposal stays with the CEO and changes nothing |
| 6 | answered | the door's idempotence check runs first ([B12](../B12-authority-and-threat-model/README.md) section 3) |
| 7 | answered | a worker's write is checked by the door and its drafts held for a person; for a solo founder, the compensating controls of [White box](#adding-operators-compensating-controls-and-template-derivation) |
| 8 | answered | [rules](#rules) 10 (run budget within holding budget); the expiry timer |
| 9 | answered | only a person's act under the business's name ([B12](../B12-authority-and-threat-model/README.md) section 3, check 5); a worker's outside credential is revoked with its holding |
| 10 | answered | two holders of one role: the door's serialized inbox admits the first decide act and refuses the second, because a decided decision has no decide move ([B12](../B12-authority-and-threat-model/README.md) section 3, check 4) |
| 11 | answered | [rules](#rules) 8 (carry to delegates); [models](#7-models) noCascade; the worker's run parks |
| 12 | answered | [rules](#rules) 3, 4 and 11; [models](#7-models) cachedRoute and roleOnly |

## 12. Open work

### Objects with no node kind yet

holding, person pointer, operator proposal (a decision of B6's kind, so it may need none), team.

### Binding and what is left

The build needs, in D views: the holding kind and its door check ([D1](../D1-the-levels-in-effect/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md)); the agent runtime reading holdings ([D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md)); decision addressing and the climb in the door ([D4](../D4-durability-cluster-and-workers/README.md)).

Not built: the holding kind and the worker kind's fold into it; the person pointer kind; decisions addressed to a role, resolved at decide time, and the climb to the CEO; the carry to delegates; template versions and pinning; run budgets bounded by holding budgets; the four need detectors and operator proposals; compensating controls; template derivation; "operator" as an ontology noun with a retired pattern for the other senses, and "operator console" renamed there.
