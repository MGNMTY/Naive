# Five-step pass A: section 1 (the box) against the code

Checked at tchjhnsn/naive main `c45ceaf` (2026-12-14), clone at `/tmp/naive-main`. The design read was `MASTER_DESIGN_1_THE_BOX_2026-12-14.md`, which was written against `24c0caa`. This was a read-only pass. No build or test suite was run, and `node_modules` is not installed, so the element graph was not run. Its feeds were recomputed by `/tmp/pass-a/feeds.ts`, which copies the rule in `packages/naive/src/engine/element-graph.ts:237-311` line for line and resolves routes through the real route table (`records/routes/routes.ts`, which imports no Effect). The write and read counts come from `/tmp/pass-a/writers.ts` and small python one-liners over `packages/naive/src/functions/*/workflows/*.json` (400 workflows, 2,737 steps) and `records/data-model.json` (320 record types: 231 venture, 9 workspace, 80 method). All paths below are relative to `packages/naive/src/` unless they start with `scripts/` or `packages/`.

## 1 Question

Q1. T1 "no edge joins boxes that are not siblings" against the feeds edge. The design treats an arrow as a declared edge. The code derives `feeds` as an implied edge. It joins any two elements of the same level when one writes a record type the other reads (`engine/element-graph.ts:304`, the only test is `a.level !== b.level`), so a parent is never consulted. A step is also attached to every ancestor of its activity (`element-graph.ts:237-240`), and a workflow's reads go to every element its steps touch (`:295`), so one read fans out to the whole chain. The recomputation gives 276,900 feeds edges:

| Level | Edges | Siblings | Not siblings | Cross-function |
|---|---|---|---|---|
| 1 (function) | 156 | 156 | 0 | 156 |
| 2 (process group) | 2,233 | 271 | 1,962 | 1,962 |
| 3 (process) | 19,197 | 684 | 18,513 | 14,614 |
| 4 (activity) | 255,314 | 49 | 255,265 | 188,338 |

So 275,740 of 276,900 edges (99.6 percent) join elements that are not siblings, and 204,914 of them cross functions below level 1. The 156 level-1 edges are between siblings of the venture, which T1 allows. Two shared record types carry most of the evidence: `decision-record` (202,013 evidence entries) and `handoff` (49,643). Leaving those two out still leaves 111,292 edges, of which 110,270 are not between siblings. Recommendation: keep the requirement. A feed is not an arrow. It is a derived "who reads what someone wrote" relation, and the design needs declared arrows with endpoints (section 5 `Arrow`).

Q2. T5 "each record type is the output of exactly one step". At the function level this already holds: no workflow step writes a record type that another function owns (0 of 1,773 writing steps). `checks/check-functions.ts:131-140` and `engine/agents/reach.ts:77-94` enforce it, with `SHARED = ["decisions/*", "operations/handoff/*"]` as the only exception. At the step level it fails. Only 42 venture record types (leaving out decisions and handoffs) are written by any workflow step at all, and 36 of those 42 are written by more than one step. `process` is written by 81 steps (`capabilities/processes/[id]`), `connection` by 71, `support-case` by 29 and `fixed-asset` by 26. Recommendation: question T5 as written. One writing *element* per record type (the function today, an activity later) is enforceable and nearly true. "One step" would split every register into one step per field.

Q3. "Each record type has exactly one writing module" (section 3, zone 2). 60 of 231 venture record types have `function: null` in `records/data-model.json`. Among them are `decision-record`, `venture`, `party`, `meeting`, `worker`, `team`, `artifact`, `signal`, `provenance` and `lint-finding`. `decision-record` is written by all 13 functions (886 step write entries). Recommendation: keep the rule and make level 0 an owner. Give these 60 an explicit owner, `venture` (level 0) or one function, instead of null.

