# Master design 6: the five-step pass over the code and the docs

> MOVED 2026-12-15: this section's pieces now live in [assessments](outside-the-design/assessments.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Measured against sections 1 to 5 at naive main `c45ceaf`, read only. The four detailed passes, with file and line citations and the scripts that produced each count (under `/tmp/pass-*`, recomputed, since `node_modules` was not installed and the repository's own checkers were not run):

- [five-step/pass-a-section-1.md](five-step/pass-a-section-1.md): the box, zones, levels, sandbox.
- [five-step/pass-b-sections-2-4.md](five-step/pass-b-sections-2-4.md): relationships, engagement, meetings.
- [five-step/pass-c-sections-3-5.md](five-step/pass-c-sections-3-5.md): the outside, system of record, clock, harness, effect/ai.
- [five-step/pass-d-docs.md](five-step/pass-d-docs.md): 432 READMEs, AGENTS.md and SKILL.md files.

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

## 2. Delete

1. The derived `feeds` edges as edges. A cross-function flow becomes a declared boundary arrow at level 1, tunnelled through the venture; feeds stay only as a read-time view.
2. The seven relationship lifecycles, migrated into one relationship kind, each migration deleting its old status in the same change.
3. `functions.systems` and its `connected | pointed` status, folded into the source map's rules.
4. Hand-built mechanisms where an effect/ai module does the job: the MCP dispatcher, the model port, the tool arrays, the frontmatter parsers.
5. About 1,180 lines of AGENTS.md, the old layer labels and the dead design citations.

## 3. Simplify

- Ownership at the function level (T5 restated): every venture record type has one owning function or the venture itself; decisions and handoffs belong to the venture. Several steps of one function may write one type. This replaces "one writer per step", which the design never needed.
- One door for time: a `Clock` service the runtime provides, business time read only through it.
- One table for the system of record, changed only by a person.
- Docs top-down: the box, its zones, the four parts inside (3.1), levels 0 to 6, the outside, relationships, meetings, harnesses. AGENTS.md becomes a one-page map.

## 4. Accelerate: one build order across all four passes

Nothing here is built until Torian says the designs are sealed and says go. Each line is one pull request; lines in one wave do not depend on each other and can run in parallel.

- Wave 0 (decisions and data, no behaviour): rename `stakeholder` to `project-stakeholder-register` and `engagement` to `service-engagement` (decided), each with a `naive upgrade` migration; the master design as EE decision records; an owner for each of the 60 unowned record types, decisions and handoffs to the venture; close `data-master.schema.json`; the durable engine refuses memory for engagements.
- Wave 1: the clock service (fixes provenance under `NAIVE_NOW`); a person-only door on the source map; boundary declarations per function (inputs and outputs at level 1) and the level 0 context as data; stakeholder profile record (the ICP merge).
- Wave 2: arrows as records and a generator; the element graph reads arrows; the relationship kind with its Lean cases; `functions.systems` folded into rules; tools as a generated `Toolkit`.
- Wave 3: migrations into the relationship kind; meeting goals as goal ids and outside attendees; the MCP server on `McpServer`; the model port on `LanguageModel`; the manifest generator and generated skills.
- Wave 4: delete `engine/calendar.ts` and `calendar-event` (decided); the engagement program; obligations, occurrences, the slot solver and the send program; the system-of-record kind; then the APQC fold F0 to F9 on top of the boundary declarations.
- Docs rewrite runs beside every wave: MASTER_ARCHITECTURE first, then AGENTS.md cut to a map, then the plugin's own skills.
- Stage 1 web app work (AG-UI stream, generated object actions) waits on Torian's release judgment.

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

## 6. Questions for Torian (asked one at a time)

1. Decided 2026-12-14 (Torian): founder's calendar only. `engine/calendar.ts` and `calendar-event` are deleted in a later wave; times are read and booked through a calendar connection, and the meeting node holds when and who. (Was: a workspace calendar already exists (`engine/calendar.ts`, record type `calendar-event`), against section 4's "don't build a calendar". Keep it as Naive's internal record of meetings, or delete it in favour of the founder's calendar through a connection?)
2. Decided 2026-12-14 (Torian): rename the old records. `stakeholder` becomes `project-stakeholder-register` and `engagement` becomes `service-engagement` (wave 0, data and migrations); the design keeps stakeholder profile and engagement program. (Was: `stakeholder` (a capabilities project register) and `engagement` (a service delivery record) are taken names. Rename the old ones, or name the new things differently?)
3. Decided 2026-12-14 (Torian): keep "a venture in a box" as the one named exception; the terms check allows that exact phrase and refuses any other use of "box" outside an IDEF0 diagram. (Was: "A venture in a box" is the product's descriptor, and "box" is now reserved for IDEF0 diagrams. Keep the descriptor as the one named exception?)
4. Decided 2026-12-14 (Torian): T5 is one owner per record type (one function or the venture); several steps of the owner may write it. Section 1's T5 is amended to say so.
