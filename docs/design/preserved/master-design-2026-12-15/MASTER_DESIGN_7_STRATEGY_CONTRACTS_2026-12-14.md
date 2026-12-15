# Master design 7: element contracts, Strategy (APQC 1.0)

> MOVED 2026-12-15: this section's pieces now live in [C2.1](views/C2-1-strategy-apqc-1-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build (Torian's "go" of 05:13Z read as start the element contracts; building waits for its own go). First function of the order strategy, finance, products. Measured at naive main `c45ceaf`.

## 1. Method: code decides the contract, then the theorems check it

1. A generator (`contracts/contracts.ts`) reads each Strategy workflow and writes its process's contract in IDEF0 ICOM: input = the record types it reads, control = what it requires and the decision classes it raises, output = the record types its steps declare they write, mechanism = each step's engine and skill. Nothing is judged; a model reads no prose here. The generated contracts are [contracts/strategy-contracts.md](contracts/strategy-contracts.md).
2. Three checks from section 1 run over them: every input has a producer (T2, the coverage half of the theorem), every element produces an output of its own, and every input has an owner (T5 as amended).
3. A fourth check catches the gap between prose and contract: a step whose sentence says it writes a record but whose `writes` names none.
4. Then each process is given the contract it should have (section 4), from Strategy's own element registry (`functions/strategy/elements.json`, 29 elements, one home each).

The Strategy category has 4 process groups, 24 processes, 82 activities and 19 tasks. Every one of the 82 activities is performed by at least one step, so the activity half of the coverage theorem holds. The other halves do not.

## 2. Findings

| Check | Result |
|---|---|
| Processes that produce a record of their own | 11 of 24. The other 13 write only decisions and handoffs, among them 1.1.4 Establish strategic vision, 1.2.1 Develop overall mission statement, 1.2.2 strategic options, 1.2.3 long-term strategy and all three business model processes (1.4.1 to 1.4.3). |
| Strategy's own element homes that any step produces | 4 of 13 record types: competitor, icp, validation-problem, goal. **Never produced by any step (9):** the venture record's fields, mission, vision, values, value-proposition, market-analysis, business-model, swot and strategic-initiative. The telos, read by 11 processes, is not produced either. Strategy's eight documents read them, so the theorem "a process requires nothing its activities do not produce" fails at the category. |
| Inputs with a producer | 129 of 219 process inputs. 90 read a record type no workflow step writes: telos (read by 11 processes), validation-plan (10), go-to-market and product-market-fit validation (8 each), lead-plan (8) and 21 others. |
| Inputs with an owner | 191 of 219. 28 read record types with no owning function (lead-plan, time-box, department, delegation, element-owners, evidence and others), which the T5 decision of today now requires to be owned. |
| Inputs that cross a boundary | 45 of 219 read another function's records (team plan, market anatomy, exit, product capability, sitemap). Under section 1 each is a boundary arrow through the venture, none declared today. |
| Prose that writes with no declared write | 29 steps. Example: 1.2.1 `formulate-mission` says "write it into the telos statement as a draft for them to accept" and declares no write; the mission record (`foundation/mission`) it should write is never named. |
| Lifecycles | Of the nine home record types checked, only goal carries a `transitions` block (mission, vision, values, value-proposition, market-analysis, business-model, swot and strategic-initiative have none; venture, icp, validation-problem and competitor not checked), so a mission or a vision has no state on the graph machine (accepted by whom, stale when). |
| Workflows outside the PCF | 6 (intake, strategy-review, competitor-review, bet-review, run-experiment, second-door) name no APQC process, so no element owns their outputs. |

The root cause is one pattern: a step whose engine is `person` (the founder says it) carries its output only in prose. The founder's words do reach the record today, through the router, but the contract never says which record, so neither the theorem nor the graph can see the arrow.

## 3. Delete and simplify

- Delete the telos as an input. Since the telos is the goal of kind venture, the 11 reads of `foundation/telos` become reads of that goal, and the telos stays a rendered view.
- A person's step declares its writes like any other step. The engine says who acts; `writes` says what is produced. This one rule closes most of the 29 prose writes.
- The six workflows outside the PCF each get an element: intake and second-door are the venture level's start (level 0), strategy-review sits under 1.3.6, competitor-review under 1.1.1, bet-review and run-experiment under 1.2.2 (evaluating strategic options), each to be confirmed by the membership test (record type plus writes edge) once it is declared.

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
| 1.2.3 Set long-term strategy | none | strategic plan as a document rung built from the above, no record of its own | a document, not a record |
| 1.2.6 Develop and set objectives | goal | unchanged (E25, E26) | holds |
| 1.2.8 Customer experience strategy | icp | the customer stakeholder profile (decided: icp merges into it) | holds |
| 1.3.1, 1.3.3 Develop and select initiatives | goal | strategic-initiative (E27, E28) | fits; today they write goals instead |
| 1.3.4 Establish high-level measures | goal | goal measures (E29) | holds |
| 1.4.1, 1.4.2 Develop and maintain business models | none | business-model (E14 to E20) | fits exactly |
| 1.4.3 Business model governance | none | decisions only, on purpose: a control on 1.4.1 and 1.4.2 | control, not output |
| 1.1.5, 1.2.4, 1.2.5, 1.2.7, 1.2.9, 1.3.5 | none | each is a handoff or a decision by nature (restructuring, alignment, org design, business unit strategy, communication, execution); outputs belong to the function that performs them | record as boundary outputs, not Strategy records |

