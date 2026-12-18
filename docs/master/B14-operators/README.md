# B14 Operators

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel (who performs the work, and who decides) |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform; it says which parts the Naive platform holds and which the box holds |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/operators/Operators.tla`](models/operators/Operators.tla) (design.cfg: no error, 3,336 distinct states; five bug configs each break, section 7) |
| Evidence | [`models/operators/`](models/operators/Operators.tla) |
| Encoded as schema | no |
| Implemented | partly: the role, worker and permission node kinds and the role library exist; the rest is in the line at the end of section 10 |
| Sources | fold thread 2026-12-15 11:42Z to 12:08Z (Torian's definition of operators); 14:47Z and 14:49Z (yes to all five recommendations; founder-only start; operators added on need or projection; digital workers as early employees; separation of duties through compensating controls); the 12-15 roles and mechanisms draft (folded in here); [B12](../B12-authority-and-threat-model/README.md) section 2; [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) section 2; EE-235, EE-300, EE-308, EE-309 |
| Fold pass | new 2026-12-15, verified by Torian 14:49Z |
| Drivers ([A0](../A0-architecture-drivers/README.md)) | FD3 (signed acts, one door; only a person decides), FD6 (decisions), FD1 (one graph) |

Standards: ISO/IEC/IEEE 15288 and [12207](ref:iso-iec-ieee-12207) (operator), [ArchiMate](ref:archimate) 3.2 (active structure: business actor, business role, assignment), IDEF0 (mechanism), NIST INCITS 359 role-based access control, COSO internal control (separation of duties, compensating controls), RACI.

## 1. What operators are

An **operator** is whoever performs the business's operations: a person or a digital worker, acting through a role. ISO/IEC/IEEE 15288 defines an operator as an "individual or organization that performs the operations of a system" (wording as the NIST glossary quotes it. The clause in the current edition is to verify). Here the system is the business, and the definition is widened to include a digital worker.

**Operators** is the category that holds them, and it is a third axis beside APQC's two categories:

| Axis | Answers | Examples |
|---|---|---|
| Operating processes (APQC 1.0 to 6.0) | what we do for customers | develop products, sell, deliver |
| Management and support services (APQC 7.0 to 13.0) | what keeps the business running | finance, people, IT, risk |
| **Operators** | **who does it, and who decides** | roles, holdings, people, digital workers |

ArchiMate draws the same line between behaviour and active structure, and IDEF0 draws it as the mechanism arrow. APQC's two categories differ by their nouns, not their verbs (analysis of 2026-12-15 12:09Z), so neither says who acts.

Operators is **cross-cutting, not a function** (Torian, 11:50Z). It has no processes of its own. Hiring, appointing and ending are work, and they stay in Human capital, which writes holdings. Every element's mechanism slot points into operators.

## 2. The name

A bare "operator" in the master design, the READMEs and user-facing text means only section 1. The other senses are renamed or qualified:

| Sense | Resolution |
|---|---|
| the people who run a deployment ([D9](../D9-observability/README.md)) | "the Naive platform's on-call staff" |
| the company that runs a channel ([A4](../A4-how-people-reach-the-box-channels-and-harnesses/README.md)) | "channel provider", matching the connection record's provider ([B12](../B12-authority-and-threat-model/README.md) section 4) |
| a kind of person in the venture (EE-082's person kinds) | removed by the five-step pass: holdings replace person kinds |
| comparison and license-expression operators in code | mathematical sense; prose always qualifies them ("comparison operator") |
| "operator console" in the ontology | "console", renamed with the ontology noun (section 10) |
| a formula's operator ([B4](../B4-output-types-and-derivation/README.md)) | gone: typed formulas were dropped on 2026-12-15 |

## 3. Three layers

A fact about this business goes in the box. A rule for every business goes on the Naive platform (decided 2026-12-14 10:21Z).

| Layer | What | Where | Changed by |
|---|---|---|---|
| 1. Definition | role definitions (acts, decision classes, default limits), operator templates, stock worker kinds (steps, prompt texts, allowed tools), each versioned | the Naive platform, shared by every business | Naive pull requests |
| 2. Configuration and holding | the business's own roles; each role's configuration (ceiling of limits, decision rights, tooling); holdings (who holds which role, with what limits, pinned to which template version, sponsored by whom); person pointers; a worker holding's instructions, tools, budget, schedule and model adapter | the box, through the door | a person's signed act, proposed by code (section 6) or by Human capital |
| 3. Execution | the person's own device; the model provider, harness and compute that run a worker | outside, through ports ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md): mechanism) | not by Naive |

**The agent runtime** is Naive platform engine code, like the door and the step runner, because it is the same for every business. It reads the operator configuration in the box at each act, runs the worker's program durably and calls a model through the model port. Operators is what the runtime reads, not where it lives. Its binding belongs in [D3](../D3-models-and-ai/README.md) and [D4](../D4-durability-cluster-and-workers/README.md).

**Digital workers are a business's early employees** (Torian, 14:47Z). A business configures each one as it needs: its instructions, tools, budget and schedule sit on its holding, and a business may define its own roles for them. No configuration gives a worker a person-only act.

## 4. The objects

Every operator object is a node kind with a statechart, or a read derived on demand.

| Node kind | Layer | States |
|---|---|---|
| role | 1, or 2 for a business's own role | proposed, temporary, durable, retired |
| role configuration (today's `permission` kind) | 2 | drafted, active, widening, superseded |
| holding | 2 | proposed, held, suspended, ended; an expiry timer ends it |
| person pointer | 2 | invited, joined, suspended, removed, moved only by acts through the door |
| decision ([B6](../B6-decisions/README.md)) | 2 | B6's lifecycle, with the role it is addressed to |

**A digital worker is a holding** (Torian's yes, 14:49Z). A holding's holder is a person pointer or a worker. A worker's sponsor, deployer, expiry, budget, schedule, instructions and model adapter are fields of its holding. So every actor has one lifecycle and one place for its limits, and today's separate worker kind folds into holding.

Derived reads, never stored: a role's **decision inbox** (open decisions addressed to it), the **org chart** (holdings drawn as a tree, workers marked as agents), and the **operator proposals** of section 6.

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

## 5. Rules

1. **A business starts with one operator.** The founder holds the level 0 accountable role, the CEO, from the first act. No other holding exists until a person appoints one.
2. **A mechanism names a role, never a person.** Each step names its engine (person, judge, model or code), and each task's performer resolves to a role ([B15](../B15-programs/README.md)).
3. **A decision is addressed to a role, and resolves to a holder when it is taken,** not when it is raised. Resolving at raise time lets a suspended holder decide (bug path 3).
4. **Only a person holder decides.** A worker may hold the same role and draft and recommend, but the door admits a decide act only from a person whose holding of the addressed role is held. "Anyone holding the role" lets a worker decide (bug path 4).
5. **A decision no person can take goes to the CEO.** If no person holds the addressed role when it is raised, it goes straight to the CEO. If the holder is suspended, ended or misses the deadline, it climbs there. This is the same climb as a person step that is never answered ([B15](../B15-programs/README.md) section 8).
6. **A holding narrows its role's configuration, and narrows with it.** Narrowing a role configuration narrows every holding of that role in the same act (bug path 2).
7. **Delegation never widens.** A holder may delegate part of a holding, never more than it holds, and the delegate's holding names its sponsor.
8. **Suspending or ending a holding carries to its delegates in the same act** (bug path 1).
9. **A holding is pinned to the template version it was appointed under.** A new template version on the Naive platform reaches a holding only when a person adopts it. A version stays loaded while any live holding is pinned to it, the same rule as program versions ([B15](../B15-programs/README.md) section 8.1. Bug path 5).
10. **A run's budget never exceeds its worker holding's budget.** The holding's budget is the ceiling. Each run spends from what is left of it ([B11](../B11-outcomes-and-cost-metering/README.md) meters the spend).
11. **The door reads only the box.** Account status on the Naive platform reaches the box only as an act, and the platform's permission cache is never read by the door ([B12](../B12-authority-and-threat-model/README.md) section 3).
12. **A role's configuration or a holding's limits may require step-up** for a kind of decision or above an amount, including a decision made through a connector such as a payment: the door then admits that act only with a fresh passkey assertion with user verification, not the holder's session key alone. Off unless a person sets it (EE-342, [B12](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery) section 8). Ending or suspending a holding revokes the holder's session keys in the same act. Not built: step-up in role configuration and holding limits.

## 6. Adding operators, and the templates behind them

**Operators are added only when a need shows up or a projection calls for one** (Torian, 14:47Z). There is no upfront set of roles per business. Code proposes "you may need a CFO" from detectors, and a person appoints:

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

## 7. Model check

[`models/operators/Operators.tla`](models/operators/Operators.tla): the founder holds CEO from the start. A detector may find a need for a CFO. Code proposes P and the founder appoints; P may delegate part of the holding to worker W. The CFO role configuration has a ceiling of limits, the CFO template has versions on the Naive platform, and one decision is addressed to a role. The door reads only the actor's own holding, so the rules hold only if the structure keeps holdings true.

Rules: `Authorized` (every admitted payment was within the role ceiling, the holding and, for a delegate, its live sponsor's holding), `DecidedByHolder`, `PersonDecides`, `HoldingWithinRole`, `DelegationCovered`, `PinnedLoaded`, and no deadlock.

| Config | Shape | Result |
|---|---|---|
| design.cfg | rules 1 to 9 | all rules hold, 3,336 distinct states |
| noCascade.cfg | suspending P leaves its worker acting | `DelegationCovered` breaks in 5 steps, `Authorized` in 6 |
| noNarrow.cfg | the role narrows but holdings keep their limits | `HoldingWithinRole` breaks in 4 steps, `Authorized` in 5 |
| cachedRoute.cfg | the decision is routed to the holder when raised | `DecidedByHolder` breaks in 6 steps |
| roleOnly.cfg | anyone holding the role may decide | `DecidedByHolder` and `PersonDecides` break in 6 steps |
| noPinGuard.cfg | a template version is retired while a holding is pinned to it | `PinnedLoaded` breaks in 5 steps |

Bug paths:

1. noCascade: a need is found. Code proposes P. The founder appoints P; P delegates to a worker; P's holding is suspended but the worker keeps acting. A payment by the worker is admitted.
2. noNarrow: P is appointed. The business narrows the CFO role's limits; P pays above the new ceiling and the door admits it.
3. cachedRoute: P is appointed. A decision is raised to the CFO role and routed to P; P is suspended; P decides.
4. roleOnly: P is appointed and delegates to a worker. A decision is raised to the CFO role. The worker decides.
5. noPinGuard: P is appointed under template v1. The Naive platform publishes v2. It retires v1 while P's holding is still pinned to it.

The design chart, drawn from chart.cfg (one amount, 356 states, so it fits the chart budget. Design.cfg checks two amounts):

```mermaid
stateDiagram-v2
  direction LR
  state "At the same time" as all {
    state "CFO holding" as r0 {
      s0: Not held
      s1: Not held, need found
      s2: Proposed
      s3: Held
      s4: Ended
      s5: Suspended
      [*] --> s0
      s0 --> s1: a detector finds a need for a CFO
      s1 --> s2: code proposes P as CFO
      s2 --> s3: the founder signs the appointment
      s3 --> s4: P's holding ends, and its worker with it
      s3 --> s5: P's holding is suspended, and its worker with it
      s5 --> s3: P's holding is resumed
      s5 --> s4: P's holding ends, and its worker with it
    }
    --
    state "Digital worker" as r1 {
      s6: No worker
      s7: Acting
      s8: Ended
      s9: Suspended
      [*] --> s6
      s6 --> s7: P delegates part of the holding to a worker [when CFO holding is Held]
      s7 --> s8: P's holding ends, and its worker with it or the worker is ended
      s7 --> s9: the worker is suspended or P's holding is suspended, and its worker with it
      s8 --> s7: P delegates part of the holding to a worker [when CFO holding is Held]
      s9 --> s7: the worker is resumed [while P holds]
      s9 --> s8: P's holding ends, and its worker with it or the worker is ended
    }
    --
    state "Decision" as r2 {
      s10: No decision
      s11: Open, with the CEO (founder)
      s12: Decided
      s13: Open, with the CFO role
      [*] --> s10
      s10 --> s11: a decision is raised with no person holding CFO, so it goes to the CEO
      s11 --> s12: the founder decides
      s10 --> s13: a decision is raised to the CFO role [when CFO holding is Held]
      s13 --> s12: P decides as CFO [when CFO holding is Held]
      s13 --> s11: the CFO is not holding or does not answer in time, so it climbs to the CEO
    }
  }
