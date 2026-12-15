# Five-step pass C: sections 3 (the outside) and 5 (our harness) against the code

What I checked. I read master design sections 3 and 5 in full and section 1 amendment 3.1, then read the code they govern at commit `c45ceaf` of tchjhnsn/naive main (2026-12-14 00:02Z), checked out at /tmp/naive-main, with Effect 4.2.1 vendored at `repos/effect`. effect/ai lives at `repos/effect/packages/effect/src/ai/` and is exported as `effect/ai` by the installed `effect` package (`packages/effect/package.json:46`); the provider packages (`@effect/ai-openai-compat`, `-anthropic`, `-openai`, `-openrouter`, `-amazon-bedrock`, `-cloudflare`, `-typesafe`) are vendored under `repos/effect/packages/ai/` but are not dependencies in Naive's `package.json` (lines 121 to 131 name `effect` and `@effect/platform-node-shared` only). I read: `engine/kinds/connection.ts`, `records/connection.schema.json`, `store/connectors/resolve.ts`, `platform/check-sources.ts`, `records/knowledge-sources.schema.json`, `router/orchestration/setup.ts`, `platform/clock.ts`, `platform/clock-effect.ts`, `checks/check-clock.ts`, `interfaces/mcp/server.ts` and `http.ts`, `core/effect/model.ts`, `engine/agents/loop.ts`, `interfaces/run-events-sse.ts`, `interfaces/adapters.ts`, `engine/adapters.ts`, `engine/harness-sandbox.ts`, `engine/agents/skill-suggest.ts`, `engine/frontmatter.ts`, and the effect/ai sources `Skill.ts`, `McpServer.ts`, `AgUiServer.ts`, `LanguageModel.ts`, `Toolkit.ts`, `Telemetry.ts`, `EmbeddingModel.ts`. Counting scripts are in /tmp/pass-c/ (`clock-count.sh`, `clock-bypass.sh`, `skills.sh`, `skill_spec.py`, `sor.sh`, `handbuilt.sh`). All paths below are under `packages/naive/src/` unless they start with `repos/` or `scripts/`. I ran no build and no test. Not checked: whether the shipped gate holds an agent's write of `knowledge/sources.json` in a venture with custom gate rules; runtime behaviour of any effect/ai module against Naive's code; the 18 harness parts of `HEADLESS_HARNESS_2026-12-07.md` beyond those named in section 5.

## 1. Question each requirement

Q1. Section 3, rule 3: "the clock is outside ... `platform/clock.ts` is the one door it comes through." The code says otherwise in two ways.
- The door is not one door. `checks/check-clock.ts:25-31` allows the whole of `core/` and `store/` to read the system clock, and they do so 19 times in 8 files. Nine of those are business times written into logs and records, not elapsed time: every provenance line's `at` (`core/provenance.ts:293`, also `:230`, `:347`), the timeline port (`core/timeline-port.ts:168`), a durable run's `opened` (`core/effect/durable.ts:128`), the connector catalog's `built_at` (`store/connectors/catalog.ts:112`), and instrumentation events (`core/instrumentation.ts:104,200,223`). So a simulation that sets `NAIVE_NOW` writes provenance at wall time, and `readAsOf` then reads a simulated venture on two clocks.
- It is not provided by the runtime. `clock.ts:43-52` reads `process.env.NAIVE_NOW` on every call. `clock-effect.ts:19-30` defines `naiveClock` and `withNaiveClock`, and nothing outside that file and its test uses either (grep: 3 files). `VentureLayer` (`core/effect/runtime.ts`) provides no `Clock`. 98 non-test files call `now()`, `nowIso()` or `nowMs()` directly (102 call sites of `nowIso()`/`nowMs()`), and 2 sites read Effect's `Clock`. The requirement as written ("provided by runtime") is right; the code meets only "read from one module, mostly".

Q2. Section 3, 6.2: "the source-of-truth matrix stays the table reads and writes resolve through; this kind is what changes a row of it." The question is which table. Today four places say where a record type's truth lives, and they are not tied to each other:
- `knowledge/sources.json` `records` (shorthand, EE-037) and `rules` (the matrix, EE-042), resolved by `store/connectors/resolve.ts:53`.
- `knowledge/sources.json` `functions[fn].systems[]` (EE-083), with its own status enum `connected | pointed` (`records/knowledge-sources.schema.json`, property `functions`), written by `router/orchestration/setup.ts:92-105` and the MCP tool `mentura_setup_point` (`interfaces/mcp/server.ts:169-171`). It is per function, not per record type.
- The connection record's `authoritative_for` (contract 1) and `sync.direction` (`tool-to-repo | repo-to-tool | both`, contract 2) in `records/connection.schema.json`, checked against the matrix by `checks/check-connections.ts`.
- The connection kind's status `declared | connected | failing | revoked` (`engine/kinds/connection.ts:36`).
The design's lifecycle states map onto these: external is a rule naming an outside source, synced is `sync.direction: both`, cutover has no home, naive is the rule falling through to `venture`. The requirement should name `rules` as the one table and say what becomes of `functions.systems` and `sync.direction`.