Q4. "The store is all records at venture level." The data model also has 9 workspace-level types (`founder-idea`, `idea-profile`, `founder-private`, `calendar` and others) and 80 method-level types (framework catalogs). The method types are procedure, so they belong inside under 3.1. The workspace types hold a person's own material outside any venture. Recommendation: say in the design that the workspace and person stores are outside the box. `naive capture resolve` (`engine/idea-resolve.ts`) is then the arrow in from outside.

Q5. "A person exists inside only as a pointer, names only." `records/people.schema.json` holds `skills`, `hours_per_week`, `founder_file` and `reports_to` per person. `records/founder.schema.json` holds `joined`, `agreement` and `profile`. These are facts about a role filled (allowed), not contact details. Recommendation: accept them, and state in section 3 that role facts are allowed but personal facts are not. Not checked: what `founder.profile` contains.

Q6. "The legal company is outside." `records/venture.schema.json:118` keeps `legal_form` as a field, and `ownership` (finance) and `founder-agreement` are records. These are knowledge about the outside entity, which 3.1 allows. No record models the company as an actor. Recommendation: no change, but name the legal company as an `outside` endpoint in the level 0 context diagram.

Q7. "Models are outside." This holds. The model is a port (`core/effect/model.ts`, the `agent` and `judge` hooks in `core/runtime.ts`). The judge's answers are kept as records (`judge-answer`, the `judge` journal), which is knowledge. Nothing places a model as an element.

Q8. APQC definitions "stay word for word" and membership check 4 reads them. `functions/pcf.json` holds names only, and its own note says "none of APQC's definitions or measures" (line 7). Recommendation: membership check 4 needs a source of definitions. Either license and import them, or change check 4 to read the name and Naive's parsed definition. Today the design asks for something the repository deliberately does not carry.

## 2 Delete

D1. Derived cross-function `feeds` as edges of the graph. 204,914 cross-function edges below level 1 and 275,740 edges between non-siblings exist only as a consequence of the rule at `element-graph.ts:302-311`. Delete feeds between non-siblings, and keep a derived "reads what X wrote" as a query rather than an edge. `naive effects` uses feeds for propagation (`engine/element-state.ts:163` `propagate`), so it has to move with them (see S2).

D2. A second propagation and statechart interpreter. `engine/element-state.ts:163` has its own `propagate`, and `platform/graph/propagate.ts:200` has the graph's. `checks/graph-coverage.json` lists element-state as "an interpreter of its own beside the machine (audit rank 3)". Delete the element-state interpreter once elements are a node kind. Other hand-written lifecycles beside the machine listed as not-built exceptions: `engine/bets.ts` LIFECYCLE, `engine/pre-registration.ts`, `engine/version-scopes.ts`, `engine/time-box-exit.ts` and `router/handoff-claim.ts`. In total, `graph-coverage.json` has 54 not-built exceptions out of 86.

D3. Workflows whose only output is a shared decision or handoff. No workflow writes only another function's record type (0 of 400). But 152 of 400 workflows write nothing except `decisions/*` or `operations/handoff/[id]`: 83 only decisions and 69 decisions plus handoffs. By function: human-capital 31, finance 21, external-relationships 19, marketing-and-sales 15, strategy 14, capabilities 13, it 10, assets 8, customer-service 8, supply-chain 7, products 3, service-delivery 2, risk-and-compliance 1. 1,325 of 1,850 step write entries (72 percent) are decisions or handoffs. Recommendation: review each of the 152. A workflow that produces no record of its own function has no output arrow under T3. Give it a record or fold it into the workflow that owns the record.

D4. Step-level attachment to every ancestor (`element-graph.ts:237-240`). This inflates feeds and the level-4 graph. Delete it once arrows are declared per level.

D5. A second framework. `packages/apqc-scaffold/engine` (87 `.ts` files) has its own record schemas, checker (C1 to C45), write gates, graph (`graph.ts`) and model (`model.ts`). It is excluded from the layer rules (`scripts/layers.json:20`). Section 1 governs one box. Recommendation: decide which framework the box lives in, and fold or delete the other. Not checked: whether the scaffold's checker already encodes levels or sandboxing.

## 3 Simplify