```

Left out of the model: more than one role per holder, teams, compensating controls, budgets (rule 10 is a plain bound), the account lifecycle on the Naive platform (the roles door model of [B12](../B12-authority-and-threat-model/README.md)) and worker expiry ([B12](../B12-authority-and-threat-model/README.md), WorkerReach). Hidden on the chart: payments, refusals, narrowing and template versions, which stay inside one chart state.

## 8. Runtime view

Every step runs on the hosted Naive platform unless it says otherwise (2026-12-15 07:33Z: no local boxes).

### Scenario 1. First run: a solo founder starts a business

Trigger: the founder creates the business. Actors: the founder, the door. End state: one operator, the founder as CEO. Every decision goes to them.

1. The founder signs the create act on their device. The door admits it. Venture: absent to created.
2. In the same act, the founder's holding of the CEO role: absent to held, pinned to the current CEO template version.
3. No other holding is proposed. Every decision raised later in any function's scope is addressed to its role, finds no person holder and goes to the CEO's inbox (rule 5).

```mermaid
sequenceDiagram
  box Local
    participant F as Founder (device key)
  end
  box Hosted, the Naive platform
    participant D as Door
    participant I as CEO decision inbox (derived)
  end
  F->>D: signed create act
  Note over D: venture: absent to created. CEO holding: absent to held (pinned v1)
  D-->>I: later decisions with no person holder go here
