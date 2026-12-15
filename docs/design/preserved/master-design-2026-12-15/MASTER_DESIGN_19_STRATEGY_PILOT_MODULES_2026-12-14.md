# Master design 19: Strategy as element modules, the pilot (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [C2.1](views/C2-1-strategy-apqc-1-0.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only. Nothing here is built and nothing will be until Torian says build. Applies sections 16 and 17 to Strategy (APQC 1.0), using the contracts measured in section 7 (naive main `c45ceaf`, re-checked on `a77381bb`: the Strategy PCF rows are unchanged).

## 1. What the pilot decides

Strategy is the first function written as modules, so it settles four things for all 13:

1. What the level 1 module declares at the boundary, using real record types.
2. Which level owns each Strategy record type, by T8 as amended (lowest common ancestor of the writers, never below level 2).
3. What a level 2 and a level 3 module look like in code.
4. Which of today's arrows break checks C1 to C5, so each one becomes a design fix, not a surprise at build time.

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

## 3. Level 1: the boundary

Only this module names another function's record types (C1). Every row below comes from the measured reads and writes in section 7, after the fixes of sections 7 and 8 (requirement moved to Products, icp merged into the customer stakeholder profile).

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
| Output | stakeholder profiles (customer, investor, lender, employee, cofounder) | the port functions that match prospects (sections 2 and 3) |
| Output | business-model | Finance, Products |
| Mechanism | strategy agent, the founder (person-only acts) | roles |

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

## 4. Ownership, placed by T8

Writers are counted after the section 7 fixes (each person step declares its writes).

| Record type | Writers | Owner |
|---|---|---|
| competitor, industry-anatomy, market-analysis | 1.1.1 | 1.1 |
| validation-problem | 1.1.2 | 1.1 |
| constraints | 1.1.3 | 1.1 |
| vision | 1.1.4 | 1.1 |
| mission, values | 1.2.1 | 1.2 |
| value-proposition | 1.2.2 | 1.2 |
| customer stakeholder profile | 1.2.8 (and 1.1.2 today, see finding 3) | 1.2 if 1.1.2 stops writing it, else 1.0 |
| strategic-initiative | 1.3.1, 1.3.3 | 1.3 |
| business-model | 1.4.1, 1.4.2 | 1.4 |
| swot | 1.1.3 (strengths, weaknesses), 1.2.2 (opportunities, threats) | 1.0 (written across groups) |
| goal (organizational objectives) | 1.2.6 only; 1.3.4 writes measures onto initiatives, not goals | 1.2 (decided 15:11Z) |

Each process group owns a folder and every record is still its own file (section 16.5).

## 5. Level 2 and level 3 in code

A process group wires its processes and owns its folder. A process is one Effect program. It imports only what its parent hands it.

```ts
// functions/strategy/1.2.ts (shape only, not built)
export default element({
  id: "1.2",
  inputs: [importRef("strategy/validation-problem"), importRef("products/product")], // handed by 1.0
  outputs: ["strategy/mission", "strategy/values", "strategy/value-proposition", "strategy/goal",
            "strategy/stakeholder-profile"],
  owns: ["mission", "values", "value-proposition", "stakeholder-profile"],          // folder strategy/business-strategy/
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

A missing `stakeholder-profile` fails with `RecordMissing` and raises one request to 1.2.8 (section 16.6). Mission and values are person-only, so the person steps raise decision cards and an agent never writes them.

## 6. Master and key documents

One master document per process group, titled from the head noun of its APQC name, with one section per process and an activity subsection only when it makes a record (section 18).

| Group | Master document | Sections that render records |
|---|---|---|
| 1.1 | Business concept and long-term vision | 1.1.1 to 1.1.4 (1.1.5 is boundary only) |
| 1.2 | Business strategy | 1.2.1, 1.2.2, 1.2.6, 1.2.8; 1.2.3 renders the others |
| 1.3 | Strategic initiatives | 1.3.1 to 1.3.4, 1.3.6 |
| 1.4 | Business models | 1.4.1, 1.4.2; 1.4.3 shows the governing decisions |

Key documents declared at 1.0 and compiled from the records above: one-pager, business plan, pitch deck, SWOT. The business plan and pitch deck also cite Finance and Products records, so 1.0 must declare those as inputs. A key document reads only what level 1 declares.

## 7. What breaks today, by check

| Check | Breaks on Strategy today | Fix in this design |
|---|---|---|
| C1 Boundary | 45 process reads name another function's record directly | moved up to the 1.0 table in section 3 |
| C2 Supply | 28 reads of record types with no owner (lead-plan, department, delegation, time-box, element-owners, evidence and others) | each gets an owner or is deleted as a read (question 2) |
| C3 Return | 6 workflows outside the PCF (intake, second-door, strategy-review, competitor-review, bet-review, run-experiment) | placed per section 7.3: intake and second-door at level 0, the rest as activities |
| C4 Ownership | goal is written at level 0 and in Strategy | finding 1, question 1 |
| C5 Coverage | 9 of 13 element homes never produced; 90 inputs with no producer | the section 7 output table gives each one a writer |

The counts are the section 7 measures. They get re-measured when the checks exist (not built).

## 8. Findings

1. **Decided 15:11Z (Torian): the "top goal" is retired with the telos.** The PCF never asks for it: 1.1.4 Establish strategic vision writes the vision, and 1.2.6 Develop and set organizational objectives writes the objectives. Every goal is an objective, written by 1.2.6 and owned by 1.2. The goal `kind` value `venture` (a leftover of the 10-30 telos-to-goals migration) goes. Intake only collects the founder's own words, which 1.1.4 reads. This also removes the section 8 special rule: nothing waits on intake to write a goal.
2. **Strategy reads more of Finance than it should.** 1.1.3, 1.2.3 and others read budget, spend-register and money-summary. Under derive-not-read (section 13), Strategy needs one derived figure (runway or cash position), not three registers. Proposed: 1.0 declares only `finance/money-summary` (derived) and ownership.
3. **The customer profile has two writers.** 1.1.2 (survey needs) and 1.2.8 both write it today. If 1.1.2 writes the problem only and 1.2.8 writes the profile, the profile is owned by 1.2 and 1.2 hands it down. Otherwise it rises to 1.0.
4. **Wiring is static.** All of sections 3 to 5 are declarations, and C1 to C5 check them before anything runs. No new state logic, so no new TLA+ model: the run uses the request lifecycle already checked in `models/import-request/`.

## 9. Runtime view: the founder opens Strategy for the first time

Trigger: after intake, the founder asks for the business strategy master document. Where: our hosted platform. The model is outside, and the founder is outside.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder
  end
  box Hosted (platform)
    participant D as master doc 1.2
    participant P as 1.2.1 program
    participant R as router and request node
    participant Q as 1.2.8 program
  end
  F->>D: open "Business strategy"
  D->>P: render needs mission (missing)
  P->>R: importRecord stakeholder-profile
  R-->>P: RecordMissing owner 1.2 via 1.2.8, ready true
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
    Note over P: DurableDeferred waits; the doc section shows the request chain
  end
```