Q3. Section 3, 6.2: "every move is a person's act." Today the row a move would change is not protected. `knowledge-sources` in `records/data-model.json:1336` has no `writer`, its schema has no `transitions` block, and I found no shipped gate rule naming it (grep of `library/packages/*/package.json`). `mentura_setup_point` passes `actor: "agent"` and writes the map through the router (`setup.ts:103`). So `OnlyPersonMoves` is not held by code today for the very rows the kind would move. The requirement stands; the gap is larger than the design's "not built" list says.

Q4. Section 3, 8: "Obligations from contracts and law have no record type." This is wrong at `c45ceaf`. `records/obligation.schema.json` exists (ISO 37301 clause 4.5, route `legal/obligations/[id]`, with an `authority` field, `data-model.json:2702`). What is missing is a lifecycle: its schema has no `transitions` block. Correct the design table.

Q5. Section 3, 5: "the capability manifest." The word capability already means three other things in code: the phase capability registry (`engine/capabilities.json`, `naive capabilities`), the IT capability cluster (`functions/it/capability-clusters.json`) and the product capability (EE-224). A fourth meaning will confuse agents and the term engine. Name it something else (for example "record type manifest" or "self description") or run it through the term engine before building.

Q6. Section 3, 6.1 test 3 ("modelled: a schema, a node kind, and at least one workflow that writes it, read from the manifest"). The inputs exist but disagree about scale: 231 venture record types (`data-model.json`, 111 master, 100 transactional, 11 reference, 9 derived), 85 generated block kinds in `engine/kinds/blocks.ts` plus 23 hand-written kind files, and the 400 function workflows' steps name only 44 distinct write routes. So test 3 will fail for most record types on day one. That is fine as a default, but the requirement should say the manifest reports it, and that test 3 failing is a gap with an owner, not a reason to show nothing.

Q7. Section 5, 4: "Model port and providers: `LanguageModel`, `Model`, `@effect/ai-openai-compat`." Naive's own service is also called `Model` (`core/effect/model.ts:68`, tag `naive/Model`). Moving needs a rename, or two `Model`s will be imported side by side. Also, the provider packages are a new dependency each; AGENTS.md's one-version rule and the vendored-pin rule (`scripts/vendored.ts`) mean each must be pinned at 4.2.1 with the vendored copy.

Q8. Section 5, 4: "Streaming a run to the web app: `AgUi`, `AgUiServer`." Two different streams are in play. `interfaces/run-events-sse.ts` streams a workflow run's timeline (provenance lines and workflow-run kind events), which is not an agent conversation. AG-UI (`ai/AgUiServer.ts:229`, `agent` at `:322`) streams one agent's turns from a `LanguageModel` with a `Toolkit`. The requirement should say AG-UI replaces nothing that exists today; it is the stream of the reasoning loop and the session, and the run event SSE stays as the view of the timeline.

Q9. Section 5, 4: "Session state: `Chat` ... the session node kind stays ours." Agreed, but the reasoning loop today keeps its transcript in a local array (`engine/agents/loop.ts:215`, `messages`) and its control in the reasoning-loop kind. `Chat` would hold the transcript; the kind keeps control. The design is consistent with the code once that split is stated.

Q10. Documentation and code disagree (Naive CLAUDE.md asks me to list each). AGENTS.md says six kinds are generated from schema `transitions` blocks; `engine/kinds/blocks.ts` holds 85 and 84 record schemas carry a top-level `transitions` block. AGENTS.md says 26 kinds are registered; the count is now far higher. `interfaces/mcp/server.ts:8` still documents `node <repo>/interface/mcp/server.mjs`, a path that no longer exists. Section 3, 8 says obligations have no record type; they do (Q4).

## 2. Delete