S1. Use the handoff as the tunnel. Today a handoff (`handoff`, owned by service-delivery, venture level) is how one function hands work to another. Every function writes it under `SHARED` (400 write entries from functions other than service-delivery). That is already "up to the venture, then down". Simplify T2 to: a cross-function arrow is a handoff or decision record at level 0, naming the boundary arrow it carries. Then make `handoff` and `decision-record` level-0 records (owner `venture`) instead of a service-delivery record that all functions write.

S2. One graph of declared arrows. Replace `feeds` with `Arrow` records (section 5), which have endpoints `box` or `boundary`. Derive propagation from those declared arrows through `platform/graph/propagate.ts`, and keep `element-state.ts` only as the kind's table.

S3. Three zones over four code layers. `scripts/layers.json` has layers A (record store, 42 path entries), B (framework, 27), C (harnesses, 9) and D (agents, 4). These are about how the code is built, not the box. Map them: B's `functions/` are modules (zone 1). A is the store and the door (zone 2 and the router). C (CLI, MCP, site, `interfaces/`) and D's runtime bridge (`engine/agents/openshell-bridge.ts`) are ports to the outside, while D's worker definitions are mechanism contracts inside (3.1 part 4). The module sandbox already holds where it matters most: 0 imports between function folders across 449 `.ts` files under `functions/`. `scripts/layer-rules.json` still allows 81 wrong-way imports (down from 112), and `scripts/dependency-rules.json` lists 0 known cycles.

S4. Cross-function reads. 381 of 400 workflows read a record type that another function owns. Under T2 each of those is an input that crosses at least one function boundary. Simplify by declaring, at level 1, the record types each function exposes on its boundary. Reads of anything else are then refused, instead of declaring 381 tunnels one by one.

S5. One timeline. `core/timeline-port.ts:23` numbers seven journals (provenance, workspace, runs, judge, detection, experiments, definitions) with one counter and one lock. At least eight other append-only logs are written outside that counter: `.naive/lint-findings.jsonl` (`checks/role-program.ts`), `freshness.jsonl` (`engine/freshness.ts`), `telemetry.jsonl` (`engine/telemetry.ts`), `sandboxes.jsonl` and `sandbox-rules.jsonl` (`engine/agents/openshell-bridge.ts`), `decision-index-history.jsonl` (`engine/decision-index.ts`), `signed-acts.jsonl` (`core/identity.ts`) and `trigger-errors.jsonl` (`router/orchestration/triggers.ts`). Simplify: either bring each under the counter or classify each as a derived cache that is not part of the timeline.

## 4 Accelerate (build order)

1. Give every venture record type an owner (S1, Q3). Set `function` to `venture` or one function for the 60 null types, and move `handoff` and `decision-record` to the venture. This is data only, and the later checks depend on it.
2. Declare each function's boundary. Write a per-function list of the record types it exposes (outputs) and accepts (inputs) at level 1 (S4). This is data, derived first from today's writes and reads.
3. Add the level 0 context diagram as data: the outside endpoints (people, outside systems, the legal company, published) and the router as the only door.
4. Add the `Arrow` record and a generator that writes arrows from workflows per level, with endpoints `box` or `boundary` (S2).
5. Make the element graph read arrows instead of deriving `feeds`, and move propagation to `platform/graph/propagate.ts` (D1, D2, D4).
6. Review the 152 decision-or-handoff-only workflows (D3).
7. Bring the eight outside-the-counter logs under the timeline or reclassify them (S5).
8. Parsed definitions, the verb list and the membership test (section 7), after the definitions-source question in Q8 is settled.
9. Decide between the scaffold and `packages/naive` (D5). This can run in parallel with 1 to 7.

## 5 Automate (checks)

Each check fails on the listed condition, keeps an exceptions list that may only shrink (the pattern of `scripts/layer-rules.json` and `checks/graph-coverage.json`), and starts at today's count.