```

### Scenario 2. Main path: a need is found and a CFO is added

Trigger: the decision load detector finds that Finance decisions reaching the CEO passed the line the business set. Actors: the detector (code), the founder, P.

1. The detector's read raises a proposal: "you may need a CFO", with the evidence (the decisions it counted). Proposal decision: absent to recommended, addressed to the CEO.
2. The founder signs the appointment: role CFO, holder P's pointer, limits within the CFO role configuration. CFO holding: absent to proposed to held, pinned to the current template version.
3. A Finance decide step raises a decision addressed to the CFO role. Decision: absent to recommended, addressed to CFO. It shows in P's inbox.
4. P signs the decide act. The door checks idempotence, P's signature, P's pointer joined, P's CFO holding held, and the act within its limits. Decision: recommended to decided.
5. Failure (bug path 3, refused): P's holding was suspended after the raise. The door resolves the role at decide time, refuses P's act with a typed error, and the decision climbs to the CEO.

```mermaid
sequenceDiagram
  box Hosted, the Naive platform
    participant X as Detector (code)
    participant D as Door
    participant S as Step runner
  end
  box Local
    participant F as Founder (device key)
    participant P as P (device key)
  end
  X->>D: proposal: you may need a CFO (with evidence)
  Note over D: proposal decision: absent to recommended, addressed to CEO
  D-->>F: card in the CEO inbox
  F->>D: signed appointment of P as CFO
  Note over D: CFO holding: proposed to held (pinned to current template)
  S->>D: raise decision, addressed to role CFO
  Note over D: decision: absent to recommended
  D-->>P: card in the CFO inbox
  P->>D: signed decide act
  alt P's CFO holding is held and the act is within limits
    Note over D: decision: recommended to decided
  else P was suspended after the raise
    Note over D: refused, typed error. decision climbs to the CEO
    D-->>F: card in the CEO inbox
  end