Failure path (from `ImportRequest` `NoLock.cfg`): if 1.2.8 started before validation-problem existed, it would draft a profile with no problem behind it. The prerequisites lock refuses that start, and the document shows "waiting on 1.1.2: survey market" instead of an empty section.

Built or not: the router, the gate, decision cards, DurableDeferred and the prerequisites lock are built. `element`, `hand`, `pass`, `importRecord`, `RecordMissing`, the request node, the master document view and checks C1 to C5 are not built.

## 10. Questions (one at a time, on cards)

1. Decided 15:11Z: retire the top goal; 1.1.4 writes the vision, 1.2.6 writes objectives (goals), owned by 1.2.
2. Decided 15:12Z: delete first, own what survives (section 11: 22 deleted, 6 kept).
3. Decided 15:15Z (Torian): records move to their owner's folder, and the folder is NAMED, never numbered: strategy/business-strategy/mission, not strategy/1.2/mission. The name is the same head-noun title as the master document (section 6): business-concept-and-long-term-vision, business-strategy, strategic-initiatives, business-models. APQC ids stay inside the modules. Names must be unique within a function, which a check enforces (not built).

## 11. The 28 unowned reads (decided 15:12Z: delete first, own what survives)

The 28 reads cover 12 record types. Each one was tested the same way: does the PCF process need it to make its output? If not, the read is deleted.

| Record type | Read by | Verdict | Why |
|---|---|---|---|
| lead-plan | 1.1.3, 1.2.4, 1.2.5, 1.2.9, 1.3.1, 1.3.3, 1.3.5, 1.4.3 | delete (8) | It is the plan of our own lead agents (who writes what). It describes the mechanism, not the business, and the element module now declares its mechanism |
| time-box | 1.2.4, 1.3.3, 1.3.5, 1.3.7 | delete (4) | An initiative carries its own dates and project plan (1.3.7 says so). A sprint is project management, not strategy |
| department | 1.1.3, 1.2.4, 1.2.5 | delete (3) | A folder tag from before the 13 functions. The functions are the departments |
| evidence | 1.3.5, 1.3.6 | delete (2) | The result of a check run on the platform. 1.3.6 reviews execution against the initiative's measures, not check results |
| element-owners | 1.2.5, 1.4.3 | delete (2) | Who is accountable for an APQC element becomes the module's mechanism |
| activity-assignments | 1.2.5 | delete (1) | The same: who performs an activity is the module's mechanism |
| pillar | 1.4.3 | delete (1) | There is no schema; it is a dead name |
| delegation | 1.1.3 | delete (1) | Assessing the internal environment does not need decision grants |
| delegation | 1.2.5, 1.4.3 | keep as control (2) | Organizational design and business model governance are about who may decide. Owner: the venture (the founder grants, a person act) |
| decision-rights | 1.4.3 | keep as control (1) | The same. Owner: the venture |
| founder-agreement | 1.1.5 | keep as control (1) | Restructuring is bounded by what the founders agreed. Owner: the venture (signed by persons) |
| publication-policy | 1.2.9 | keep as control (1) | Communicating strategy externally passes the publication gate. Owner: the venture |
| validation-team | 1.2.5 | keep as boundary input (1) | Organizational design needs the skills held and missing. Owner: Human Capital, so 1.0 declares it in its boundary table |

Result: 22 reads are deleted and 6 survive. Five of the survivors are controls owned by the venture's governance. One is an input from Human Capital, which joins the section 3 table.

Not decided here: whether lead-plan, department, element-owners, activity-assignments and pillar should be retired as record types for every function, because the modules now carry the mechanism. Other functions read them too. That gets asked when the other functions are written.
