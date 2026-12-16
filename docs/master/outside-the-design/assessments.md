# Assessments: dated measurements, cited as evidence

Not part of the master design. Word for word from the old sections.

<!-- from section 6: 1. Question: what the code says against the design (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 1. Question: what the code says against the design

| Design rule | Code today | Source |
|---|---|---|
| T1: arrows only between parent and child or siblings | 276,900 derived `feeds` edges; 275,740 join non-siblings, because a step is attached to every ancestor and the rule checks only same level (`element-graph.ts:237`, `:304`). 110,270 remain without decision and handoff evidence. | A |
| T5: one writer | Holds per function: 0 of 1,773 writing steps write another function's record type (`check-functions.ts:131-140`). Fails per step: 36 of 42 written record types have several writing steps. 60 of 231 venture record types have no owner. | A |
| One timeline | Seven journals share the counter; 8 append logs under `.naive/` do not. 62 files write outside the router. | A |
| One relationship kind | Seven separate relationship lifecycles (account, customer, `raise.targets[]`, supplier, partner, stakeholder, `team-plan.recruiting[]`); investors have none; lenders are written as investors by `12-1-1`. | B |
| Contact channels only in the founder's tools | No schema names email or phone, but `data-master.schema.json` is open (`additionalProperties: true`) over customers and investors. | B |
| One meeting kind, goals per round | Five meeting shapes; a meeting holds one `goal` string; attendees cannot name an outside party. | B |
| Engagement is durable | The durable engine defaults to memory (`core/effect/durable.ts:31-36`), which is the TLC bug path that loses unmet factors on a crash. `DurableClock` is used 0 times. | B |
| Clock is provided by the runtime | `check-clock.ts` exempts all of `core/` and `store/`: 19 system clock reads, 9 of them business time, including every provenance line's `at`. `withNaiveClock` has no callers; 98 files call `now()` directly. | C |
| System of record is a person's move | Said in four unconnected places (matrix `rules`, `records` shorthand, `functions.systems`, a connection's `authoritative_for`); `knowledge-sources` has no writer rule, and the MCP setup tool writes it as an agent. | C |
| Mechanisms through effect/ai where it exists | Only 4 files use effect/ai, all for the judge. Hand-built: the MCP server (464 lines, 22 tools), the model port (`core/effect/model.ts`, whose `Model` clashes by name), two tool schema arrays, four frontmatter parsers, 33 of 34 judge sites. 0 of 256 SKILL.md generated; 12 break the Agent Skills spec. | C |
| Docs state the master design | Root AGENTS.md is 1,550 lines, 95% of its file references repeated in READMEs. Four layering schemes coexist and none names the zones. "Level 6" appears nowhere. "Venture" outnumbers "business" 1,389 to 274 in SKILL.md files, including the plugin's own. 62 citations point at deleted designs. AGENTS.md says 6 generated kinds; there are 85. | C, D |