- T1 sandbox (`check-arrows.ts`, new). Fails on any arrow or feeds edge between non-siblings. Today's count: 275,740 derived feeds edges, or 110,270 without decision and handoff evidence. No declared arrows exist. Exceptions list: start empty once feeds are no longer edges. While feeds remain, list the edges per function pair rather than per edge.
- T2 tunnel. Fails on a cross-parent connection with no matching boundary arrow at each level crossed. Today's count: 381 workflows read another function's record type with no boundary declaration. Not built.
- T3 coverage (Lean cases, as `Subphases.lean` does today). Fails on a child input that comes from no sibling, boundary or outside source. Today's count: not checked.
- T4 controls inherit. Fails on a child that drops a parent control. The element anatomy holds controls per element (`engine/element-anatomy.ts`). Today's count: not checked.
- T5 one writer. Function level: already enforced by `check-functions.ts:131-140`. Today's count is 0 violations, with the `SHARED` exception for decisions and handoffs, which should shrink to zero once both are owned by the venture. Owner level: fails on a venture record type with `function: null`. Today's count: 60. Step level, if kept: 36 of 42 record types written by workflows.
- T6 membership. Fails on an element with no confirmed parsed definition, or one that fails `belongs`. Today's count: 1,352 level-4 and 215 level-5 APQC elements, plus catalog activities, with no parsed definition. Not built.
- T7 outside. Fails on a write that does not pass the router. `platform/direct-writes.json` already lists 62 files that write outside the router and may only shrink (`platform/check-direct-writes.ts`). Signed person acts: `platform/check-signatures.ts` warns, and does not fail, on unsigned person lines.
- One timeline (new). Fails on an append-only `.jsonl` under `.naive/` that takes no `seq` from the counter. Today's count: 8.
- Code sandbox. Already holds: 0 cross-function imports under `functions/`. Add a check that fails on any import between `functions/<a>/` and `functions/<b>/`, with an exceptions list starting empty.

## Section 9 disagreements: still true or fixed

| Finding | Status at c45ceaf |
|---|---|
| Direct `feeds` edges between elements of different functions, so T1 fails | Still true. 205,070 cross-function feeds edges: 156 at level 1, which are siblings and allowed, and 204,914 below level 1, which are not siblings (`engine/element-graph.ts:304`). |
| 1.1.4 reads only `people/founders`; no edge to relationships or parties | Still true in substance. `functions/strategy/workflows/1-1-4-establish-strategic-vision.json` reads `venture`, the foundation records, `people/founders` and `decisions/*`. It reads no party, investor or account route. Step `define-the-strategic-vision` (1.1.4.1) writes nothing. |
| `governance/ownership` is written by one step with no APQC activity | Still true. `functions/finance/workflows/intake.json`, step `ask-ownership`: engine `person`, no `activity`. It is the only step anywhere that writes `governance/ownership`. |
| 12.1.1 writes `investor-relations/raises/[id]`, a Finance fact, which breaks function 12's compiler rule | Still true. Step `plan-the-borrowing` writes it. The data model assigns `raise` to external-relationships (`writer: function`), so `check-functions` passes it. The disagreement is with the design, not with the code's own rule. |
| No ontology nouns for stakeholder, investor, shareholder or lender | Still true. `terms/ontology.json` has 159 nouns. None has the id stakeholder, investor, shareholder or lender, and only `investor right` mentions an investor. |
| No relationship node kind; `account.schema.json#status` is a not-built coverage exception | Still true. `checks/graph-coverage.json` lists `schema:account.schema.json#status` as not-built (audit rank 11), and `engine/kinds/` has no relationship kind. |
| No parsed definitions, verb list or membership test | Still true. No code names `ParsedDefinition`, a verb list or `belongs`. `functions/pcf.json` also carries no APQC definitions (Q8). |
| No boundary arrows; no level 0 context diagram | Still true. No code names IDEF0, boundary arrows or a context diagram. |

Not checked: T3 and T4 against data, the content of `founder.profile`, the scaffold's own rules, and whether the element graph's runtime output matches this recomputation exactly (it was not run).