```

### Scenario 3. Loop: a digital worker's scheduled run

Trigger: the schedule on a worker holding (a weekly cash report the CFO delegated). Actors: the agent runtime, the model provider (outside). The loop ends when the program finishes, the run's budget is spent, or the holding is no longer held.

1. Each turn, the runtime reads the worker holding and its sponsor's holding from the box. Worker holding: held, read only.
2. At start, the run's budget is set no higher than what is left of the holding's budget (rule 10).
3. A model step calls the model port with the holding's adapter (outside. The business's own key through the gateway, or ours by choice. The spend is metered). The model's answer is a proposal and never picks the next step.
4. The worker's write goes to the door, which checks the worker's own holding: held, unexpired, within limits. A person-only act is held at the gate for a person.
5. Failure: the sponsor's holding is suspended mid-run. Rule 8 suspends the worker holding in the same act, and the worker's outside credential is revoked in that act ([B12](../B12-authority-and-threat-model/README.md) section 6). The next write is refused and the run parks. Nothing it wrote before is undone.

```mermaid
sequenceDiagram
  box Hosted, the Naive platform
    participant R as Agent runtime
    participant D as Door
  end
  box Outside
    participant M as Model provider
  end
  loop until the program ends, the run budget is spent, or the holding is not held
    R->>D: read worker holding and sponsor holding
    R->>M: model step (holding's adapter, metered)
    M-->>R: answer (a proposal)
    R->>D: write
    alt worker holding held and within limits
      Note over D: target node moves
    else sponsor was suspended
      Note over D: worker holding: held to suspended in the sponsor's act. write refused, credential revoked
    end
  end
```

### Scenario 4. The TLC bug path, refused: a worker outlives its sponsor

Bug path 1 without rule 8: P is appointed CFO, delegates payments to a worker, and is suspended. The worker pays and the door admits it, because the worker's own holding still reads held. With rule 8, the act that suspends P also moves the worker holding from held to suspended, so the payment is refused with a typed error.

### Scenario 5. A solo founder approves a payment they also record

Trigger: the founder, as CEO, approves a payment, and as the only person also records it. Separation of duties cannot hold. The door admits the act, records the conflict on the timeline and applies the business's compensating control: the act takes effect after the set delay, and a worker reviewer flags anything unusual for the founder. The worker never decides. When a second person joins, the separation conflict detector proposes splitting the duty.

### Scenario 6. A lead agent tries to make a role durable (the AgentPromotes bug path)

Trigger: the IT lead adopted a bookkeeping role as temporary and now tries to make it durable. The role kind refuses the agent's promote, because only a person makes a role durable (`DurableNeedsPerson`). The lead proposes the promotion instead, and a person accepts the promote-role decision. Node: role, temporary to durable. Without the refusal (`AgentPromotes.cfg` of [`Role.tla`](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/role/Role.tla)), a role becomes durable with no person, in one step after adoption. The role's build contract is [the role contract](kinds/role.json) (D11, EE-348).

The design gives `propose` to code (a detector or a lead's draft) and `adopt` to a person. The code opens both to anyone, so an agent's adopt is held for a person.

Not built (owner F-master): `propose` sent only by code and `adopt` only by a person, for the role kind.

### Objects with no node kind yet

holding, person pointer, operator proposal (a decision of B6's kind, so it may need none), team.

## 9. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the holding kind and this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | [rules](#5-rules) 9; [model](#7-model-check) noPinGuard |
| 2 | answered | [rules](#5-rules) 6 (role narrows, holdings narrow); [model](#7-model-check) noNarrow |
| 3 | answered | [section 6](#6-adding-operators-and-the-templates-behind-them): a detector proposes, a person appoints; nothing appoints itself; [model](#7-model-check) (Detect, ProposeP, AppointP) |
| 4 | answered | no person holder: the decision goes to the CEO ([rules](#5-rules) 5) |
| 5 | answered | [rules](#5-rules) 5 (climb on deadline); [model](#7-model-check) (Climb). An unanswered proposal stays with the CEO and changes nothing |
| 6 | answered | the door's idempotence check runs first ([B12](../B12-authority-and-threat-model/README.md) section 3) |
| 7 | answered | a worker's write is checked by the door and its drafts held for a person; for a solo founder, the compensating controls of [section 6](#6-adding-operators-and-the-templates-behind-them) |
| 8 | answered | [rules](#5-rules) 10 (run budget within holding budget); the expiry timer |
| 9 | answered | only a person's act under the business's name ([B12](../B12-authority-and-threat-model/README.md) section 3, check 5); a worker's outside credential is revoked with its holding |
| 10 | answered | two holders of one role: the door's serialized inbox admits the first decide act and refuses the second, because a decided decision has no decide move ([B12](../B12-authority-and-threat-model/README.md) section 3, check 4) |
| 11 | answered | [rules](#5-rules) 8 (carry to delegates); [model](#7-model-check) noCascade; the worker's run parks |
| 12 | answered | [rules](#5-rules) 3, 4 and 11; [model](#7-model-check) cachedRoute and roleOnly |

## 10. Binding and what is left

No binding is written here. The build needs, in D views: the holding kind and its door check ([D1](../D1-the-levels-in-effect/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md)). The agent runtime reading holdings ([D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md)). Decision addressing and the climb in the door ([D4](../D4-durability-cluster-and-workers/README.md)).

Not built: the holding kind and the worker kind's fold into it; the person pointer kind; decisions addressed to a role, resolved at decide time, and the climb to the CEO; the carry to delegates; template versions and pinning; run budgets bounded by holding budgets; the four need detectors and operator proposals; compensating controls; template derivation; "operator" as an ontology noun with a retired pattern for the other senses, and "operator console" renamed there.

## Folded out of this view

- The 2026-12-15 roles and mechanisms draft (project files, never on main) is folded in: its five-things table is sections 3 and 4, mechanism binding is rule 2, and its CFO runtime view is scenario 2. Its roles model is superseded as evidence by this view's model and B12's roles door model.
- The draft's "a solo founder holds every template at once" and its upfront configuration proposal are replaced by rule 1 and section 6 (Torian, 14:47Z: add operators only on need or projection).
- The 12:02Z plan's step 1 ("elements whose output type is decision") became "decide steps", because decision is not an output type.