With these, all 13 home record types have a producing step, and every Strategy document's sections read only produced records. The venture record's fields (name, location, form, industry) are produced by intake at level 0, from the founder, an outside party through the router.

## 5. Runtime view: the founder settles the mission (1.2.1)

Trigger: `naive workflow run strategy/1-2-1-develop-overall-mission-statement` (built). Where: the founder's machine or the hosted working copy; the model outside.

1. The runner opens a workflow run (node workflow-run: none to running; built). Route `foundation/mission` is locked until the pre-registration is live, then open.
2. `define-current-business` (generate): the agent reads the problem, the customer profile and the goal of kind venture, drafts three sentences. Writes nothing (should declare none; it is input to the next step).
3. `formulate-mission` (person): the founder chooses or rewrites; the step writes `foundation/mission` through the router as the person. Today it writes nothing declared (not built: the declared write). The mission record moves none to drafted to accepted on the shared document lifecycle (not built: mission has no `transitions` block).
4. An agent's draft of the mission is held at the gate as any write of a person's record is (built); only the founder accepts it.
5. Failure: the founder does not answer. With `--wait` the run waits on its DurableDeferred (built); without it the step is skipped and stays on the skipped ledger (built). The route stays open; nothing downstream that reads the mission is unlocked.
6. End: mission accepted, the run finished, the one-pager and business plan sections that read E2 render from it.

No new state logic: the mission uses the shared document lifecycle that is already model-checked, so no TLA+ model is added here.

## 6. Checks to add (each with an exceptions list that may only shrink)

| Check | Fails on | Today |
|---|---|---|
| Produced inputs (T2) | a workflow read of a record type no step writes and no outside party supplies | 90 in Strategy |
| Own output | a process whose declared writes are only decisions and handoffs, unless marked control or boundary | 13 in Strategy, 6 of them justified (section 4 last rows) |
| Home produced | an element registry home no step writes | 9 of 13 |
| Prose write | a step whose sentence says write, record or set into a record and declares no write | 29 |
| Lifecycle on homes | an element home record type with no `transitions` block | 8 of the 9 checked |

The generator and checks run per function, so the same pass covers Finance and Products next.

## 7. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): a person's step declares the records it writes, like any other step.
2. Decided 2026-12-14 (Torian): add "define values and what the business will not do" as an activity under 1.2.1, writing the values record (E4), subject to the membership test.
3. Decided 2026-12-14 (Torian): the six processes in the last row of section 4 stay record-less in Strategy; their outputs are handoffs and decisions, and the receiving function owns and writes the records they cause.

## 8. A constraint from the 2026-11-27 decision

On 2026-11-27 Torian left the process workflows' writes undeclared for twelve routes (telos, markets, industries, sitemap, design system, publish terms, product capabilities, validation solution, pricing, go-to-market, interviews, plan), because the prerequisite lock refuses a write to a route that only blocked workflows write, and the process workflows wait on the intake meeting. Declaring the telos write in 1.1.4 alone would lock the telos behind the intake that drafts it: a deadlock.

Today's decision (person steps declare their writes) keeps that 11-27 rule safe only if every first producer declares too: the intake step that drafts the telos (the goal of kind venture) and the venture record's fields declares that write, so the route always has one writer that is not blocked. The check "home produced" must therefore also check "first producer unblocked": for each element home, at least one declared writer whose `requires` the venture can meet from nothing. Checked with TLC 2.19 (`models/prereq-lock/`): with the intake declaring its telos write (`PrereqLock.cfg`) no error, 3 states, every run reaches telos written and intake closed. With only 1.1.4 declaring it (`PrereqLockOnlyProcess.cfg`) `NoDeadlock` breaks in the initial state: the telos route is locked because its only declared writer waits on an intake that cannot close without the telos. That path is the failure scenario of the runtime view: today it is avoided only because nobody declares the write, which is the defect section 2 found.
