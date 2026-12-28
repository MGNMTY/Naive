# Risk and compliance: owners, boundary, requests and needs

Up: [the Risk and compliance view](README.md)

Re-derived on 2026-12-15 under the metamodel. The draft's three choices are settled: one by Torian's decision of 2026-12-21, two by rules already decided. The view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository, and applied to Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst. Folders are named, never numbered.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Home (B7) |
|---|---|---|---|---|
| risk | 11.1.2.1, 11.1.2.2, 11.1.2.3, 11.1.3.1, 11.1.3.2, 11.1.3.3, 11.1.3.3.1, 11.1.3.6 | 11.1 | 11.1 | enterprise-risk.json, section `risk` (keyed map) |
| obligation | 11.2.2.2, 11.2.2.3 | 11.2.2 | 11.2 (lifted) | compliance.json, section `obligation` (keyed map) |
| continuity-plan | 11.4.1, 11.4.2, 11.4.4 | 11.4 | 11.4 | business-resiliency.json, section `continuity-plan` (keyed map) |
| policy-exception | 11.3.6 | 11.3.6 | 11.3 (lifted) | `risk-and-compliance/remediation-efforts/policy-exception/<id>.json`, one file per instance |
| audit | 11.2.1.3 | 11.2.1.3 | 11.2 (lifted) | `risk-and-compliance/compliance/audit/<id>.json`, one file per instance |
| audit-finding | 11.2.1.3, 11.2.2.4, 11.2.2.6 | 11.2 | 11.2 | `risk-and-compliance/compliance/audit-finding/<id>.json`, one file per instance |
| filing | 11.2.2.8 | 11.2.2.8 | 11.2 (lifted) | `risk-and-compliance/compliance/filing/<id>.json`, one file per instance |
| authority-notice | 11.2.2.9 | 11.2.2.9 | 11.2 (lifted) | `risk-and-compliance/compliance/authority-notice/<id>.json`, one file per instance |
| corrective-action | 11.3.1, 11.3.2, 11.3.5 | 11.3 | 11.3 | `risk-and-compliance/remediation-efforts/corrective-action/<id>.json`, one file per instance |
| legal-hold | 11.3.4 | 11.3.4 | 11.3 (lifted) | `risk-and-compliance/remediation-efforts/legal-hold/<id>.json`, one file per instance |
| exercise | 11.4.3 | 11.4.3 | 11.4 (lifted) | `risk-and-compliance/business-resiliency/exercise/<id>.json`, one file per instance |
| legal-matter | 11.3.4 (widened); External relationships' 12.4.5.1 | the venture | the venture (0), EE-602 | `relationships/matters/<id>.json`, one file per instance |
| insurance-review | 11.1.3.3 | 11.1.3.3 | 11.1 (lifted) | `risk-and-compliance/enterprise-risk/insurance-review/<id>.json`, one file per instance |
| risk-activity-review | 11.1.3.6 | 11.1.3.6 | 11.1 (lifted) | `risk-and-compliance/enterprise-risk/risk-activity-review/<id>.json`, one file per instance |
| obligation-assessment | 11.2.2.2 | 11.2.2.2 | 11.2 (lifted) | `risk-and-compliance/compliance/obligation-assessment/<id>.json`, one file per instance |
| rule-watch | 11.2.2.3 | 11.2.2.3 | 11.2 (lifted) | `risk-and-compliance/compliance/rule-watch/<id>.json`, one file per instance |
| damage-study | 11.3.5 | 11.3.5 | 11.3 (lifted) | `risk-and-compliance/remediation-efforts/damage-study/<id>.json`, one file per instance |
| legal-opinion | 11.3.4; External relationships' 12.4.8 (not built) | the venture | the venture (0) | one file per opinion, naming the function that writes it |
| policy | 11.1.1, 11.2.1, 11.2.2, 11.3.6 for Risk and compliance's own; every other function for its own | the venture | the venture (0) | one file per policy, naming the function that writes it |
| control | 11.1.3, 11.2.1, 11.2.2 for Risk and compliance's own; every other function for its own | the venture | the venture (0) | one file per control, naming the function that writes it |
| control-test | 11.2.2.6 for Risk and compliance's controls; Finance for its own (FND-1) | the venture | the venture (0) | one file per test |
| disclosure (Risk and compliance's part) | 11.2.1 (the published privacy policy), 11.2.2 (filings, answers to authority notices, audit packs) | 11.2 | 11.2 | one file per sent copy |

Today every one of these lives under `legal/<plural>/` and legal-matter under `relationships/matters/`, where it stays (EE-602). The other routes move with the owner; the schemas' path lines are a code change (not built). The checker test showed that one writer of policy in another function (4.1.7) moves the owner to the venture. Under Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst, every function writes its own policies and controls, so the rule puts policy, control and control-test at the venture. Risk and compliance writes only its own.

disclosure: the out log is split by audience role (the split rule of record placement, as the External relationships view applies it). 12.0 owns the copies sent to its own roles; each other function logs what it sends to its own. Risk and compliance's part is what 11.2 sends: filings, answers to authority notices, audit packs and the published privacy policy. The disclose program and its model are unchanged; only the owner of each copy follows the sender.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | policy | 0 | 20 | 11.1.2, 11.1.3, 11.2.2, 11.3.6, 11.4.5 |
| Input | control | 0 | 3 | 11.1.2, 11.1.3, 11.2.2, 11.3.6, 11.4.5 |
| Input | control-test | 0 | 3 |  |
| Input | goal | Strategy (1.0), owner 1.2 | 2 | 11.1.1, 11.1.2 |
| Input | constraints | Strategy (1.0), owner 1.1 | 3 | 11.1.2 |
| Input | budget | Finance (9.0) | 3 | 11.3.3 |
| Input | ownership | Finance (9.0) | 1 | 11.2.2 |
| Input | tax-registration | Finance (9.0) | 1 | 11.2.2 |
| Input | lease | Assets (10.0) | 4 | 11.2.2 |
| Input | permit | Assets (10.0) | 2 | 11.2.2 |
| Input | connection | IT (8.0) | 4 | 11.2.1, 11.4.2, 11.4.3, 11.4.4 |
| Input | incident | IT (8.0) | 6 | 11.1.2, 11.3.5 |
| Input | process | Capabilities (13.0) | 10 | 11.1.3 |
| Input | postmortem | 13.3 | 5 | 11.3.5 |
| Input | people | Human Capital (7.0) | 8 | 11.3.3, 11.4.2, 11.4.4 |
| Input | support-case | Customer Service (6.0) | 20 | 11.3.5 |
| Input | support-policy | Customer Service (6.0) | 6 | 11.4.1 |
| Input | service-level | split by service (decided); Service Delivery (5.0) for delivered services | 2 | 11.4.1 |
| Input | product | Products (2.0) | 11 | 11.4.1 |
| Control | decision-rights | venture (0) | 1 | 11.1.1, 11.3.6 |
| Control | publication-policy | venture (0) | 1 | 11.2.2, 11.4.5 |
| Input | relationship | 0 | 30 | 11.2.2, 11.4.1 |
| Input (computed) | money-summary | Finance (9.0), computed | 10 | 11.1.1, 11.1.2, 11.1.3, 11.3.3 |
| Control (computed) | constraint-register | venture (0), derived (N3) | not built | 11.2.2 |
| Output (control) | see section 5.1 | Risk and compliance | | every function |
| Output (key documents, Compiled) | risk-register (11.1), compliance-calendar (11.2.2), privacy-policy (11.2.1, leaves the box as a snapshot) | Risk and compliance | | founder, board, public (B9) |
| Mechanism | risk and compliance agent, code, the founder (person-only acts: approve a policy, set tolerance and recovery limits, sign and file, pay, answer an authority, release a hold), outside experts and counsel reached through function 12 | | | |

### 5.1 Control outputs: the fifth arrow kind

Function 11 is a support function, so by B2's default what it makes is a control for others. On the producer's side such an output is still one of B4's types (Stored, Computed or Compiled) with one owner; what makes it a fifth arrow kind is its role at the consumer: the consumer's level 1 declares it as a control (a governed-by edge), never as an input. Each control output names whom it binds by a typed field, so code, not prose, decides who consumes it (N2). (drafted, person confirms)

```mermaid
flowchart LR
  subgraph R["11.0 Risk and compliance"]
    POL[own policy, control<br/>owner 0] --> SET
    RSK[risk<br/>11.1] --> SET
    OBL[obligation<br/>11.2] --> SET
    HLD[legal-hold, policy-exception<br/>11.3] --> SET
    CP[continuity-plan<br/>11.4] --> SET
    SET[["function-control-set<br/>Compiled per function, 11.4.5"]]
  end
  SET -- control --> F1["each function's level 1 (1.0 to 13.0)"]
  SET -- control --> V0["venture (0)"]
  F1 -- "handed down by the parent" --> L3["its level 3 processes"]
  POL -. limits .-> CR[("constraint-register<br/>Computed at the venture")]
  OBL -.-> CR
  HLD -.-> CR
  CR -- control --> DEC["every decision's Filter step (B6)"]
```

| Control output | Output type | Producer (owner) | Binds whom, resolved by | Consumers today | What it does at the consumer |
|---|---|---|---|---|---|
| policy | Stored, master, owned at the venture | 11.0 for its own (11.1.1, 11.2.1, 11.2.2, 11.3.6); every function writes its own | N2 binds field; today scope is prose | 0 declared readers today | governed-by: a rule each bound element follows; its limits feed the constraint register |
| control | Stored, master, owned at the venture | 11.0 for its own (11.1.3, 11.2.1, 11.2.2); every function writes its own | N2 binds field; owner names who performs it | 0 declared readers today | governed-by: the bound element performs it on its frequency and leaves the evidence it names |
| obligation | Stored, master | 11.2 (11.2.2) | owner (a person or role), resolved to the role's function | 111 processes in 10 functions read it as an input today | governed-by: a dated duty; overdue raises the overdue cause in the bound function |
| risk | Stored, master | 11.1 (11.1.2, 11.1.3) | related routes, each resolved to its owner by T8 | 60 processes in 10 functions read it as an input today | governed-by: a treatment the bound function carries out; accepted risks are context |
| legal-hold | Stored, transactional | 11.3 (11.3.4) | sources (routes), each resolved to its owner by T8 | 0 | governed-by: the router refuses a delete or change to a held source (gate; not built) |
| policy-exception | Stored, transactional | 11.3 (11.3.6) | the policy and rule it departs from | 0 | governed-by: suspends one rule for one scope until it expires |
| continuity-plan | Stored, master | 11.4 (11.4.1, 11.4.2, 11.4.4) | dependencies (connection, party, person) | 0 | governed-by: the runbook steps the bound function performs on a bad day |
| function-control-set | Compiled, list, one per function | 11.4 (11.4.5) | the function it is compiled for | every function and the venture (RO12) | the one control arrow at each function's level 1; the rule gives one compiled set per function, storing no fact of its own |
| constraint-register | Computed, at the venture | venture (0), from its sources | each decision's options | every decision's Filter step (B6) | blocks an option in plain view, with its lift path |

Sketch, not built (extends B2's `Arrow`):

```ts
interface ControlOutput extends Arrow {
  kind: "output"
  role: "control"                  // the consumer declares it under controls, as governed-by
  recordType: RecordTypeId          // Stored, or the Computed or Compiled output that carries it
  binds: (b: Bound) => ElementId[]  // code resolves the consumers from typed fields (N2), never from prose
}
```

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | decision-rights | 11.1.1 | venture (0) | control; person-only, a decision card; joins Strategy's RQ10 |
| RQ2 | decision-rights | 11.3.6 | venture (0) | joins RQ1 |
| RQ3 | publication-policy | 11.2.2 | venture (0) | control; person-only; joins Strategy's RQ13 |
| RQ4 | publication-policy | 11.4.5 | venture (0) | joins RQ3 |
| RQ5 | tax-registration | 11.2.2 | Finance (9.0) | 0 producers today; Finance's C2.9 re-derivation binds it (all 14 unused Finance types are bound) |
| RQ6 | permit | 11.2.2 | Assets (10.0) | 0 producers today (10.2.2 is named for it in the light fold) |
| RQ7 | incident | 11.1.2 | IT (8.0) | 0 producers today |
| RQ8 | incident | 11.3.5 | IT (8.0) | joins RQ7 |
| RQ9 | service-level | 11.4.1 | the function of each service (split by service, decided) | 0 producers today |
| RQ10 | contracts | 11.3.4 | each counterparty role's function (contracts split, decided) | 0 producers today |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 11.1.1 | board agenda (the risk register document) | venture (0), owner of board-meeting |
| RO2 | 11.1.1 | risk tool | IT (8.0), owner of connection |
| RO3 | 11.1.1 | adopt risk policy | each function's level 1 (replaced by RO12 once the control set exists) |
| RO4 | 11.1.2 | objective for a risk treatment | Strategy (1.0), 1.2.6 owns objectives (B6 lifting) |
| RO5 | 11.1.2 | review function risks | each function's level 1 owner |
| RO6 | 11.2.1 | controls tool | IT (8.0), owner of connection |
| RO7 | 11.2.2 | tighten connection | IT (8.0): IT decides it (functions/it/decisions.json) |
| RO8 | 11.2.2 | pay filing fee | Finance (9.0), owner of payments and money accounts |
| RO9 | 11.2.2 | regulator relationship | External Relationships (12.0), owner of relationship (role regulator) and the in and out log |
| RO10 | 11.3.2, 11.3.4 | engage expert or counsel | External Relationships (12.0), owner of relationship and party |
| RO11 | 11.3.3 | fund and staff remediation | Finance (9.0) for budget and spend; Human Capital (7.0) for people |
| RO12 | 11.4.5 | adopt control set | each function's level 1 (and the venture) |
| RO13 | 11.4.2 | recovery prerequisites (backup, second way in) | IT (8.0), owner of connection |
| RO14 | 11.2.1, 11.2.2, 11.3.6 | reflect an obligation in a policy or control, or amend one a remediation found wrong | the function that writes that policy or control |
| RO15 | 11.1.3 | write the control that carries a reduce treatment | the function whose risk it is |

Other functions raise requests to 11 for filings, legal matters, legal holds and policy exceptions. They write their own policies and controls, so they raise no request to 11 for one (Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst).

## 7. Needs (B5)

| Id | Need | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | insurance coverage | 11.1.3.3.1 (assess adequacy of insurance coverage); no record holds a policy's insurer, limit, deductible or renewal | 11.1 (writer 11.1.3.3.1) | widen first (B5 step 7): transfer fields on risk (insurer, limit, deductible, renewal date), and the renewal an obligation; no new record type | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N2 | typed binding on control outputs | 11.4.5 and every consumer: policy.scope is prose and control.owner names a person, so code cannot say which elements a control binds | the venture (owner of policy and control; each function writes its own) | a typed binds field (element ids, at level 1 or below) on policy and control; obligation and risk bind through their owner's role and related routes | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | constraint-register | read by 11.2.2.4 and by every decision's Filter step (B6); no computation exists | venture (0), derived | Computed at the venture from: policy limits (every function's policies), obligation (11.2), legal-hold (11.3), budget (Finance), each function's contract, decision-rights, Strategy's constraints; a live policy-exception suspends the rule it names until it expires | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| evidence | 11.1.2, 11.1.3, 11.2.1, 11.2.2, 11.3.1, 11.3.5, 11.4.3, 11.4.4, 11.4.5 | deleted 15:12Z with Strategy; evidence is the timeline and the control-test and filing records |
| department | 11.1.3, 11.4.5 | deleted 15:12Z; the units a risk or a control binds are the 13 functions and their elements |
| venture-goal | 11.1.1 | tolerance rests on the goals, which carry the venture goal |
| delegation | 11.1.1 | decision rights already say who may accept a risk |
| spend-register | 11.1.2, 11.1.3, 11.3.3 | derive, don't read: money-summary |
| validation-team | 11.2.1, 11.2.2, 11.3.3, 11.4.2, 11.4.4 | not a risk fact; people (Human Capital) replaces it where a person is named (11.3.3, 11.4.2, 11.4.4) |
| knowledge-sources | 11.2.2, 11.3.2 | the sources of law and expert search are the agent's research, a mechanism, not an input |
| internal-terms | 11.3.4, 11.3.6 | leak patterns guard publication; no legal step needs them |
| provenance | 11.3.5 | the timeline is the provenance (derived) |
| connection | 11.1.1, 11.1.2, 11.2.2, 11.3.1, 11.3.4, 11.3.5, 11.4.5 | kept only where a control or a plan names a tool (11.2.1, 11.4.2, 11.4.3, 11.4.4) |
| ownership | 11.1.2, 11.2.1, 11.3.4, 11.4.1, 11.4.2, 11.4.4 | kept only at 11.2.2, where the entity and its grants create duties |
| lease | 11.1.2, 11.2.1, 11.3.4 | kept only at 11.2.2, where a lease creates duties |
| customer | 11.3.1, 11.3.4, 11.4.2, 11.4.3 | kept at 11.2.2 (customer data duties) and 11.4.1 (who depends on the business) |
| support-case | 11.3.1 | kept at 11.3.5, which finds the cause |
| budget | 11.1.1, 11.3.2 | 11.3.3 decides what a remediation spends |
| money-summary | 11.3.3 kept; 11.4.1 dropped | recovery limits are a person's judgment, not a cash figure |
| process | 11.3.6 | kept at 11.1.3, which ties risks to processes |
| support-policy | 11.3.4 | kept at 11.4.1 |
| product | 11.4.2 | kept at 11.4.1 |
| risk and obligation as catch-all inputs | all 16 processes | narrowed to the processes above; inside the function they are wired by 11.0 and need no request |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (risk-and-compliance) | level 1 trigger that opens the first runs of 11.2.2 (duties from the entity, 11.2.2.2) and 11.1.2 (top risks) | mapped (drafted, person confirms) |
| weekly-compliance-check | a scheduled run of 11.2.2: find-due is 11.2.2.6 (obligations-due), catch-new is 11.2.2.2 | mapped (drafted, person confirms) |
| quarterly-risk-review | a scheduled run of 11.1.2 (11.1.2.5 and 11.1.2.6) followed by 11.1.3.6 | mapped (drafted, person confirms) |

## 10. The three To re-derive items

| Item | Resolution |
|---|---|
| 1. ICOM is not authored | Authored for all 16 processes on [the processes page](processes.md#3-level-3-the-processes) (trigger, end state, primary output, typed outputs, inputs with their source, controls, mechanisms, measures, done conditions). Levels 1 and 2 are computed from them. |
| 2. Every boundary row was a handoff | 11.3.2 now writes the expert's advice on corrective-action and raises RO10 to External Relationships. 11.3.3 ends in a Decision and raises RO11 to Finance and Human Capital. 11.3.4 writes the legal-matter, and its definition is widened to every legal matter; the record is owned at the venture, because 12.4.5.1 writes it too (EE-602); counsel is a party reached by RO10. 11.4.5 ends in a Compiled control set per function and raises RO12. |
| 3. Which of the other processes write policy | Every function writes its own policies and controls (Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst). The placement rule therefore puts policy and control at the venture (0). Risk and compliance writes only its own (11.1.1, 11.2.1, 11.2.2, 11.3.6 for policy; 11.1.3, 11.2.1, 11.2.2 for control). Where another function's policy must reflect a compliance obligation, 11 raises a request to that function (RO14). |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 11.1.1 | the function's intake, the risk policy's review date, or a change to the goals | policy | policy, decision: risk tolerance, risk-register document, request: board agenda, request: risk tool, request: adopt risk policy, request | goal, money-summary, risk, decision-rights | venture (0) |
| 11.1.2 | the risk policy is accepted, a quarter ends (today's quarterly-risk-review), or an incident, finding or exercise names a new risk | risk | risk, expected-loss, decision: risk treatment, risk-treatment-status, risks-due, risk-process-conformance, risk-register document, request: review function risks, request: objective, audit-finding, request | policy, goal, constraints, money-summary, incident, audit-finding, exercise, control | 11.1 |
| 11.1.3 | a function's processes or records change, a function's owner asks, or a review date falls due | risk | risk, insurance-review, risk-activity-review, control, risks-due, risk-register document, request: control for a treatment, request | policy, process, money-summary, control | 11.1 |
| 11.2.1 | the risk policy is accepted, a new obligation must be reflected in a policy, or an internal audit is due | policy | policy, control, audit, audit-finding, privacy-policy document, request: controls tool, request: reflect an obligation in a policy | risk, obligation, connection | venture (0) |
| 11.2.2 | intake, the weekly compliance check, a new lease, grant, permit or tax registration, or a notice arrives | obligation | obligation, obligation-assessment, rule-watch, control, policy, control-test, audit-finding, filing, authority-notice, compliance-position, obligations-due, compliance-scorecard, compliance-calendar document, request: tighten connection, request: pay fee, request: regulator relationship, request: reflect an obligation in a policy, metric-reading | ownership, lease, permit, tax-registration, legal-matter, policy, control, constraint-register, publication-policy, relationship | 11.2 |
| 11.3.1 | an audit finding, a failed control test, an incident or a damage cause opens a remediation | corrective-action | corrective-action | audit-finding, risk, obligation | 11.3 |
| 11.3.2 | a corrective action needs a skill the business lacks, or the founder asks | corrective-action | corrective-action, request: engage expert | corrective-action | 11.3 |
| 11.3.3 | a corrective action is accepted | decision: remediation resources | decision: remediation resources, request: fund remediation, request: staff remediation, decision-record, request | corrective-action, budget, money-summary, people | B6 or B8 node |
| 11.3.4 | a remediation, a dispute, a claim, an authority notice or another function's request (12.4) opens a legal question | legal-matter | legal-matter, legal-opinion, legal-hold, decision: engage counsel, request: counsel relationship | corrective-action, authority-notice, contracts, risk, obligation | 11.3 |
| 11.3.5 | an incident, a postmortem, a support case or an audit finding shows harm | corrective-action | corrective-action, damage-study | incident, postmortem, support-case, audit-finding | 11.3 |
| 11.3.6 | a corrective action finds a rule wrong or missing, or a function asks to depart from a rule | policy | policy, policy-exception, decision: policy change, request: amend a function's policy | corrective-action, policy, control, risk, decision-rights | venture (0) |
| 11.4.1 | customers first depend on the business, or a product, a service level or a dependency changes | continuity-plan | continuity-plan, decision: recovery limits | product, service-level, support-policy, risk, relationship | 11.4 |
| 11.4.2 | recovery limits are set, or a dependency changes | continuity-plan | continuity-plan, request: recovery prerequisites | continuity-plan, connection, people, obligation | 11.4 |
| 11.4.3 | a plan's exercise is due, or the plan changed | exercise | exercise | continuity-plan, connection | 11.4 |
| 11.4.4 | a plan's review date, an exercise, or a change to a dependency | continuity-plan | continuity-plan, continuity-coverage | continuity-plan, exercise, connection, people | 11.4 |
| 11.4.5 | any control output changes (policy, control, obligation, risk, hold, exception, plan) | function-control-set | function-control-set, request: adopt control set, request | policy, control, obligation, risk, legal-hold, policy-exception, continuity-plan, publication-policy | compiled |

## Findings for other views (not changed here)

- B2 and B4 name four arrow roles. A support function's output that consumers take as a control (B2's default for functions 7 to 13) is a fifth kind on the producer's side: an output declared `role: control`, paired with a governed-by edge at each consumer's level 1. B2's Arrow type should say so (sketched in section 5.1, not built).
- B6's constraint register lists 'policy its author'. Under Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst every function writes its own policies, so that line stands, and the record type's owner is the venture. B6 also omits Strategy's `constraints` (1.1) and legal holds, which are constraints too.
- The obligation schema's examples include a contract's notice date. Under the 06:22Z rule (derive, don't copy) a contract's duties stay on the contract with its function, and the compliance calendar and constraint register compile them; obligation keeps the duties an authority imposes.
- `meeting-obligation` (C4) and `obligation` are two concepts (R7 keeps both); the meeting kind is owned by the relationship's function and never by 11.
- APQC 11.2.1.3 Manage internal audits carries the definition 'Managing accounts and prepare regular reports on financial performance', which does not describe an audit; the name is used, the text is kept verbatim as a note.
- APQC 12.4.4 Ensure compliance overlaps 11.2.2. Under the port rule function 12 cites 11's records and owns none of them.
- The checker script of 2026-12-15 returns the function root, not the venture, when writers share no prefix, so a writer in another function is reported as 'outside owner 11.0'. T8 would give the venture (0); the check still fails, but its message understates the move.
- The document kinds terms-of-service and liability-waiver are declared by risk-and-compliance in documents.json, but they are customer agreements; under the contract split by counterparty role they belong with the customer-facing function, with 11 reviewing them as a control (C2.3 and C2.5 to confirm).
- The External relationships view (pull request 1253) raises requests to 11 for policy (its RQ15 to RQ18 and RO9). Under Torian's decision of 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst, 12 writes its own policies and those requests go.
- C2.11's build contract for `disclosure` names the venture as owner, and B7 does not state the split of the out log by audience role. Both should, as the External relationships view also finds.
