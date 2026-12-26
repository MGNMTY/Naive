# C2.1 Strategy (APQC 1.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Strategy model across 1.1 to 1.4), FD3 (person-only transitions on Strategy goals, documents, and programs) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, re-derived 2026-12-15 |
| Verification method | analysis: the review C checker over the derivation table of this view, with a rule test breaking each rule (section 12); analysis: the lifecycle models (Document, Goal and Program) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config; each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | the review C checker over the derivation table of this view, exit 0 with no failure (section 12); the checker ran outside the repository, and a check for it in the repository is not built (owner F-master); [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 1.0 Develop Vision and Strategy, Definitions and Key Measures (K012574); pcf.json on main; views B1, B4, B5, B7, B8, B9, B11, C1, C3, C6, the light-folded C2.1 |
| Fold pass | re-derived 2026-12-15; group C review fixes verified by Torian 14:51Z |

This view replaces the light-folded C2.1. Every authored item is marked (drafted, person confirms). APQC text is kept word for word as a reference note, apart from our definitions. PCF 8.0 has four process groups in 1.0 (1.1 to 1.4) and 24 processes; the brief named three groups; 1.4 is included. The tables were generated from the review C derivation table, not kept in this repository; this file and the pages beside it are the table. Detailed Level 1 to Level 3 process definitions and the generated contract table live in [processes.md](processes.md).

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and leadership | Setting vision, mission, values, bets, goals, strategic initiatives, and business models with person-signed commitments and no agent-initiated state transitions. |
| Downstream function owners (2.0 to 13.0) | Clean, single-owner Strategy records and explicit B8 boundary requests (RO1 to RO9) rather than undocumented handoffs. |
| Builders of Naive | Concrete build contracts (`corporate-transaction`, `goal`, `research-synthesis`, `material-topic`, `prioritization-model`), T8 ownership routes, and schema work for N1 to N4. |
| Auditors | Traceable APQC PCF 8.0 mapping, verified Goal/Document/Program sender restrictions, and explicit person confirmation on drafted items. |

## Context

The entity of interest is APQC function 1.0 Develop Vision and Strategy (4 process groups, 24 processes, 83 activities). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and executives | Outside the box | Signed person acts approving vision, mission, values, goals, initiatives, and corporate transactions. |
| Level 0 (the venture) | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture identity, `venture-goal`, and computed `stakeholder-list`. |
| Peer functions (2.0 to 13.0) | Sibling level 1 functions | Boundary inputs (money-summary, products, budgets, team plans) and B8 requests (RO1 to RO9). |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs that draft Strategy records via models, validate schemas, and emit code-signed `create`/`revise`/`submit` acts. |

```mermaid
flowchart LR
  P[Founders and executives] -- signed person acts --> S[1.0 Develop Vision and Strategy]
  V[Level 0: Venture] -- venture-goal, stakeholder-list --> S
  F[Functions 2.0 to 13.0] -- boundary inputs --> S
  S -- B8 requests RO1 to RO9 and Compiled strategic-plan --> F
  W[B15 Workflow runs] -- schema-checked drafts --> S
```

## Black box

What this view provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Vision, mission, values, strategic options, goals, strategic initiatives, and business models guiding the venture. | Need and amendment membership gate: `B5:idea-slot`. |
| Function | 4 process groups (1.1 to 1.4), 24 processes, 83 activities, and boundary outputs (including `Compiled<key-document, strategic-plan>`). | Single-owner routes: `B7:route`. Boundary requests (RO1 to RO9): `B8:request`. |
| Authority | Code submits schema-checked drafts (`create`, `revise`, `submit`); persons own every lifecycle transition (`activate`, `pause`, `complete`, `propose`). | Door signature and sender checks: `B12:permission`. |
| Behavior | Five node-kind contracts (`corporate-transaction`, `goal`, `research-synthesis`, `material-topic`, `prioritization-model`) whose lifecycle models hold `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. | Version-pinned workflow runs and escalation rules: `B15:workflow-run`. |
| Structure | 25 owned Strategy record types placed by T5 and T8 into four master records (`concept-and-vision.json`, `business-strategy.json`, `strategic-initiatives.json`, `business-models.json`) plus `strategy.json`. | None. |
| Derivation | `strategic-plan` compiled at 1.0 from mission, values, vision, value-proposition, long-term-strategy, goals, and initiatives. | Computed and compiled output rules (B4) and snapshot rules (B9). |
| Effects | Writes only to Strategy-owned routes; cross-function effects emit B8 requests (RO1 to RO9). | None. |
| Observation | High-level strategic measures (1.3.4), initiative execution reviews (1.3.6), and bet reviews (1.2.2.2). | Cost and outcome metering rules (B11). |

### The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | stakeholder-list | None | None | 1.1.4 |
| Input | money-summary | Finance (9.0), computed | 10 | 1.1.3, 1.1.5, 1.2.2, 1.2.6, 1.2.7, 1.3.1, 1.3.2, 1.3.3, 1.3.4, 1.4.1, 1.4.2 |
| Input | product | Products (2.0) | 11 | 1.1.1, 1.1.2, 1.1.3, 1.2.1, 1.2.2, 1.2.7, 1.2.8, 1.4.1 |
| Input | product-capability | Products (2.0) | 17 | 1.2.7, 1.2.8 |
| Input | marketing-brand | Marketing and Sales (3.0) | 1 | 1.2.8 |
| Input | marketing-message | Marketing and Sales (3.0) | 4 | 1.2.9 |
| Input | budget | Finance (9.0) | 3 | 1.1.3, 1.3.2, 1.4.1 |
| Input | ownership | Finance (9.0) | 1 | 1.1.5, 1.2.3 |
| Input | team-plan | Human Capital (7.0) | 8 | 1.1.3, 1.2.5, 1.3.3 |
| Input | validation-team | Human Capital (7.0) | 0 | 1.2.5 |
| Input | bug | 2.3 | 2 | 1.2.8 |
| Input | connection | IT (8.0) | 4 | 1.1.3 |
| Input | venture-goal | venture (0), by T8 over intake and 1.1.4.1 | 1 | 1.1.4, 1.2.1, 1.2.6 |
| Input | people | Human capital (7.0) | 8 | 1.1.4 |
| Control | decision rights, delegation, founder agreement, publication policy, venture phase, exit criteria | venture (0) | 0 for the first four | see the process contracts |
| Output | mission, values, vision, value-proposition, goal, strategic-initiative, stakeholder-profile, business-model, customer-experience-strategy, long-term-strategy | Strategy | | controls on every function |
| Output (key documents, Compiled at 1.0) | one-pager, business plan, pitch deck, SWOT, strategic plan | Strategy | | B9 |
| Mechanism | strategy agent, code, the founder (person-only acts) | | | |

### The tree

Strategy holds 4 process groups (1.1 to 1.4), 24 processes, and 83 activities. Full process tree word for word in [contract-details.md](contract-details.md#1-the-tree), and detailed level 2/3 process contracts in [processes.md](processes.md).

## White box

How Strategy meets each aspect, one row per aspect, with concrete bindings.

| Aspect | How |
|---|---|
| Purpose | Process groups 1.1 to 1.4 own vision, mission, values, goals, initiatives, and business models. Binding: [goal.json](kinds/goal.json). |
| Function | 24 processes and 83 activities mapped in [processes.md](processes.md); boundary requests RO1 to RO9 replace all handoffs. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Authority | Each kind narrows `by: anyone` to `code` for schema-checked drafts and `person` for lifecycle moves (`Goal-design.cfg`). Binding: [corporate-transaction.json](kinds/corporate-transaction.json), [goal.json](kinds/goal.json), [research-synthesis.json](kinds/research-synthesis.json). |
| Behavior | Goal, Document, and Program lifecycles enforce `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. Binding: [Goal.tla](models/goal/Goal.tla). |
| Structure | T8 lifts each record type's owner to level 2 (`1.1`, `1.2`, `1.3`, `1.4`) or `1.0` (`swot`). Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | `Compiled<key-document, strategic-plan>` compiles from Strategy master records on read or publication. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Effects | Workflow runs draft records through the door; cross-function writes raise B8 requests. Binding: [corporate-transaction.json](kinds/corporate-transaction.json). |
| Observation | Initiative execution reviews (1.3.6) and goal transitions append acts to the box timeline. Binding: [goal.json](kinds/goal.json). |

### Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| competitor | 1.1.1.1, 1.1.1.2, 1.1.1.3 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| industry-anatomy | 1.1.1.5, 1.1.1.6, 1.1.1.8, 1.1.1.10 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, section |
| market-analysis | 1.1.1.4, 1.1.1.7, 1.1.1.9 | 1.1.1 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-problem | 1.1.2.2 | 1.1.2.2 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-plan | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| pre-registration | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-interview | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-feedback | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, one file per entry |
| validation-pricing | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| validation-solution | 1.1.2.1 | 1.1.2.1 | 1.1 (lifted) | concept-and-vision.json, section |
| research-synthesis | 1.1.2.3 | 1.1.2.3 | 1.1 (lifted) | concept-and-vision.json, section |
| constraints | 1.1.3.1, 1.1.3.2, 1.1.3.3 | 1.1.3 | 1.1 (lifted) | concept-and-vision.json, section |
| vision | 1.1.4.1 | 1.1.4.1 | 1.1 (lifted) | concept-and-vision.json, section |
| mission | 1.2.1.2 | 1.2.1.2 | 1.2 (lifted) | business-strategy.json, section |
| values | 1.2.1.N1 | 1.2.1.N1 | 1.2 (lifted) | business-strategy.json, section |
| value-proposition | 1.2.2.1 | 1.2.2.1 | 1.2 (lifted) | business-strategy.json, section |
| material-topic | 1.2.2.8 | 1.2.2.8 | 1.2 (lifted) | business-strategy.json, one file per entry |
| swot | 1.1.3.6, 1.2.2.2 | 1.0 | 1.0 | strategy.json, section |
| bet | 1.2.2.2 | 1.2.2.2 | 1.2 (lifted) | business-strategy.json, one file per entry |
| goal | 1.2.6.1, 1.2.6.2 | 1.2.6 | 1.2 (lifted) | business-strategy.json, section |
| strategic-initiative | 1.3.1.2, 1.3.2.1, 1.3.2.2, 1.3.3.1, 1.3.4.1, 1.3.4.2, 1.3.7 | 1.3 | 1.3 | strategic-initiatives.json, one file per entry |
| prioritization-model | 1.3.3.1 | 1.3.3.1 | 1.3 (lifted) | strategic-initiatives.json, one file per entry |
| initiative-performance | 1.3.4.3 | 1.3.4.3 | 1.3 (lifted) | none: an event, one file per reading |
| business-model | 1.4.1.1, 1.4.1.4, 1.4.2.4 | 1.4 | 1.4 | business-models.json, section |
| exit | 1.2.3.3 | 1.2.3.3 | 1.2 (lifted) | business-strategy.json, section |
| stakeholder-profile (schema not built) | 1.1.4.2 | 1.1.4.2 | 1.1 (lifted) | concept-and-vision.json, section |
| customer-experience-strategy (schema not built) | 1.2.8.2, 1.2.8.3, 1.2.8.4 | 1.2.8 | 1.2 (lifted) | business-strategy.json, section |
| long-term-strategy (schema not built) | 1.2.3.1, 1.2.3.2, 1.2.3.4, 1.2.3.5, 1.2.3.6, 1.2.3.7 | 1.2.3 | 1.2 (lifted) | business-strategy.json, section |

The checker test confirms the 04:43Z point: if 1.2.8 also wrote the stakeholder profile, T8 would put the owner at 1.0. In this draft it does not.

### Build contracts

Each kind below is generated from its record schema's transitions block; its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element writing the record; the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `corporate-transaction` | Program | 1.1.5 | 1.1 | [corporate-transaction.json](kinds/corporate-transaction.json) |
| `goal` | Goal | 1.2.6 | 1.2 | [goal.json](kinds/goal.json) |
| `research-synthesis` | Document | 1.1.2.3 | 1.1 | [research-synthesis.json](kinds/research-synthesis.json) |
| `material-topic` | Register | 1.2.2.8 | 1.2 | [material-topic.json](kinds/material-topic.json) |
| `prioritization-model` | Register | 1.3.3.1 | 1.3 | [prioritization-model.json](kinds/prioritization-model.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`complete`, `pause`, `propose`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Goal](models/goal/Goal.tla) | Goal-design.cfg holds | Goal-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

### Requests (B8), replacing every handoff

Strategy raises boundary requests RO1 to RO9 to peer functions instead of cross-function handoffs. Full requests table word for word in [contract-details.md](contract-details.md#6-requests-b8-replacing-every-handoff).

### Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | customer-experience-strategy | 1.2.8 output; read by 1.3.1 and Customer Service (6.0) | 1.2 (writers 1.2.8.2 to 1.2.8.4) | new record type, a section of the business-strategy master record; the element 1.2.8 is APQC, so no membership test on an element | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N2 | long-term-strategy | 1.2.3 output; read by 1.2.4, 1.2.5, 1.2.6, 1.2.9, 1.3.1 and the strategic plan | 1.2 (writers 1.2.3.1, .2, .4 to .7) | new record type, a keyed map per area in the business-strategy master record | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | validation-plan | read by 1.3.1; 0 producers, no owner | 1.1 (writer 1.1.2.1) | B5 step 5 quick path: 1.1.2.1 (conduct research) declares the write | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N4 | research-synthesis | read by 1.2.2; 0 producers, no owner | 1.1 (writer 1.1.2.3) | B5 step 5 quick path: 1.1.2.3 (assess needs and wants) declares the write | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

### Reads deleted

The deleted reads audit (rule of 15:12Z: delete first, own what survives) is in [processes.md](processes.md#8-reads-deleted-rule-of-1512z-delete-first-own-what-survives).

### Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (strategy) | level 1 trigger opening first runs of 1.1.2, 1.1.3, 1.1.4 and 1.2.1 (see P1) | mapped (drafted, person confirms) |
| competitor-review | a scheduled run of 1.1.1 | mapped (drafted, person confirms) |
| run-experiment | a run of activity 1.1.2.1 | mapped (drafted, person confirms) |
| bet-review | a run of activity 1.2.2.2 (see P2) | mapped (drafted, person confirms) |

### The six To re-derive items

| Item | Resolution |
|---|---|
| 1. Customer stakeholder profile owner | C3 (verified) makes 1.1.4.2 its only writer; 1.2.8 reads it and writes the customer-experience-strategy (N1). LCA{1.1.4.2} = 1.1.4, lifted to level 2: owner 1.1. B7's example layout puts stakeholder profiles in business-strategy.json: that line should move to concept-and-vision.json (a fix for B7, not made here). |
| 2. Handoff in the boundary-only processes | Each of the six now ends in a typed result (Decision, Computed, Compiled or Request) and raises B8 requests named RO1 to RO9 to the record type's owner. None of them owns a record, as decided. |
| 3. Strategic plan as a document rung | A key document: Compiled<key-document, strategic-plan> at 1.0, compiled from mission, values, vision, value-proposition, long-term-strategy, goals and initiatives. |
| 4. Mission route | A section (mission) of process group 1.2's master record, business-strategy.json (B7). Route strategy/mission is retired in the design; the schema's path line is a code change (not built). |
| 5. TypeScript sketch | Moves to D2; this draft keeps only the boundary table. |
| 6. Owner in the runtime view's missing-record reply | owner 1.1 via 1.1.4.2 (from item 1). |

### Checker results

The checker over the derivation table: pass, no failures. Notes: R6 1.2.1.N1: amendment, membership test passed 2026-12-15 07:43Z after widening 1.2.1 to core ideology (Torian, card).

The first run failed 11 times: money-summary, read by 11 processes, had no computing element in the table. It is Finance's Computed record; the table now names Finance as its computer. R4 (no owner below level 2) holds by construction of the lift; a declared owner below level 2 fails R2.

Rule tests:

```
baseline pass
caught | 1.2.8 also writes the stakeholder profile (04:43Z conflict) | ['R2 stakeholder-profile: T8 gives 1.0, declared 1.1']
caught | 1.1.5 loses its trigger | ['R1 1.1.5: missing trigger']
caught | venture-goal request removed | ['R3 1.1.4: venture-goal has 0 producers and no request or need']
caught | an L3 declared as owner | ['R2 vision: T8 gives 1.1, declared 1.1.4']
caught | 1.2 forgets to name 1.2.8 | ["R5 1.2: names [] extra, ['1.2.8'] missing"]
caught | amendment without a membership-test status | ['R6 1.2.1.4: amendment without membership-test status']
```

## Relationships

| View | Relationship |
|---|---|
| The venture view ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Enforces R1 to R10 across Strategy and level 0. |
| The programs view ([B15](../B15-programs/README.md)) | Runs Strategy workflows, bounds retries, and enforces escalation rules (Gap rows 1, 2, 5, 8, 11). |
| The inputs and requests view ([B8](../B8-inputs-import-fail-request/README.md)) | Carries Strategy boundary requests RO1 to RO9 to peer functions. |
| The ownership view ([B7](../B7-ownership-and-master-records/README.md)) | Defines master-record file layout for 1.1 to 1.4 and `strategy.json`. |
| The needs and amendments view ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) | Governs N1 to N4 new record types and amendment 1.2.1.N1 (values). |
| The authority view ([B12](../B12-authority-and-threat-model/README.md)) | Enforces signed person acts on Strategy transitions. |

### Findings for other views (not changed here)

- B7's Strategy layout puts stakeholder profiles in business-strategy.json; by C3 and T8 they belong in concept-and-vision.json.
- C3 names the route strategy/stakeholders/<role>.json; under B7 the profile is a keyed section of 1.1's master record. One of the two should change.
- B4 names three output types; boundary-only processes end in a Decision (B6) or Request (B8) node. B4 or B11 should say these count as a typed primary result.
- validation-pricing and validation-solution may also be written by Marketing and Sales and by Products; if so T8 moves them to the venture (P5).

## Runtime view: a model drafts a corporate transaction, a person moves it

Trigger: element 1.1.5 needs a `corporate-transaction`. Where: the hosted working copy. Node: `corporate-transaction:<id>` (route strategy/corporate-transactions).

```mermaid
sequenceDiagram
  participant R as Workflow run of 1.1.5
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft corporate-transaction (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: corporate-transaction proposed
  P->>D: activate (a signed act)
  D-->>P: corporate-transaction active
```

1. 1.1.5 runs as a workflow run. Its model step answers the corporate transaction generator's questions; code validates the answer against the corporate-transaction schema. Node `corporate-transaction`: absent to proposed (`create`, code).
2. A person reads it and acts in the web app. Node `corporate-transaction`: proposed to active (`activate`, person).
3. Failure, the bug path of Program-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (Program-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Goal-anyone.cfg for the other kinds of this view; their design configs hold (Document-design.cfg and Goal-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`; the writer reads again.
5. End: the node is active.

## Models

Verified with TLC:

- [`Goal.tla`](models/goal/Goal.tla): `Goal-design.cfg` holds (`AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays`); `Goal-anyone.cfg` breaks `AgentNeverMoves` in two states.
- Shared record-type models referenced in Build contracts: `Document.tla` (`Document-design.cfg` holds, `Document-anyone.cfg` breaks) and `Program.tla` (`Program-design.cfg` holds, `Program-anyone.cfg` breaks).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Derivation consistency | Zero ownership or boundary-read failures across all 24 processes and 83 activities. | Review C checker (exit 0; see Evidence row). |
| Sender safety | Agents never advance Strategy kinds; only persons move person-owned states. | `Goal-design.cfg`, `Document-design.cfg`, and `Program-design.cfg` hold in TLC. |
| Context budget | Spec `README.md` stays under 32,768 bytes, with detailed process tables in `processes.md`. | Context-budget check. |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C2.1-C1 | An agent must never advance a Strategy kind (`goal`, `corporate-transaction`, `research-synthesis`); code writes schema-checked drafts and only a person moves person-owned states. | model invariant | [Goal-design.cfg](models/goal/Goal-design.cfg), [Document-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Document-design.cfg), [Program-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Program-design.cfg) (`AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays`) |
| C2.1-C2 | Every Strategy record type has one owner placed by T5 and T8 at the lowest common ancestor of its writers, never below level 2. | code predicate | `none: not built` |
| C2.1-C3 | Every cross-function Strategy handoff enters as a `B8:request` (RO1 to RO9) rather than a direct write across owners. | code predicate | `none: not built` |
| C2.1-C4 | Strategy's first-producer telos route must remain unblocked by circular prerequisites (R3). | model invariant | [PrereqLock.cfg](../B7-ownership-and-master-records/models/prereq-lock/PrereqLock.cfg) (`NoDeadlock`) |
| C2.1-C5 | Every Strategy workflow run pins its program version and fails stale writes with `VersionConflict`. | code predicate | `none: not built` |
| C2.1-C6 | Every drafted APQC element or person choice (P1 to P6) stays drafted until confirmed by a person's signed act. | person's act | `none: not built` |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): model view framing for Strategy.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design-definition stage lifecycle framing.
- [APQC PCF](ref:apqc-pcf): PCF 8.0 category 1.0 Develop Vision and Strategy (4 process groups, 24 processes).
- [TLA+](ref:tla-plus): formal verification of `Goal.tla` and shared record-type lifecycle models.
- [arc42](ref:arc42): runtime view for drafting and activating Strategy records.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| Review C re-derivation (2026-12-15) | Re-derived 1.1 to 1.4 under T5, T8, and R1 to R10; accepted N1 to N4 new record types. Amendment 1.2.1.N1 (values) passed its membership test 2026-12-15 07:43Z (Torian, card); the formal test is person choice P6, proposed, not decided. | Review C checker and `data-model.json` |
| EE-348 | Build contracts narrow `by: anyone` to `code` for schema-checked drafts and `person` for lifecycle moves. | the Strategy kind contracts (`goal`, `corporate-transaction`, `research-synthesis`) |
| EE-351 | Strategy records live under the business folder's `strategy/` layout. | Route table |

### Person choices (cards later)

| Id | Question | Options | Recommended | Why |
|---|---|---|---|---|
| P1 | Where intake's writes sit (constraints, problem, profile, pre-registration, venture-goal) | (1) intake is a trigger running the owning processes, which declare the writes (owners stay at level 2) / (2) intake is a level 1 writer (every type it writes moves to owner 1.0) | (1) | keeps owners at level 2 and keeps the first producer unblocked, as the prereq-lock model requires |
| P2 | Who writes bets | (1) 1.2.2.2 only (bet-review is its run): owner 1.2 / (2) 1.2.2.2 and 1.3.6: owner 1.0 / (3) merge bet into strategic-initiative | (1) | a bet is the claim behind an option; 1.3.6 reads it and decides, it does not write it |
| P3 | Who owns exit (today a Finance input with no producer) | (1) 1.2.3.3 writes it: owner 1.2 / (2) Finance writes it: stays a boundary input with a request to Finance | (1) | APQC 1.2.3.3 is named for exactly this; Finance records the money effects of an exit, not the strategy |
| P4 | Who writes the venture-goal after intake | (1) intake only (owner venture); 1.1.4.1 writes vision and reads venture-goal / (2) intake and 1.1.4.1 (owner venture either way) | (1) | same owner, fewer writers; the vision is 1.1.4's result |
| P5 | validation-pricing and validation-solution | (1) owned by 1.1 for now (writer 1.1.2.1), revisited when Marketing (3.3.3 pricing) and Products are re-derived / (2) move now to Marketing and Products | (1) | if Marketing or Products also writes them, T8 moves them to the venture; that is checked when those functions are re-derived |
| P6 | The amendment 1.2.1.N1 values activity | (1) run the formal membership test now (B5 part 4) / (2) keep it marked pending until all 13 functions are re-derived | (1) | it is the only amendment in Strategy and the test is cheap |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | each process run is pinned to its program's version ([B15](../B15-programs/README.md) 8.1) |
| 2 | answered | section 13 triggers (for example 1.1.3 reruns when Finance or IT changes a record it reads); [B15](../B15-programs/README.md) 8.2 |
| 3 | answered | section 13 trigger column; whether triggers form a cycle is the trigger-cycle check of [B15](../B15-programs/README.md) 8.3 |
| 4 | answered | [section 6](contract-details.md#6-requests-b8-replacing-every-handoff) (B8 requests) and section 7 (needs) |
| 5 | open | not built (owner F-master): a founder who never settles the mission or vision; the escalation is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | [B15](../B15-programs/README.md) 8.4 (one run per process and subject) |
| 7 | answered | [section 12](#checker-results): checker and rule tests; a person confirms each drafted item |
| 8 | answered | [B15](../B15-programs/README.md) 8.4 rule 7 (run budget) |
| 9 | not applicable | inside Strategy: the strategy brief (1.2.9) leaves only through a request to the function sending it |
| 10 | answered | [section 4](#owners-placed-by-t5-and-t8): T8 gives one owner per record type |
| 11 | open | not built (owner F-master): an initiative stopped part way by 1.3.6; [B15](../B15-programs/README.md) 8.4 rule 8 |
| 12 | answered | [section 11](#person-choices-cards-later): person choices; only a person settles a drafted item |

### Gap table for the `material-topic` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([B1](../B1-levels-0-to-6/README.md)) |
| 2 | answered | It keeps no copy of what it was judged from, so a changed source does not change it; a person writes the next version, and each version keeps the period it held ([B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)) |
| 3 | answered | Activity 1.2.2.8 drafts it or a person writes it; it starts nothing, itself included ([Build contracts](#build-contracts)) |
| 4 | answered | A required field that is missing fails the schema and nothing is written ([the contract](kinds/material-topic.json), write material-topic); a missing record its activity reads raises a request ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | open | not built (owner F-record-types): a material topic nobody puts in force stays proposed, and nothing asks the person again |
| 6 | answered | The door admits an act id once ([B12 part 5.2](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)) |
| 7 | answered | A person reads it before it is in force; a wrong one is corrected in a later version, and the earlier version keeps its period ([B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)) |
| 8 | answered | A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | answered | Two acts on one record are ordered by the timeline, and the second is refused; two edits of one draft are a version conflict ([the contract](kinds/material-topic.json), time) |
| 11 | answered | Retired is absorbing, and the retired record stays readable ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Code or a person proposes it, only a person puts it in force or retires it from force, and an agent's own act is held ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### Gap table for the `prioritization-model` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([B1](../B1-levels-0-to-6/README.md)) |
| 2 | answered | It holds its own criteria and weights and declares no reference to another record, so no change elsewhere changes it ([the agreed specification](../../../packages/naive/src/functions/strategy/record-types-needed.md)) |
| 3 | answered | Activity 1.3.3.1 drafts it or a person writes it; it starts nothing, itself included ([Build contracts](#build-contracts)) |
| 4 | answered | A required field that is missing fails the schema and nothing is written ([the contract](kinds/prioritization-model.json), write prioritization-model); a missing record its activity reads raises a request ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | open | not built (owner F-record-types): a prioritization model nobody puts in force stays proposed, and nothing asks the person again |
| 6 | answered | The door admits an act id once ([B12 part 5.2](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)) |
| 7 | answered | A person reads the criteria and weights before it is in force; a wrong one is retired and another is proposed ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 8 | answered | A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | answered | Two acts on one record are ordered by the timeline, and the second is refused; two edits of one draft are a version conflict ([the contract](kinds/prioritization-model.json), time) |
| 11 | answered | Retired is absorbing, and the retired record stays readable ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Code or a person proposes it, only a person puts it in force or retires it from force, and an agent's own act is held ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

## Open work

- Resolve person choices P1 to P6 (section 11) with Torian.
- Add schemas for `stakeholder-profile`, `customer-experience-strategy` (N1), `long-term-strategy` (N2), and retire route `strategy/mission` into `business-strategy.json`.
- Narrow `by: anyone` across Strategy kind schemas (EE-348) so code enforces `Goal-design.cfg`, `Document-design.cfg`, and `Program-design.cfg`.
- Port the review C Strategy derivation checker into the repository and implement Gap rows 5 and 11 escalation and mid-flight initiative stop paths.

## Folded out of this view
- The light fold's sections 4, 5, 8, 19.1 to 19.4, 19.6, 19.9 and 19.11 are replaced by sections 1 to 13 here. The level 1 TypeScript sketch goes to D2. The runtime views (mission, first open) and the prereq-lock constraint carry over unchanged except the owner named (1.1) and the mission route (a section of business-strategy.json).
- Moved level 2 definitions, level 3 process contracts, and the generated contract table word for word to [processes.md](processes.md).
- Moved `## 1. The tree` and `## 6. Requests (B8), replacing every handoff` word for word to [contract-details.md](contract-details.md) to keep this view README under the 32 KB budget.