<!-- from section 6: 2. Delete (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 2. Delete

1. The derived `feeds` edges as edges. A cross-function flow becomes a declared boundary arrow at level 1, tunnelled through the venture; feeds stay only as a read-time view.
2. The seven relationship lifecycles, migrated into one relationship kind, each migration deleting its old status in the same change.
3. `functions.systems` and its `connected | pointed` status, folded into the source map's rules.
4. Hand-built mechanisms where an effect/ai module does the job: the MCP dispatcher, the model port, the tool arrays, the frontmatter parsers.
5. About 1,180 lines of AGENTS.md, the old layer labels and the dead design citations.

<!-- from section 6: 3. Simplify (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 3. Simplify

- Ownership at the function level (T5 restated): every venture record type has one owning function or the venture itself; decisions and handoffs belong to the venture. Several steps of one function may write one type. This replaces "one writer per step", which the design never needed.
- One door for time: a `Clock` service the runtime provides, business time read only through it.
- One table for the system of record, changed only by a person.
- Docs top-down: the box, its zones, the four parts inside (3.1), levels 0 to 6, the outside, relationships, meetings, harnesses. AGENTS.md becomes a one-page map.

<!-- from section 6: 4. Accelerate: one build order across all four passes (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 4. Accelerate: one build order across all four passes

Nothing here is built until Torian says the designs are sealed and says go. Each line is one pull request; lines in one wave do not depend on each other and can run in parallel.

- Wave 0 (decisions and data, no behaviour): rename `stakeholder` to `project-stakeholder-register` and `engagement` to `service-engagement` (decided), each with a `naive upgrade` migration; the master design as EE decision records; an owner for each of the 60 unowned record types, decisions and handoffs to the venture; close `data-master.schema.json`; the durable engine refuses memory for engagements.
- Wave 1: the clock service (fixes provenance under `NAIVE_NOW`); a person-only door on the source map; boundary declarations per function (inputs and outputs at level 1) and the level 0 context as data; stakeholder profile record (the ICP merge).
- Wave 2: arrows as records and a generator; the element graph reads arrows; the relationship kind with its Lean cases; `functions.systems` folded into rules; tools as a generated `Toolkit`.
- Wave 3: migrations into the relationship kind; meeting goals as goal ids and outside attendees; the MCP server on `McpServer`; the model port on `LanguageModel`; the manifest generator and generated skills.
- Wave 4: the engagement program; obligations, occurrences, the slot solver and the send program; the system-of-record kind; then the APQC fold F0 to F9 on top of the boundary declarations.
- Docs rewrite runs beside every wave: MASTER_ARCHITECTURE first, then AGENTS.md cut to a map, then the plugin's own skills.
- Stage 1 web app work (AG-UI stream, generated object actions) waits on Torian's release judgment.

<!-- from section 6: 5. Automate: checks, each with an exceptions list that may only shrink (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 5. Automate: checks, each with an exceptions list that may only shrink

| Check | Fails on | Today |
|---|---|---|
| `check-arrows` (T1) | an arrow or feeds edge between non-siblings | 275,740 derived edges, listed per function pair until feeds stop being edges |
| T2 tunnel | a cross-function read with no boundary arrow | 381 of 400 workflows |
| T5 owner | a venture record type with no owner | 60 |
| One timeline | an append log under `.naive/` with no `seq` | 8 |
| Code sandbox | an import between two function folders | 0, start empty |
| Relationship lifecycles | a status on a party-linked record that is not the relationship kind | 7 |
| No contact details | an email or phone field, or an open schema, on a party-linked record | 1 open schema |
| Clock | a system clock read outside named lines | 19 reads in 2 exempt folders |
| Source map | a system-of-record change with no person's provenance line | not built |
| effect/ai | a hand-built JSON-RPC dispatcher, chat completions call, tool array, frontmatter parser | per-file baseline, about 9 files |
| Skills | a SKILL.md `Skill.fromFiles` refuses, or a generated one that is stale | 12 of 256 |
| Terms in docs | "box" outside IDEF0, "venture" in user-facing text, "competing harness", people described inside | not counted per term yet |
| AGENTS.md map | over a line budget, or naming a file a README names | 1,550 lines |

T3 (coverage) and T4 (controls inherit) were not checked; they are Lean cases once arrows exist. T6 (membership) waits on parsed definitions: 1,352 level 4 and 215 level 5 elements have none.

<!-- from section 6: 6. Questions for Torian (asked one at a time) (MASTER_DESIGN_6_FIVE_STEP_PASS_2026-12-14.md) -->
## 6. Questions for Torian (asked one at a time)

1. Decided 2026-12-14 (Torian): founder's calendar only. `engine/calendar.ts` and the record types `calendar` and `calendar-event` are deleted (wave D, 2026-12-15); times are read and booked through a calendar connection, and the meeting node holds when and who. (Was: a workspace calendar already exists (`engine/calendar.ts`, record type `calendar-event`), against section 4's "don't build a calendar". Keep it as Naive's internal record of meetings, or delete it in favour of the founder's calendar through a connection?)
2. Decided 2026-12-14 (Torian): rename the old records. `stakeholder` becomes `project-stakeholder-register` and `engagement` becomes `service-engagement` (wave 0, data and migrations); the design keeps stakeholder profile and engagement program. (Was: `stakeholder` (a capabilities project register) and `engagement` (a service delivery record) are taken names. Rename the old ones, or name the new things differently?)
3. Decided 2026-12-14 (Torian): keep "a venture in a box" as the one named exception; the terms check allows that exact phrase and refuses any other use of "box" outside an IDEF0 diagram. (Was: "A venture in a box" is the product's descriptor, and "box" is now reserved for IDEF0 diagrams. Keep the descriptor as the one named exception?)
4. Decided 2026-12-14 (Torian): T5 is one owner per record type (one function or the venture); several steps of the owner may write it. Section 1's T5 is amended to say so.

<!-- from section 7: 1. Method: code decides the contract, then the theorems check it (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 1. Method: code decides the contract, then the theorems check it

1. A generator (`contracts/contracts.ts`) reads each Strategy workflow and writes its process's contract in IDEF0 ICOM: input = the record types it reads, control = what it requires and the decision classes it raises, output = the record types its steps declare they write, mechanism = each step's engine and skill. Nothing is judged; a model reads no prose here. The generated contracts are [contracts/strategy-contracts.md](../contracts/strategy-contracts.md).
2. Three checks from section 1 run over them: every input has a producer (T2, the coverage half of the theorem), every element produces an output of its own, and every input has an owner (T5 as amended).
3. A fourth check catches the gap between prose and contract: a step whose sentence says it writes a record but whose `writes` names none.
4. Then each process is given the contract it should have (section 4), from Strategy's own element registry (`functions/strategy/elements.json`, 29 elements, one home each).

The Strategy category has 4 process groups, 24 processes, 82 activities and 19 tasks. Every one of the 82 activities is performed by at least one step, so the activity half of the coverage theorem holds. The other halves do not.

<!-- from section 7: 2. Findings (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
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

<!-- from section 7: 3. Delete and simplify (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 3. Delete and simplify

- Delete the telos as an input. Since the telos is the goal of kind venture, the 11 reads of `foundation/telos` become reads of that goal, and the telos stays a rendered view.
- A person's step declares its writes like any other step. The engine says who acts; `writes` says what is produced. This one rule closes most of the 29 prose writes.
- The six workflows outside the PCF each get an element: intake and second-door are the venture level's start (level 0), strategy-review sits under 1.3.6, competitor-review under 1.1.1, bet-review and run-experiment under 1.2.2 (evaluating strategic options), each to be confirmed by the membership test (record type plus writes edge) once it is declared.

<!-- from section 8: 1.1 Findings (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
### 1.1 Findings

| Check | Result |
|---|---|
| Activities performed by a step | 190 of 190 |
| Processes with a record of their own | 26 of 47. Record-less: 9.1.5, 9.2.1, 9.2.4, 9.3.1, 9.3.3, 9.5.1, 9.7.1, 9.7.3, 9.7.5, all three of 9.8 (internal controls), 9.10.1, 9.10.3, and seven of the eleven 9.11 (trade) processes |
| What the 26 write | Four catch-all record types: `money-account`, `money-summary`, `spend-register`, `budget`. 9.2.2 Invoice customer writes `budget`; 9.5.3 payroll taxes writes `budget`; 9.3.2 general accounting writes `spend-register` |
| Finance's own record types never produced and never read | **14 of 22:** ledger-account, journal-entry, financial-statement, invoice, payment, expense-claim, exchange-rate, forecast, financial-instrument, tax-registration, fraud-case, pay-run, trade-screening, customs-declaration. Their schemas and routes exist; no workflow touches them |
| Cap table (`ownership`) | read by 33 workflows, written by one step (intake `ask-ownership`); no APQC process writes it, and 9.7.4 Manage debt and investment does not |
| Inputs with a producer | 343 of 396. No producer: `deal` (read 16 times, marketing and sales owns it, nothing writes it), validation-team (10), market-anatomy (8), decision-rights, delegation, board |
| Inputs that cross a boundary | 205 of 396 (52%), most from marketing and sales (50) and risk and compliance (45) |
| Prose writes with no declared write | 26 steps |

<!-- from section 8: 1.2 Delete and simplify (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
### 1.2 Delete and simplify

- Delete the four catch-alls as outputs of the APQC processes. Each process writes the precise record type that already exists for it, and `money-summary` becomes a derived view (a summary is computed, never written).
- Most of Finance's records are mirrors, not originals. Under section 3 (the outside) an invoice, a payment, a pay run, a journal entry and a tax filing originate in the rails (Stripe, Ramp, Gusto, QuickBooks, Avalara), which hold custody of money and law. In the contract their input is a source across the boundary and the process's output is the synced record, with its system of record `external` or `synced`, never `naive`. Naive never moves money; the high-trust rule stands.

<!-- from section 8: 2.1 Findings (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
### 2.1 Findings

| Check | Result |
|---|---|
| Activities performed by a step | 65 of 65 |
| Processes with a record of their own | 9 of 12; record-less: 2.1.3 patents and regulatory, 2.3.3 prepare for production, 2.3.5 recall strategy |
| What they write | Eight of the nine write only the product card (`product`) and nothing finer; 2.3.1 Design and prototype writes only `bug` |
| Products' own record types | product w14/r143, bug w3/r45; **product-capability (the features) is read 25 times and produced by no step**; version-scope, anatomy-answers and anatomy-input are neither produced nor read by any workflow |
| Requirement (owned by Strategy) | read 17 times, produced by no step |
| Inputs with a producer | 105 of 142 |
| Inputs that cross a boundary | 103 of 142 (73%), 53 of them from Strategy |
| Prose writes with no declared write | 19 steps |

<!-- from section 9: 1. Findings (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 1. Findings

| Check | Result |
|---|---|
| Activities performed by a step | 149 of 149 |
| Processes with a record of their own | 17 of 31. Record-less: 3.1.1 and 3.1.2 (market intelligence and opportunities), 3.2.3 pricing strategy, 3.2.4 to 3.2.6 (channels, communication), 3.3.1, 3.3.2, 3.3.6, 3.3.8 (go-to-market) and 3.4.1, 3.4.3 to 3.4.5 (forecast, budgets, goals and measures) |
| What the 17 write | Four catch-alls: `customer`, `opportunity`, `marketing-message`, `marketing-brand`. Pricing (3.3.3) and packaging (3.3.7) write a marketing message; sales orders (3.5.4) and quotes (3.5.3) write an opportunity and a customer |
| Marketing's own record types never produced | **17 of 21.** Eleven are neither produced nor read: interaction, campaign, marketing-plan, channel, price-list, loyalty-program, quote, sales-order, segment, market-study, customer-journey. Six are read but never produced: market-anatomy (read 45), deal (41), sitemap (19), content (14), publish terms (4) and design system (2) |
| `deal` | read 41 times across functions (16 by Finance), produced by no step; overlaps `opportunity` (written 20 times). Two records for one thing |
| Inputs with a producer | 216 of 308; no producer: market-anatomy (20), publication-policy (16), sitemap (10), telos (6), time-box (5) |
| Inputs that cross a boundary | 164 of 308 |
| Prose writes with no declared write | 25 steps |
| Workflows outside the PCF | 5: intake, site-copy, site-documents, campaign-daily-review, weekly-pipeline-review |

Section 2 (relationships) already decided that `customer` and `account` fold into the one relationship kind with role customer. That removes one catch-all; the deal and opportunity question is the sales side of the same move.

<!-- from section 10: 3. Applying the rules to the other nine functions (MASTER_DESIGN_10_ALL_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 3. Applying the rules to the other nine functions

With R1 to R9, the target contract of each process in the remaining nine is mechanical except where a rule does not settle it. The generator can propose each process's target outputs (R5: the owned type whose name or element matches the process; R4: boundary when the process's verb produces another function's type), and a person reviews only the cases no rule settles. Those cases are what sections 7 to 9 brought as questions: a record type in the wrong function, two types for one concept, an APQC activity missing.

Known cases already visible in the counts:
- Human capital: 31 of 38 processes produce nothing of their own, and section 2 already folds recruiting into the relationship kind (role employee, cofounder).
- External relationships: 19 of 23 record-less; section 2's relationship kind and stakeholder profiles are its outputs.
- IT and Capabilities: 49 and 62 inputs read record types with no owner (section 6 found 60 such types).
- Risk and compliance: 12 of 14 owned types never produced.

<!-- from section 11: 10. Result across the nine (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 10. Result across the nine

Every owned record type in the nine functions is bound to at least one producing process, except the types moved or folded by decisions already made (investor, partner, raise, founder, deal). Every catch-all (supplier, connection, process, obligation, people) is narrowed to the processes whose element it is. The coverage check of section 6 then runs per function; the numbers come from the generator once the contracts are code.

<!-- from section 12: 3. Run over Naive today (MASTER_DESIGN_12_PLACEMENT_THEOREM_2026-12-14.md) -->
## 3. Run over Naive today

[contracts/placement.ts](../contracts/placement.ts) computes W(t) from every step's declared writes at naive main `c45ceaf` ([contracts/placement.json](../contracts/placement.json)).

| Result | Record types (231 venture-level types) |
|---|---|
| Proved, and the owner matches the data model | 42 |
| Owner differs from the data model | 0 |
| Venture | 2: decision-record (shared, every function), handoff (shared) |
| No writer, so no owner | 187 |

So 187 of 231 types are placed today only by a line in `data-model.json` that nothing proves.

<!-- from section 12: 4. Run over the target contracts (MASTER_DESIGN_12_PLACEMENT_THEOREM_2026-12-14.md) -->
## 4. Run over the target contracts

[contracts/placement-target.ts](../contracts/placement-target.ts) reads the target tables of sections 7 to 11 ([contracts/placement-target.json](../contracts/placement-target.json)). Of the 129 types those tables bind, 115 are proved in the function the data model names. A manual check of the rest found that most are rows the parser misread (rows marked "boundary output", where the function writes only a handoff). After that check, two results stand:

- **relationship** is written by Marketing and sales (customers, sales partners) and External relationships (investors, lenders, press). Split by role. This matches the decision of 01:41Z that a port function serves each role. One relationship kind, one record type per role, each owned by its port function.
- **handoff** is shared, so the venture owns it. Same as decided.

<!-- from section 13: 4. The trial behind the flip (MASTER_DESIGN_13_DERIVE_NOT_READ_2026-12-14.md) -->
## 4. The trial behind the flip

Five types with the most conditional keywords (bet, idea-profile, reception, experiment, target-architecture) were written as Effect Schema modules: `spike-record-modules/RESULTS.md`.

- **Mutation cases.** On 13,572 cases, today's schema in `validate.ts`, the module's decoder, and the exported schema in `validate.ts` and in Ajv agree every time.
- **Generated values.** On 16,711 variants of values generated from the modules, the module and today's schema agree every time.
- **Form only.**
  - `oneOf` becomes `anyOf`; the branches are disjoint, so verdicts do not change.
  - A cross-file `$ref` becomes an imported module with an `identifier`, exported under `$defs`.
  - A pattern needs the `u` flag, or Effect omits it from the export.
  - Descriptions move into `.annotate`.
- **Cost.** `if`/`then`, `not` and `dependentRequired` have no Effect builder. The `when` and `dependentRequired` helpers write each rule once, as data, and give both the check and the fragment. A rule on a nested field needed a hand-written check and fragment (one case in five types).
- **Gain.** A discriminator rule becomes a type: a selection-rule bet without `rule`, or with `claim`, fails `tsc`.

<!-- from section 15: 3. Coding agents (MASTER_DESIGN_15_HARNESS_INTEGRATIONS_2026-12-14.md) -->
## 3. Coding agents

| Harness | MCP config | Skills path | Plugin | Subagents | Hooks | Rules file | Sandbox / deny | Headless | Own model endpoint |
|---|---|---|---|---|---|---|---|---|---|
| Claude Code | `.mcp.json`, `~/.claude.json`; stdio, HTTP | `.claude/skills` | `.claude-plugin/` | `.claude/agents/*.md` | 33 events, `settings.json` | CLAUDE.md, `.claude/rules` | allow/ask/deny; Bash sandbox | `claude -p --bare` | `ANTHROPIC_BASE_URL` (Anthropic format) |
| Codex | `~/.codex/config.toml` (project config only in trusted projects) | `.agents/skills` | root `plugin.json`; reads `.claude-plugin/marketplace.json` | `.codex/agents/*.toml` (local only) | 14 events, `hooks.json` | AGENTS.md (32 KiB cap) | `sandbox_mode`, `approval_policy` | `codex exec --json` | `[model_providers]` in user config only |
| Grok Build (was Cursor) | `.cursor/mcp.json`; TUI `grok mcp add` | `.agents/skills`, also reads `.claude/skills` | `.cursor-plugin/` or Agent Plugins | `.cursor/agents`, `.claude/agents` | about 21 events, `.cursor/hooks.json` | `.cursor/rules/*.mdc`, AGENTS.md | allowlists only (no deny), sandbox network deny | `grok -p` | BYOK; base URL unconfirmed |
| Gemini CLI (now Antigravity for free tier) | `.gemini/settings.json` | `.gemini/skills`, `.agents/skills` | extensions | `.gemini/agents` | 11 events | GEMINI.md | policy engine + sandbox | `-p` | unconfirmed |
| OpenCode | `opencode.json` | `.opencode/skills`, `.claude/skills`, `.agents/skills` | JS/TS plugins | `.opencode/agents` | via plugins | AGENTS.md, falls back to CLAUDE.md | allow/ask/deny, **no sandbox** | `opencode run` | yes, any OpenAI or Anthropic compatible |
| Devin (was Windsurf) | `.devin/mcp_config.json` | `.devin/skills`, `.agents/skills` | `.devin-plugin/`, falls back to `.claude-plugin/` | yes | PreToolUse, PostToolUse, Stop... | AGENTS.md, `.devin/rules` | allow/ask/deny, `--sandbox` | `devin -p` | no (built-in models only) |
| Copilot in VS Code | `.mcp.json`, `~/.copilot/mcp-config.json` | `.github/skills`, also `.claude/skills`, `.agents/skills` | Agent Plugins, `.claude-plugin` | `.github/agents/*.agent.md` | 9 events; also reads `.claude/settings.json` | copilot-instructions, AGENTS.md, CLAUDE.md | sandbox off by default | `copilot -p` | Custom Endpoint provider |

Hosted and headless limits that matter to our runtime:
- `claude -p` cannot do an OAuth sign-in to an MCP server. Without `--bare` it runs a repository's hooks and `.mcp.json` servers with no trust prompt, so our runtime always passes `--bare`.
- Codex custom agents run only in local clients.
- Gemini's `ask_user` counts as deny in non-interactive mode.
- Grok Build cloud agents ignore `~/.cursor/mcp.json`.

<!-- from section 15: 4. Assistants and messaging (MASTER_DESIGN_15_HARNESS_INTEGRATIONS_2026-12-14.md) -->
## 4. Assistants and messaging

| Harness | MCP | Skills | How to list | Confirmation of actions | Lives in |
|---|---|---|---|---|---|
| Claude apps (claude.ai, Desktop, mobile) | Remote connector on public HTTPS, OAuth; local only in Desktop (.mcpb, private) | ZIP upload or plugin | Directory via developer portal: plugin or remote connector | Asks per tool, "Allow always"; Research mode runs tools without asking | Web, desktop, mobile |
| Claude Duet | Uses the user's Claude connectors (custom MCP unconfirmed) | Carried over from the account | Plugins | Asks before email or payment; may save drafts | Its own messaging app; sends email with approval |
| ChatGPT (and Codex in desktop) | Developer mode; OAuth (CIMD/DCR); public servers cannot use API keys | Inside plugins | Plugin ZIP; review with tests, demo, test account; daily rescans | Every tool without `readOnlyHint` confirmed | Web, desktop, mobile |
| grok.com | Custom connector URL, public | unconfirmed | No public directory found | unconfirmed | Web |
| Perplexity | Custom remote connector, OAuth or key, fixed source IPs | unconfirmed | Org admins | unconfirmed | Web; Slack unconfirmed |
| Copilot Studio / M365 | Streamable HTTP only; OAuth or user key | unconfirmed | Admin approval in M365 | unconfirmed | Teams, M365 (unconfirmed) |
| Hermes Agent (Nous) | stdio, HTTP; OAuth 2.1 | agentskills.io; Skills Hub reads `.well-known` | GitHub repo of skills | Trust levels; `/approve` in chat | Self-hosted gateway: Telegram, Slack, WhatsApp, Signal, SMS, email, iMessage... |
| OpenClaw | stdio, HTTP; OAuth per sender; can itself be an MCP server | SKILL.md | ClawHub publish | Approval buttons in Slack, Telegram, Discord, Teams | Gateway, 30+ channels |

Hermes and OpenClaw are how an agent lives in WhatsApp, Telegram and iMessage. They are self-hosted on the user's machine with the user's own model keys. Duet is Anthropic's hosted counterpart.

<!-- from section 15: 8. Renames found (MASTER_DESIGN_15_HARNESS_INTEGRATIONS_2026-12-14.md) -->
## 8. Renames found

Cursor's docs now redirect to docs.grok.com/build ("Grok Build", still `.cursor/` paths). Windsurf is now Devin Desktop and CLI. Gemini CLI was replaced by Antigravity CLI for free-tier users on 2026-06-18. Duet is Anthropic's Claude Duet.

<!-- from section 19: 7. What breaks today, by check (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 7. What breaks today, by check

| Check | Breaks on Strategy today | Fix in this design |
|---|---|---|
| C1 Boundary | 45 process reads name another function's record directly | moved up to the 1.0 table in section 3 |
| C2 Supply | 28 reads of record types with no owner (lead-plan, department, delegation, time-box, element-owners, evidence and others) | each gets an owner or is deleted as a read (question 2) |
| C3 Return | 6 workflows outside the PCF (intake, second-door, strategy-review, competitor-review, bet-review, run-experiment) | placed per section 7.3: intake and second-door at level 0, the rest as activities |
| C4 Ownership | goal is written at level 0 and in Strategy | finding 1, question 1 |
| C5 Coverage | 9 of 13 element homes never produced; 90 inputs with no producer | the section 7 output table gives each one a writer |

The counts are the section 7 measures. They get re-measured when the checks exist (not built).

<!-- from section 19: 8. Findings (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 8. Findings

1. **Decided 15:11Z (Torian): the "top goal" is retired with the telos.** The PCF never asks for it: 1.1.4 Establish strategic vision writes the vision, and 1.2.6 Develop and set organizational objectives writes the objectives. Every goal is an objective, written by 1.2.6 and owned by 1.2. The goal `kind` value `venture` (a leftover of the 10-30 telos-to-goals migration) goes. Intake only collects the founder's own words, which 1.1.4 reads. This also removes the section 8 special rule: nothing waits on intake to write a goal.
2. **Strategy reads more of Finance than it should.** 1.1.3, 1.2.3 and others read budget, spend-register and money-summary. Under derive-not-read (section 13), Strategy needs one derived figure (runway or cash position), not three registers. Proposed: 1.0 declares only `finance/money-summary` (derived) and ownership.
3. **The customer profile has two writers.** 1.1.2 (survey needs) and 1.2.8 both write it today. If 1.1.2 writes the problem only and 1.2.8 writes the profile, the profile is owned by 1.2 and 1.2 hands it down. Otherwise it rises to 1.0.
4. **Wiring is static.** All of sections 3 to 5 are declarations, and C1 to C5 check them before anything runs. No new state logic, so no new TLA+ model: the run uses the request lifecycle already checked in `models/import-request/`.

<!-- from section 21: 1. The question (MASTER_DESIGN_21_STAKEHOLDER_CLIMB_2026-12-14.md) -->
## 1. The question

1.1.4.2 Align stakeholders around strategic vision (10035) says: "Map all stakeholders in strategic configurations ... and position the organization relative to them."
"Map" and "position relative to them" need the stakeholders to exist before the work starts. So the list is an input. The question is who produces it.

<!-- from section 21: 2. What a stakeholder is, by the PCF's own words (MASTER_DESIGN_21_STAKEHOLDER_CLIMB_2026-12-14.md) -->
## 2. What a stakeholder is, by the PCF's own words

- 1.1.4.2: "those entities, associated with the organization that have a direct bearing on its operations and output".
- 7.1.3.3: "the people who can affect or be affected by the organization's actions, objectives, and policies such as the creditors, shareholders, employees, and suppliers" (this is Freeman's 1984 definition).
- 12.4.2 lists the classes: "shareholders, management, customers, suppliers, financiers, government, and the community".
- 12.0 adds: "investors, government and industry, the board of directors, and the general public", and says "This is not related to customer management."

So "stakeholder" is a supertype. Its subtypes are the classes above. Each subtype is a role a party plays toward the business.

<!-- from section 21: 3. Elimination: no element in any function produces the whole list (MASTER_DESIGN_21_STAKEHOLDER_CLIMB_2026-12-14.md) -->
## 3. Elimination: no element in any function produces the whole list

Rule: an element produces the whole list only if (a) its verb produces (identify, determine, create, maintain) and (b) its object is "stakeholders" with no scope modifier.

All 45 elements in the 13 files that mention stakeholders were checked. Only 5 have a producing verb with stakeholders as the object:

| Element | Verb | Scope modifier | Whole list? |
|---|---|---|---|
| 2.1.1.6 Plan for product/service offering modifications | identify | "involved" in a product change | no |
| 4.1.1.6 Define production network and supply constraints | create | "production stakeholders" | no |
| 13.2.2.2 Manage program stakeholders and partners | manage | "of the business programs" | no |
| 13.4.1.1 Determine stakeholders | determine | "affected by the change" | no |
| 1.1.4.2 Align stakeholders around strategic vision | map, orient | "all" | no: the verb consumes the set, it does not find it |

And no function's level 1 claims the whole set: 12.0 is the nearest, and it excludes customers in its own definition.

Why Strategy cannot produce it either: by 1.1.4.2's own definition, a stakeholder has "a direct bearing on its operations and output". Operations and output are performed by functions 2 to 13. Strategy performs none of them, so it cannot be the first to meet any stakeholder. It can only receive them.

Conclusion: no element produces the whole list. Each function produces the stakeholders of its own role.

<!-- from section 21: 4. Who produces each class (MASTER_DESIGN_21_STAKEHOLDER_CLIMB_2026-12-14.md) -->
## 4. Who produces each class

| Class | Producer element(s) | Verb | Naive record today |
|---|---|---|---|
| Customers (prospects) | 3.5.1.1 Identify potential customers | identify | account (status prospect) |
| Customers (acquired) | 3.5.2.5 Manage customer master data | maintain | account |
| Customers (billing view) | 9.2.2.1 Maintain customer/product master files | maintain | second writer: split by field (finance writes billing fields only) |
| Sales partners, alliances | 3.4.2.3 Select alliances, 3.5.5.4 Manage partner master data | select, maintain | partner |
| Suppliers | 4.2.3.1 Select suppliers, 4.2.5 Manage suppliers | select, maintain | supplier |
| Logistics sources | 4.1.7.2 Establish sourcing relationships | establish | supplier |
| Candidates | 7.2.2.3 Develop and maintain candidate pool, 7.2.5.2 Create applicant record | maintain, create | none (gap in records) |
| Employees, management | 7.7.3 Manage and maintain employee data | maintain | none as a relationship (gap in records) |
| Labor bodies | 7.4.1 Manage labor relations | manage | partner (kind) |
| Lenders (existing) | 12.1.1 Plan, build, and manage lender relations | manage | none |
| Analysts | 12.1.2 Plan, build, and manage analyst relations | manage | partner (kind analyst) |
| Shareholders | 12.1.3 Communicate with shareholders | communicate (reads the list) | cap table (finance) |
| Board | 9.8.1.1 Establish board of directors, 12.3 Manage relations with board | establish, maintain | board |
| Regulators (compliance) | 11.2.2.2 Identify applicable regulatory requirements, 11.2.2.9 Maintain relationships with regulators | identify, maintain | partner (kind government) |
| Government, industry (policy) | 12.2.1, 12.2.2.1 Establish relationships with agencies | establish | partner (kind government, trade group) |
| Community, media | 12.5.1, 12.5.2 | manage | partner (kind community, outlet) |

Two rows are shared by two functions and are split by role, not by owner: the regulator is an authority to Risk and Compliance (11) and a policy maker to External Relationships (12). Under the decision "one relationship per role", the same party holds two relationship records.

<!-- from section 1: 9. Where today's code disagrees with this section (MASTER_DESIGN_1_THE_BOX_2026-12-14.md) -->
## 9. Where today's code disagrees with this section

| Finding | Where |
|---|---|
| Direct `feeds` edges between elements of different functions, so T1 fails | `engine/element-graph.ts` |
| 1.1.4 reads only `people/founders`; no edge to relationships or parties | `functions/strategy/workflows/1-1-4-establish-strategic-vision.json` |
| `governance/ownership` is written by one step with no APQC activity | `functions/finance/workflows/intake.json`, step `ask-ownership` |
| 12.1.1 writes `investor-relations/raises/[id]`; amount and terms are Finance facts, which breaks the compiler rule for function 12 | `functions/external-relationships/workflows/12-1-1-plan-build-and-manage-lender-relations.json` |
| No ontology nouns for stakeholder, investor, shareholder or lender | `terms/ontology.json` |
| No relationship node kind; `account.schema.json#status` is a not-built coverage exception | `checks/graph-coverage.json` |
| No parsed definitions, verb list or membership test | not built |
| No boundary arrows; no level 0 context diagram | not built |

<!-- from section 2: 8. Where today's code disagrees (MASTER_DESIGN_2_RELATIONSHIPS_2026-12-14.md) -->
## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| No relationship kind, no role coverage, no stakeholder profile | not built |
| `account.status` has `prospect` but is not on the machine | `checks/graph-coverage.json` exception |
| `investors/[id]` is written by 12.1.1 and 12.1.3 with no lifecycle | `functions/external-relationships/workflows/` |
| 1.1.4 reads only `people/founders` | `functions/strategy/workflows/1-1-4-establish-strategic-vision.json` |
| Parties hold no contact details, so outreach needs a channel per party | `records/party.schema.json` (by design: names only) |

<!-- from section 3: 8. Where today's code disagrees (MASTER_DESIGN_3_THE_OUTSIDE_2026-12-14.md) -->
## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| The source-of-truth matrix is a static table; nothing records how a row changed or who moved it | `store/connectors/resolve.ts`, `knowledge/sources.json` |
| No capability manifest; SKILL.md files are hand-written | `packages/naive/src/interfaces/skills/` |
| The MCP server is hand-written, with no Agent Skills extension | `interfaces/mcp/server.ts` (Effect audit thread) |
| The model port is our own | `core/effect/model.ts` (Effect audit thread) |
| Obligations from contracts and law have no record type | not built (section 4, meetings, needs it too) |

<!-- from section 4: 8. Where today's code disagrees (MASTER_DESIGN_4_MEETINGS_2026-12-14.md) -->
## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| A meeting has one `goal` string, no booking time, location, asks or offers | `records/meeting.schema.json` |
| Meeting states are planned, open, closed, abandoned: no proposed, booked, rescheduled, cancelled, no-show | same |
| No meeting obligation or occurrence | not built |
| No solver, no free/busy read | not built |
| No outbound send with a durable timer; the fold design's notifier (send-before-log bug) is the nearest | [`APQC_SCAFFOLD_ON_THE_GRAPH_MACHINE_2026-12-13.md`](https://github.com/tchjhnsn/naive/tree/143cc56/docs/design/APQC_SCAFFOLD_ON_THE_GRAPH_MACHINE_2026-12-13.md) (deleted from main, kept in history) |
| Meeting memory reads transcripts but proposes no asks | `engine/meeting-memory.ts` |

<!-- from section 5: 8. Where today's code disagrees (MASTER_DESIGN_5_OUR_HARNESS_2026-12-14.md) -->
## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| Model port hand-written | `core/effect/model.ts` (Effect audit) |
| MCP server hand-written, no skills extension | `interfaces/mcp/server.ts` (Effect audit) |
| No session kind, compaction, steering or cancel | not built |
| No token or cost record per turn | not built |
| No harness eval sets | not built |
| `AGENT_STACK_2026-12-01.md` section 4 still says never a competing harness | [`AGENT_STACK_2026-12-01.md`](https://github.com/tchjhnsn/naive/tree/143cc56/docs/design/AGENT_STACK_2026-12-01.md) (deleted from main, kept in history) |

<!-- from D2 part 6, moved by the 2026-12-15 review of group D -->
## D2: what the record-type binding changes in the code (counts measured at naive main c45ceaf)

1. A record type module per schema, 303 in all. Each generates its `*.schema.json`, and `--check` fails when one is stale, so outside readers keep their files. Descriptions move into the modules.
2. `record-types.ts` (types from JSON Schema) is replaced by types from the modules.
3. The `record:` import resolver, the derive cache keyed as in [B4](../B4-output-types-and-derivation/README.md), and the derived node kind.
4. `Ref<T>` for the 533 reference fields, with the door refusing a dangling one.
5. Workflow `reads` become derived from the imports where a derivation exists.

<!-- from D5, moved by the 2026-12-15 review of group D -->
## D5: raw environment reads (measured 2026-12-14 at naive main c45ceaf)

203 raw environment reads, to be replaced by `Config`.

<!-- from D6 part 3, moved by the 2026-12-15 review of group D -->
## D6: our harness, built since 12-07 (measured 2026-12-14)

| Part (12-07 table) | Then | Now |
|---|---|---|
| Reasoning loop | not built | built: `engine/agents/loop.ts`, node kind `reasoning-loop` (asking, calling, feeding, done, out-of-budget, stopped), TLC model `Reason.tla` |
| Model port | `NAIVE_AGENT_CMD` only | built, hand-written: `core/effect/model.ts`, one OpenAI-compatible adapter (covers Ollama) |
| Tools | no registry | every router route the step reads or writes is a tool; calls go through the router as the step's role (`core/effect/router-port.ts`) |
| Streaming | spans only | run events as Server-Sent Events and the MCP tool `mentura_run_events` |
| Approvals inside a run | not built | person steps wait on `DurableDeferred` (`engine/workflow-wait.ts`) |
| Session, context assembly, compaction, steering, cancel, sub-agents, cost, evals | not built | still not built |
