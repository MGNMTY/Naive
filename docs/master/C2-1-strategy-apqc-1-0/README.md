# C2.1 Strategy (APQC 1.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive first |
| Verification method | none |
| Evidence | contracts/strategy-contracts.md |
| Encoded as schema | no |
| Implemented | no |
| Sources | 7 4. The contract each process should have (outputs only; inpu; 7 5. Runtime view: the founder settles the mission (1.2.1); 7 8. A constraint from the 2026-11-27 decision; 19 1. What the pilot decides; 19 2. The tree; 19 3. Level 1: the boundary; 19 4. Ownership, placed by T8; 19 6. Master and key documents; 19 9. Runtime view: the founder opens Strategy for the first ti; 19 11. The 28 unowned reads (decided 15:12Z: delete first, own  |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 7: 4. The contract each process should have (outputs only; inputs follow from them) (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 4. The contract each process should have (outputs only; inputs follow from them)

| Process | Output today | Output it should declare (element) | Membership |
|---|---|---|---|
| 1.1.1 Assess the external environment | competitor, industry-anatomy | + market-analysis (E9 TAM/SAM/SOM, E10 trends) | fits 1.1.1 activities (analyze market, trends) |
| 1.1.2 Survey market, customer needs | validation-problem | unchanged (E6, E7) | holds |
| 1.1.3 Assess the internal environment | constraints | + swot strengths and weaknesses (E21, E22) | fits |
| 1.1.4 Establish strategic vision | none | vision (E3) and the goal of kind venture (the telos) | fits; APQC's verb is establish |
| 1.2.1 Develop overall mission statement | none | mission (E2) | fits exactly |
| 1.2.1 (activity to add) | none | values, including what the business will not do (E4) | needs the membership test: no APQC activity names values |
| 1.2.2 Define and evaluate strategic options | none | swot opportunities and threats (E23, E24), value-proposition (E8, E13) | fits |
| 1.2.3 Set long-term strategy | none | strategic plan as a document rung built from the above, no record of its own | a document, not a record (re-derive: a key document, [B9](../B9-documents-and-snapshots/README.md)) |
| 1.2.6 Develop and set objectives | goal | unchanged (E25, E26) | holds |
| 1.2.8 Customer experience strategy | icp | the customer stakeholder profile (decided: icp merges into it) | holds (re-derive: owner, see To re-derive 1) |
| 1.3.1, 1.3.3 Develop and select initiatives | goal | strategic-initiative (E27, E28) | fits; today they write goals instead |
| 1.3.4 Establish high-level measures | goal | goal measures (E29) | holds |
| 1.4.1, 1.4.2 Develop and maintain business models | none | business-model (E14 to E20) | fits exactly |
| 1.4.3 Business model governance | none | decisions only, on purpose: a control on 1.4.1 and 1.4.2 | control, not output |
| 1.1.5, 1.2.4, 1.2.5, 1.2.7, 1.2.9, 1.3.5 | none | each is a boundary output or a decision by nature (re-derive: "handoff" is no longer a concept, [C1](../C1-the-venture-and-the-13-functions/README.md) R4) (restructuring, alignment, org design, business unit strategy, communication, execution); outputs belong to the function that performs them | record as boundary outputs, not Strategy records |

With these, all 13 home record types have a producing step, and every Strategy document's sections read only produced records. The venture record's fields (name, location, form, industry) are produced by intake at level 0, from the founder, an outside party through the router.

<!-- from section 7: 5. Runtime view: the founder settles the mission (1.2.1) (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 5. Runtime view: the founder settles the mission (1.2.1)

Trigger: `naive workflow run strategy/1-2-1-develop-overall-mission-statement` (built). (re-derive: the route `foundation/mission` versus a section of process group 1.2's master record, [B7](../B7-ownership-and-master-records/README.md).) Where: the founder's machine or the hosted working copy; the model outside.

1. The runner opens a workflow run (node workflow-run: none to running; built). Route `foundation/mission` is locked until the pre-registration is live, then open.
2. `define-current-business` (generate): the agent reads the problem, the customer profile and the goal of kind venture, drafts three sentences. Writes nothing (should declare none; it is input to the next step).
3. `formulate-mission` (person): the founder chooses or rewrites; the step writes `foundation/mission` through the router as the person. Today it writes nothing declared (not built: the declared write). The mission record moves none to drafted to accepted on the shared document lifecycle (not built: mission has no `transitions` block).
4. An agent's draft of the mission is held at the gate as any write of a person's record is (built); only the founder accepts it.
5. Failure: the founder does not answer. With `--wait` the run waits durably for the person (built; how: [D1](../D1-the-levels-in-effect/README.md)); without it the step is skipped and stays on the skipped ledger (built). The route stays open; nothing downstream that reads the mission is unlocked.
6. End: mission accepted, the run finished, the one-pager and business plan sections that read E2 render from it.

No new state logic: the mission uses the shared document lifecycle that is already model-checked, so no TLA+ model is added here.

<!-- from section 7: 8. A constraint from the 2026-11-27 decision (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 8. A constraint from the 2026-11-27 decision

On 2026-11-27 Torian left the process workflows' writes undeclared for twelve routes (telos, markets, industries, sitemap, design system, publish terms, product capabilities, validation solution, pricing, go-to-market, interviews, plan), because the prerequisite lock refuses a write to a route that only blocked workflows write, and the process workflows wait on the intake meeting. Declaring the telos write in 1.1.4 alone would lock the telos behind the intake that drafts it: a deadlock.

Today's decision (person steps declare their writes) keeps that 11-27 rule safe only if every first producer declares too: the intake step that drafts the telos (the goal of kind venture) and the venture record's fields declares that write, so the route always has one writer that is not blocked. The check "home produced" must therefore also check "first producer unblocked": for each element home, at least one declared writer whose `requires` the venture can meet from nothing. Checked with TLC 2.19 (`models/prereq-lock/`): with the intake declaring its telos write (`PrereqLock.cfg`) no error, 3 states, every run reaches telos written and intake closed. With only 1.1.4 declaring it (`PrereqLockOnlyProcess.cfg`) `NoDeadlock` breaks in the initial state: the telos route is locked because its only declared writer waits on an intake that cannot close without the telos. That path is the failure scenario of the runtime view: today it is avoided only because nobody declares the write, which is the defect section 2 found.

<!-- from section 19: 1. What the pilot decides (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 1. What the pilot decides

Strategy is the first function written as modules, so it settles four things for all 13:

1. What the level 1 module declares at the boundary, using real record types.
2. Which level owns each Strategy record type, by T8 as amended (lowest common ancestor of the writers, never below level 2).
3. What a level 2 and a level 3 module look like in code.
4. Which of today's arrows break checks C1 to C5 (planned, in the not-built list), so each one becomes a design fix, not a surprise at build time.

<!-- from section 19: 2. The tree (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 2. The tree

```mermaid
flowchart TB
  V[0 Venture: intake, router, timeline]
  V --> S[1.0 Develop Vision and Strategy]
  S --> G1[1.1 Define the business concept and long-term vision]
  S --> G2[1.2 Develop business strategy]
  S --> G3[1.3 Develop and measure strategic initiatives]
  S --> G4[1.4 Develop and maintain business models]
  G1 --> P111[1.1.1 external] & P112[1.1.2 market and needs] & P113[1.1.3 internal] & P114[1.1.4 vision] & P115[1.1.5 restructuring]
  G2 --> P121[1.2.1 mission] & P122[1.2.2 options] & P123[1.2.3 long-term] & P126[1.2.6 objectives] & P128[1.2.8 customer experience] & P12x[1.2.4, 1.2.5, 1.2.7, 1.2.9 boundary only]
  G3 --> P131[1.3.1 to 1.3.7]
  G4 --> P141[1.4.1 develop] & P142[1.4.2 maintain] & P143[1.4.3 governance: a control]
```

4 process groups, 24 processes, 82 activities, 19 tasks. APQC names and ids stay verbatim. The one added activity is "define values and what the business will not do" under 1.2.1 (decided 05:24Z, still subject to the membership test).

<!-- from section 19: 3. Level 1: the boundary (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 3. Level 1: the boundary

Only this module names another function's record types (C1). Every row below comes from the measured reads and writes ([assessments](../outside-the-design/assessments.md)), after the fixes decided with sections 7 and 8 (requirement moved to Products, icp merged into the customer stakeholder profile).

| Arrow | Record types | From or to |
|---|---|---|
| Input | product, product-capability | Products |
| Input | market-anatomy, marketing-brand, marketing-sitemap, marketing-message | Marketing and Sales |
| Input | budget, spend-register, money-summary (derived), ownership (cap table), exit | Finance |
| Input | team-plan, validation-team | Human Capital |
| Input | bug | Customer Service |
| Input | founder, venture fields | Venture (intake, level 0) |
| Control | decision rights, venture phase, publication policy | Venture and Risk |
| Output | goal, strategic-initiative | every function (as a control: objectives and the initiatives they fund) |
| Output | mission, vision, values, value-proposition | Marketing and Sales, External Relationships (as controls on wording) |
| Output | stakeholder profiles (customer, investor, lender, employee, cofounder) | the port functions that match prospects ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) |
| Output | business-model | Finance, Products |
| Mechanism | strategy agent, the founder (person-only acts) | roles |

Binding sketch, specific to the Effect platform (re-derive: belongs with [D2](../D2-element-and-record-type-modules-in-effect/README.md)):

```ts
// functions/strategy/1.0.ts (shape only, not built)
export default element({
  id: "1.0",
  inputs: [
    importRef("products/product"), importRef("products/product-capability"),
    importRef("finance/budget"), importRef("finance/money-summary"), importRef("finance/ownership"),
    importRef("human-capital/team-plan"), /* ... the table above */
  ],
  controls: [importRef("venture/decision-rights"), importRef("venture/phase")],
  outputs: ["strategy/goal", "strategy/strategic-initiative", "strategy/mission", /* ... */],
  mechanism: { roles: ["strategy-agent", "founder"] },
  children: [g1_1, g1_2, g1_3, g1_4],
  wiring: [
    hand("finance/budget", { to: ["1.3"] }),
    hand("products/product", { to: ["1.1", "1.2"] }),
    pass("1.1", "strategy/validation-problem", { to: ["1.2"] }),
    pass("1.2", "strategy/goal", { to: ["1.3"] }),
    pass("1.2", "strategy/value-proposition", { to: ["1.4"] }),
  ],
})
```

`hand` passes a boundary input down to named children. `pass` wires one child's output to its siblings. A child that is not named gets nothing (C2).

<!-- from section 19: 4. Ownership, placed by T8 (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 4. Ownership, placed by T8

Writers are counted after the decided fixes (each person step declares its writes).

| Record type | Writers | Owner |
|---|---|---|
| competitor, industry-anatomy, market-analysis | 1.1.1 | 1.1 |
| validation-problem | 1.1.2 | 1.1 |
| constraints | 1.1.3 | 1.1 |
| vision | 1.1.4 | 1.1 |
| mission, values | 1.2.1 | 1.2 |
| value-proposition | 1.2.2 | 1.2 |
| customer stakeholder profile | 1.2.8 (and 1.1.2 today, see finding 3) | 1.2 if 1.1.2 stops writing it, else 1.0 (re-derive: [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) owns it at 1.1 with 1.1.4.2 the only writer) |
| strategic-initiative | 1.3.1, 1.3.3 | 1.3 |
| business-model | 1.4.1, 1.4.2 | 1.4 |
| swot | 1.1.3 (strengths, weaknesses), 1.2.2 (opportunities, threats) | 1.0 (written across groups) |
| goal (organizational objectives) | 1.2.6 only; 1.3.4 writes measures onto initiatives, not goals | 1.2 (decided 15:11Z) |


<!-- from section 19: 6. Master and key documents (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 6. Master and key documents

One master document per process group, titled from the head noun of its APQC name, with one section per process and an activity subsection only when it makes a record ([B9](../B9-documents-and-snapshots/README.md)).

| Group | Master document | Sections that render records |
|---|---|---|
| 1.1 | Business concept and long-term vision | 1.1.1 to 1.1.4 (1.1.5 is boundary only) |
| 1.2 | Business strategy | 1.2.1, 1.2.2, 1.2.6, 1.2.8; 1.2.3 renders the others |
| 1.3 | Strategic initiatives | 1.3.1 to 1.3.4, 1.3.6 |
| 1.4 | Business models | 1.4.1, 1.4.2; 1.4.3 shows the governing decisions |

Key documents declared at 1.0 and compiled from the records above: one-pager, business plan, pitch deck, SWOT. The business plan and pitch deck also cite Finance and Products records, so 1.0 must declare those as inputs. A key document reads only what level 1 declares.

<!-- from section 19: 9. Runtime view: the founder opens Strategy for the first time (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 9. Runtime view: the founder opens Strategy for the first time

Trigger: after intake, the founder asks for the business strategy master document. Where: the hosted Naive platform. The model is outside, and the founder is outside.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder
  end
  box Hosted (Naive platform)
    participant D as master doc 1.2
    participant P as 1.2.1 program
    participant R as router and request node
    participant Q as 1.2.8 program
  end
  F->>D: open "Business strategy"
  D->>P: render needs mission (missing)
  P->>R: import stakeholder-profile (B8: a miss climbs)
  R-->>P: missing: owner 1.2 via 1.2.8, ready true (re-derive: owner 1.1 per C3)
  Note over R: request profile: none to requested; route strategy/business-strategy/stakeholder-profile: locked
  R->>Q: start (validation-problem handed by 1.0 from 1.1 exists)
  Q->>R: write stakeholder-profile (draft, held at gate)
  R->>F: decision card: accept customer profile
  F->>R: signed act: accept
  Note over R: profile: drafted to accepted; request: made; route open
  R->>P: resume
  P->>F: decision card: choose or rewrite mission (draft attached)
  F->>R: signed act: mission
  P->>F: decision card: values and what the business will not do
  F->>R: signed act: values
  Note over R: mission, values: none to accepted
  R->>D: render sections 1.2.1, 1.2.8
  alt founder does not answer
    Note over P: durable wait (D1); the doc section shows the request chain
  end
```

Failure path (from `ImportRequest` `NoLock.cfg`): if 1.2.8 started before validation-problem existed, it would draft a profile with no problem behind it. The prerequisites lock refuses that start, and the document shows "waiting on 1.1.2: survey market" instead of an empty section.

Built or not: the router, the gate, decision cards, the durable wait for a person and the prerequisites lock are built. `element`, `hand`, `pass`, the import and its missing-record error ([B8](../B8-inputs-import-fail-request/README.md); Effect names in [D2](../D2-element-and-record-type-modules-in-effect/README.md)), the request node, the master document view and checks C1 to C5 are not built.

<!-- from section 19: 11. The 28 unowned reads (decided 15:12Z: delete first, own what survives) (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 11. The 28 unowned reads (decided 15:12Z: delete first, own what survives)

The 28 reads cover 12 record types. Each one was tested the same way: does the PCF process need it to make its output? If not, the read is deleted.

| Record type | Read by | Verdict | Why |
|---|---|---|---|
| lead-plan | 1.1.3, 1.2.4, 1.2.5, 1.2.9, 1.3.1, 1.3.3, 1.3.5, 1.4.3 | delete (8) | It is the plan of our own lead agents (who writes what). It describes the mechanism, not the business, and the element module now declares its mechanism |
| time-box | 1.2.4, 1.3.3, 1.3.5, 1.3.7 | delete (4) | An initiative carries its own dates and project plan (1.3.7 says so). A sprint is project management, not strategy |
| department | 1.1.3, 1.2.4, 1.2.5 | delete (3) | A folder tag from before the 13 functions. The functions are the departments |
| evidence | 1.3.5, 1.3.6 | delete (2) | The result of a check run on the Naive platform. 1.3.6 reviews execution against the initiative's measures, not check results |
| element-owners | 1.2.5, 1.4.3 | delete (2) | Who is accountable for an APQC element becomes the module's mechanism |
| activity-assignments | 1.2.5 | delete (1) | The same: who performs an activity is the module's mechanism |
| pillar | 1.4.3 | delete (1) | There is no schema; it is a dead name |
| delegation | 1.1.3 | delete (1) | Assessing the internal environment does not need decision grants |
| delegation | 1.2.5, 1.4.3 | keep as control (2) | Organizational design and business model governance are about who may decide. Owner: the venture (the founder grants, a person act) |
| decision-rights | 1.4.3 | keep as control (1) | The same. Owner: the venture |
| founder-agreement | 1.1.5 | keep as control (1) | Restructuring is bounded by what the founders agreed. Owner: the venture (signed by persons) |
| publication-policy | 1.2.9 | keep as control (1) | Communicating strategy externally passes the publication gate. Owner: the venture |
| validation-team | 1.2.5 | keep as boundary input (1) | Organizational design needs the skills held and missing. Owner: Human Capital, so 1.0 declares it in its boundary table |

Result: 22 reads are deleted and 6 survive. Five of the survivors are controls owned by the venture's governance. One is an input from Human Capital, which joins the level 1 boundary table above.

Not decided here: whether lead-plan, department, element-owners, activity-assignments and pillar should be retired as record types for every function, because the modules now carry the mechanism. Other functions read them too. That gets asked when the other functions are written.


## Folded out of this view
- Section 19's line "each process group owns a folder and every record is still its own file (section 16.5)": superseded by one master record per process group ([B7](../B7-ownership-and-master-records/README.md)).
- DurableDeferred, importRecord and RecordMissing renamed in plain terms, pointing to [D1](../D1-the-levels-in-effect/README.md), [B8](../B8-inputs-import-fail-request/README.md) and [D2](../D2-element-and-record-type-modules-in-effect/README.md).
- "platform" qualified as the Naive platform (runtime view, the evidence row).
- Old section references replaced by links (B9, C3, A3, assessments, the level 1 boundary table).
- Checks C1 to C5 marked as planned (they sit in the not-built list).

## To re-derive
1. Customer stakeholder profile owner: this view has 1.2.8 writing it (owner 1.2, or 1.0 if 1.1.2 also writes); [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) (verified 04:32Z) owns it at 1.1 with 1.1.4.2 the only writer. If both 1.1 and 1.2 write it, T8 puts the owner at 1.0 (agreed 04:43Z to settle here).
2. Six boundary-only processes are described as "a handoff"; "handoff" is no longer a concept ([C1](../C1-the-venture-and-the-13-functions/README.md) R4: a missing record is a [B8](../B8-inputs-import-fail-request/README.md) request rising to the lowest common ancestor).
3. The strategic plan as a "document rung" should be a key document compiled from records ([B9](../B9-documents-and-snapshots/README.md)).
4. The mission runtime view writes route `foundation/mission`; under [B7](../B7-ownership-and-master-records/README.md) the mission may be a section of process group 1.2's master record.
5. The level 1 TypeScript sketch (`element`, `importRef`, `hand`, `pass`) is a binding to the Effect platform and belongs with [D2](../D2-element-and-record-type-modules-in-effect/README.md); the boundary table stays here.
6. The runtime view's missing-record reply names owner 1.2 via 1.2.8; recheck after item 1.