D1. Delete `functions.systems[]` and its `connected | pointed` status from `knowledge-sources.schema.json`, after folding what it says into matrix `rules` (a function's pointer becomes a rule per record type it owns, or a declared connection). It is a second status machine for the same fact the connection kind owns, and `check-sources.ts:68-72` exists only to keep it honest. Readers to change: `platform/check-sources.ts`, `router/orchestration/setup.ts`, `interfaces/dev/setup.ts`.

D2. Delete `withNaiveClock` and `naiveClock` as unused, or (better, see S2) make them the one way the clock is provided. Today they are dead code (`clock-effect.ts:19,30`, zero callers).

D3. Delete the `core/` and `store/` blanket entries in `check-clock.ts:25-31` once the clock is a service those units can read (S2). Elapsed-time and lock-staleness reads stay, each named by file and line rather than by folder.

D4. Delete three of the four hand frontmatter parsers once skills are read through `Skill.fromFiles`: `engine/frontmatter.ts:9` (keep only if pages need it), `engine/check-public.ts:38`, `router/reads.ts:44`, `engine/agents/skill-suggest.ts:44` (`skillDescription`). Effect ships a YAML parser (`effect/encoding/Yaml`) and the Agent Skills frontmatter schema (`ai/Skill.ts:34`).

D5. Delete `fetchPost` and `HttpPost` (`core/effect/model.ts:96-102`), `chatBody` (`:104`) and `readCompletion` (`:124`) when the port moves to `LanguageModel` with `@effect/ai-openai-compat`; they hand-build the OpenAI chat completions wire format the provider package already encodes.

D6. Delete the hand-built JSON-RPC dispatch and the Streamable HTTP framing (`interfaces/mcp/server.ts:34-292`, `interfaces/mcp/http.ts`, 464 lines) when `naive mcp` is rebuilt on `McpServer.layerStdio` and `McpServer.layerHttp`. Keep the 22 tool definitions as `Tool.make` values in a `Toolkit`.

Not deleted: the connection kind, `resolve.ts`, `harness-sandbox.ts` and the adapters JSON. Each holds a rule only Naive knows (reach, the four-way context match, the harness's own sandbox syntax) and no effect/ai module offers it.

## 3. Simplify

S1. One table for system of record. Keep `knowledge/sources.json` `rules` as the only place a record type's system of record is written (Q2). The system-of-record kind is then a derived reading plus a person-only write door on that row: its state is computed from the row (`system_of_record` is a source or `venture`), the connection's `sync.direction`, and a new `cutover` marker; its moves write the row. This is how the connection kind and the decision kind already work (status in the record, the door in `platform/graph/admit.ts`). Make `knowledge-sources` writes admitted through that door so `OnlyPersonMoves` holds at the router, which closes Q3 with no new file format.

S2. The clock as a provided service. Put `naiveClock` in `VentureLayer` and have Effect code read time with `Clock.currentTimeMillis` (or `DateTime.now`); keep `clock.ts` as the pure, package-free reader the bare-checkout checkers need. The env read moves to the layer's construction, so a host can provide its own clock and a test provides `TestClock` instead of setting `NAIVE_NOW`. Then route the nine business-time writes in `core/` and `store/` (Q1) through it. Provenance's `at` is the one that matters most.

S3. One model port. Replace `naive/Model` with effect/ai `LanguageModel` provided by `@effect/ai-openai-compat` (Ollama and any OpenAI-compatible endpoint), keeping `modelSettings` (`model.ts:87`) as the config reader that builds the provider layer. The key stays read from the variable `model.key_env` names. The loop then calls `LanguageModel.generateText({ prompt, toolkit })` per turn; `checkOutput` (`loop.ts:176`) becomes `generateObject` with the step's output schema where the step has one.

S4. One tool definition per route. `modelTools` (`loop.ts:118`) and the MCP `TOOLS` array (`server.ts:26`) both hand-write JSON Schema tool shapes. Generate one `Toolkit` from the route table and record schemas, with each handler a router call as the acting role (`core/effect/router-port.ts`). The same toolkit feeds the loop (`LanguageModel`), the MCP server (`McpServer.registerToolkit`) and AG-UI (`AgUiServer.agent({ toolkit })`).

S5. One skill format. Read every SKILL.md with `Skill.fromFiles` and write the generated ones with `Skill.toFiles`. 244 of 256 SKILL.md files already pass the Agent Skills frontmatter rules; 12 do not (11 library package skills whose `name`, such as `money-function`, is not their folder `skill/`, plus `packages/naive/test/verification/lint-legal`; and `functions/capabilities/skills/industry-awareness` whose description is 1158 characters, over the 1024 limit, which `Skill.fromFiles` would refuse). `Skill.fromFiles` does not itself check the folder name; the specification does, and `McpServer.registerSkill` serves by name, so fix both.

## 4. Accelerate (build order)

Each item is shippable alone and unblocks the next. One item per pull request.

1. Clock as a service (S2, D2, D3). Smallest, touches no design surface, and fixes a live defect: provenance written at wall time under `NAIVE_NOW`. Shrink `check-clock.ts` ALLOW from folders to named lines in the same change.
2. Person-only door on `knowledge-sources` (S1, part one). A record-door for the matrix rows so an agent's change of `system_of_record` is held or refused. Small, and it is the precondition for any system-of-record move.
3. Fold `functions.systems` into `rules` (D1), with a `naive upgrade` migration. Removes the second status machine before the kind is built on top of it.
4. Skill hygiene (S5). Fix the 12 nonconforming SKILL.md files and add the check in section 5 below. No new dependency: `effect/ai` `Skill` is in the installed `effect`.
5. Tool registry as a `Toolkit` generated from routes (S4). Unblocks items 6, 7 and 9.
6. MCP server on `McpServer` (D6), stdio and HTTP, worker token through `McpServer.middleware`, tools from item 5. Then the Agent Skills extension with `McpServer.registerSkill`.
7. Model port on `LanguageModel` plus `@effect/ai-openai-compat` (S3, D5). Adds one pinned dependency and its vendored pin. Rename or remove `naive/Model` in the same change (Q7).
8. The manifest generator (section 3, 5), under a name that is not "capability" (Q5): per record type, schema, kind, writing routes, writing workflows, connectors, four-test result. Pure over `data-model.json`, `engine/kinds/index.ts`, the route table and the workflow modules; served as an MCP resource and tool from item 6, and the source of generated skills through `Skill.toFiles`.
9. The system-of-record kind and the `naive sor` commands (section 3, 6.2), on the row from item 2, the four tests from item 8, the freeze through the connection's `access`, and the TLC model's three invariants as a generated Lean table like every other kind.
10. AG-UI stream for the reasoning loop (Q8) with `AgUiServer.agent`, then the session kind with `Chat` holding turns (Q9). These are stage 1 web app work and wait on Torian's release judgment.
11. Generated object actions for the web app: a pure function over `describe(kind)` (`platform/graph/machine.ts:483`) and `mayFire` (`:300`) that lists, for a node in a state, the events whose rows allow it and the actor who may fire them. The pieces exist; the function does not.

Not in the order: `EmbeddingModel` entity resolution (section 3 step 4) needs a provider with embeddings and a consent rule like the judge's; `TranscriptionModel`; `Tokenizer`; `WorkloadIdentity`. Each waits on a hosted need.

## 5. Automate (checks)

| Check | What it fails on | Shrink-only exceptions list | Count today |
|---|---|---|---|
| `check-clock.ts` (tightened) | any `Date.now()` or `new Date()` outside named lines; business time written from anything but the clock service | ALLOW, keyed by file and line instead of folder | 5 ALLOW entries today, two of them whole folders covering 19 reads in 8 files, 9 of them business times |
| `check-clock` adoption (new count in `check-effect-foundation.ts`) | a direct `now()`/`nowIso()`/`nowMs()` call inside an Effect program | `effect-foundation.json` style baseline per file | 98 non-test files, 102 `nowIso()`/`nowMs()` call sites |
| `check-sources.ts` (extended) | a matrix row whose `system_of_record` changed with no person's provenance line; any `functions.systems` entry once D1 lands | none once D1 lands | 5 `sources.json` files in the repository; 23 non-test files read `sources.json` |
| `check-skills.ts` (new) | a SKILL.md that `Skill.fromFiles` refuses, whose `name` is not its folder, or (for generated skills) whose bytes differ from `Skill.toFiles` of the manifest | a list of nonconforming skills | 12 of 256 nonconforming; 0 generated today |
| `check-effect-ai.ts` (new, or a pattern in `check-effect-foundation.ts`) | a file that hand-builds what an effect/ai module exports: a JSON-RPC `jsonrpc` dispatcher, a `chat/completions` request, a tool JSON Schema array, a frontmatter parser, a `text/event-stream` writer for agent turns | a per-file baseline | JSON-RPC: 2 production files (`interfaces/mcp/server.ts`, `http.ts`, plus `interfaces/demo/decision-harness.ts`); chat completions: 1 (`core/effect/model.ts`); tool schema arrays: 2 (`server.ts:26`, `loop.ts:118`); frontmatter parsers: 4; SSE writers: 2 (`run-events-sse.ts`, `mcp/http.ts`), of which the run SSE stays (Q8) |
| `check-judges.ts` (existing) adoption count | a question file asked by hand-built request instead of through `JudgeDecisionModel` | the 33 sites the design note orders | 34 question files; 1 site (`engine/classify-task.ts`) asks through `DecisionModel` |
| `check-graph-coverage.ts` (existing) | `knowledge-sources` and `obligation` as stateful things with no kind | its `exceptions` map | 97 covered, 86 exceptions |
| `check-manifest.ts` (new, after item 8) | a stale manifest; a record type whose four-test answer changed without a decision | none | not built |

## Hand-built vs effect/ai

| File | What it builds | effect/ai module | Recommendation |
|---|---|---|---|
| `interfaces/mcp/server.ts:26-292` | MCP JSON-RPC over stdio, `initialize`, `tools/list`, `tools/call`, `resources/*`, 22 tools, protocol 2025-06-18 | `McpServer` (`layerStdio`, `registerToolkit`, `resource`, `registerSkill`) | Move (build item 6). Keep tool semantics, route locks and acting rules as handlers and middleware. |
| `interfaces/mcp/http.ts` | Streamable HTTP framing, bearer token to worker | `McpServer.layerHttp`, `McpServer.middleware` | Move with the server; the token lookup stays ours as middleware. |
| `core/effect/model.ts:68-204` | Model service, OpenAI chat completions body and parser, `fetch` transport, fake layer | `LanguageModel`, `Model`, `@effect/ai-openai-compat` (vendored, not installed) | Move (item 7). Keep `modelSettings`; rename to avoid the `Model` clash. |
| `engine/agents/loop.ts:118,176,208` | tool shapes, output schema check, turn loop | `Toolkit`/`Tool`, `LanguageModel.generateText`/`generateObject`, `Chat` | Move tools and per-turn calls; keep the reasoning-loop kind and its budget and stop rules. |
| `core/effect/router-port.ts` | the port loop tools call | `Tool` handlers | Keep the port; it becomes the handler body. |
| `engine/frontmatter.ts:9`, `engine/check-public.ts:38`, `router/reads.ts:44`, `engine/agents/skill-suggest.ts:44` | YAML frontmatter parsers | `Skill.Frontmatter`, `Skill.fromFiles`, `effect/encoding/Yaml` | Use `Skill.fromFiles` for SKILL.md; keep at most one page parser. |
| 256 SKILL.md files (8 `interfaces/skills`, 124 `functions/*/skills`, 103 `roles`, 12 `library`, 6 `agents`, 2 `.claude`, 1 test) | hand-written skills | `Skill.make`, `Skill.toFiles`, `Skill.fromFiles` | Validate all with `fromFiles` now; generate the ones the manifest can describe (package and function skills first). Role and method skills stay written by people. |
| `engine/adapters.ts:77` | copies SKILL.md into a harness folder | `Skill.toFiles` | Write through `toFiles` once skills are values. |
| `interfaces/run-events-sse.ts` | SSE of a workflow run's timeline | `AgUi`, `AgUiServer` (agent turns) | Keep; different stream. Add AG-UI for the loop and session (item 10). |
| `core/judge-protocol.ts`, `engine/caching.ts` judge seam, 33 question sites | judge request and answer shapes | `Decision`, `DecisionModel`, `@effect/ai-typesafe` | Already mapped by `core/judge-decision.ts` and `engine/judge-model.ts`; continue site by site. |
| `core/instrumentation.ts:159,246` | OpenTelemetry GenAI span attributes by hand | `Telemetry` (`gen_ai.*`) | Use `Telemetry` for model and tool spans once the model port moves; keep the hash-chained trace file. |
| `engine/alignment.ts` | word-overlap short lists for matching | `EmbeddingModel` | Keep for now; embeddings need a provider and consent. Section 3 step 4 names this. |
| `platform/clock-effect.ts` | Effect `Clock` over business time | none (core Effect `Clock`, `TestClock`) | Not effect/ai; provide it in `VentureLayer` (item 1). |
| `engine/harness-sandbox.ts`, `interfaces/adapters/*.json` | harness settings and entry files | none | Keep; no effect/ai module covers a harness's own sandbox. |
| `engine/kinds/connection.ts` | connection lifecycle | none | Keep; it is the mechanism contract of amendment 3.1. |
| `store/connectors/resolve.ts` | source-of-truth matrix resolution | none | Keep as the one table (S1). |
