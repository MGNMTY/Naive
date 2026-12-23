# D3 Models and AI

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (`effect/ai`, `effect@4.2.1`) and to the MCP protocol; model providers behind the Model port |
| Serves | FD7 (outside systems, people and models are reached through connections, channels and harnesses), and the quality attributes functional correctness and interoperability (A0) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: inspection (Torian verified 03:30Z) and [TLA+](ref:tla-plus) models in [models/workflows-as-effect/](models/workflows-as-effect/) (all 6 configs verified with TLC: 3 design configs hold, 3 bug configs break their named invariants) |
| Evidence | [models/workflows-as-effect/](models/workflows-as-effect/), [models/loop-in-a-run/](models/loop-in-a-run/README.md), [kinds/reasoning-loop.json](kinds/reasoning-loop.json) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 25 1. The problem; 25 2. Two directions |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) level 6 judge and generate steps, [B6](../B6-decisions/README.md) (the judge), A3 (the capability manifest, as skills), [C5](../C5-channels-activities-conversations-identity-and-con/README.md) (the conversation node), [B8](../B8-inputs-import-fail-request/README.md) (failures returned to the model).

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and role owners | Ensuring outside harnesses and inside model steps never take a person's act, never leak restricted records to model providers, and never exceed per-step cost or tool-call bounds. |
| Outside harness users (Claude Code, Codex, Cursor) | Receiving a stable MCP tool list that preserves prompt caching, clear typed failure payloads, and current allowed events on every reply without needing prior knowledge of Naive. |
| Builders of Naive | Binding every AI capability (MCP server, skills, structured generation, judged decisions, token accounting, provider fallback) to concrete vendored `effect@4.2.1` modules behind the Model port. |
| Auditors and safety reviewers | Verifying that every model output is schema-validated by code, every refusal is fed back to the model (never dropped), and every harness x model pair passes conformance before support. |

## Context

The entity of interest is Naive's two-way AI boundary on the Effect platform: outside harnesses driving Naive through MCP and the router door, and Naive calling model providers inside level 6 generate and judge steps through the Model port. We control neither the harness (Claude Code, Codex, Cursor) nor the model, so no design may depend on the model "knowing" Naive: everything the model needs must arrive in what it is sent, and everything it sends back must be checked by code. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Outside harnesses (Claude Code, Codex, Cursor) | Outside the box | MCP tool calls with request ids, resource and skill reads, and `McpServer.elicit` prompts; receive typed replies filtered by person and harness clearance. |
| Model providers (Anthropic, OpenAI, OpenRouter, Bedrock, Cloudflare, Typesafe) | Outside the box | Prompts filtered to provider clearance (C4 never) and structured or tool-calling replies with usage reports behind the Model port. |
| Our web app ([D6](../D6-our-harness/README.md)) | Outside the box (Naive client) | `AgUi` / `AgUiServer` events and statechart buttons through the same router door. |
| Router door and `Business` entity ([D4](../D4-durability-cluster-and-workers/README.md), [B12](../B12-authority-and-threat-model/README.md)) | Inside the Naive platform | Act deduplication by request id (`PrimaryKey`), clearance filtering, state checks, draft holds, and signed person acts. |
| Level 6 steps, budgets, and traces ([D1](../D1-the-levels-in-effect/README.md), [B11](../B11-outcomes-and-cost-metering/README.md), [D9](../D9-observability/README.md)) | Inside the Naive platform | Pre-call budget checks, bounded `maxSteps` tool loops, provider usage reconciliation, and OTel `gen_ai` spans. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Bind Naive's outside-harness MCP surface and inside-step generate/judge calls to `effect/ai` so code always decides, models only answer, and every reply and prompt obeys clearance, state, and budget rules. |
| Function | Serve one stable MCP tool per statechart event kind plus on-demand skills and resources; execute bounded level 6 `generate` and `judge` steps with schema validation, ordered provider fallback, and conformance testing per harness x model pair. |
| Authority | Agent writes are held as drafts at the door; harness approval or `McpServer.elicit` is relayed input, never a signed act. Only a person's signed act through the router completes a decision or stops a running reasoning loop. |
| Behavior | Outside calls are deduplicated by request id, checked against current node state, and return typed failures (`RecordMissing`, `Refused`, `Held`, `NeedsPerson`). Inside steps run the `reasoning-loop` statechart (`asking -> calling -> feeding -> asking | done | out-of-budget | stopped`), always feeding router refusals back to the model. |
| Structure | Two directions over one router door: (a) harness -> `McpServer` -> router -> `Business` entity; (b) program step -> Model port (`ExecutionPlan` + `packages/ai/*`) -> schema decode -> `reasoning-loop` node. Conversation history lives as a [C5](../C5-channels-activities-conversations-identity-and-con/README.md) conversation node on the timeline. |
| Derivation | Tool schemas and descriptions are generated from authored ICOM element definitions and node-kind statecharts; skills are generated from element modules and the A3 capability manifest, versioned with the Naive platform. |
| Effects | Outbound calls to model providers cross the box boundary under EE-342 audience clearance rules (C4 never leaves), bounded by deadlines feeding `CircuitBreaker` ([B15](../B15-programs/README.md) 8.6) and pre-call budget checks ([D1](../D1-the-levels-in-effect/README.md) Bounds). |
| Observation | Verified by 6 [TLA+](ref:tla-plus) configs in [models/workflows-as-effect/](models/workflows-as-effect/) (`Reason.tla`, `Run.tla`, `RunPlus.tla`). In operation it is observed through OTel `gen_ai` spans via `Telemetry` (never a source of cost), provider usage reconciliation, and the `McpTest` conformance suite (see Open work). |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized on vendored `effect@4.2.1` in `tools/repos/effect/packages/effect/src/ai/` (`McpServer.ts`, `Tool.ts`, `Skill.ts`, `LanguageModel.ts`, `DecisionModel.ts`, `Decision.ts`, `Chat.ts`, `AgUi.ts`, `AgUiServer.ts`) behind Naive's Model port. |
| Function | MCP tools bind `tools/repos/effect/packages/effect/src/ai/McpServer.ts` and `Tool.ts` (`failureMode: "return"`); skills bind `Skill.ts`; judge binds `DecisionModel.ts` and `Decision.ts`; generate binds `LanguageModel.ts`, `Prompt.ts`, `Toolkit.ts`, and `Chat.ts` with `maxSteps`. |
| Authority | Because vendored `McpServer.ts` ignores `Tool.make`'s `needsApproval`, approval sits in the router door's hold (`B12:permission`) and completes `DurableDeferred` only on a person's signed act; stopping a `D3:reasoning-loop` is person-only per [kinds/reasoning-loop.json](kinds/reasoning-loop.json). |
| Behavior | The `D3:reasoning-loop` statechart is specified in [kinds/reasoning-loop.json](kinds/reasoning-loop.json) and proved in [models/workflows-as-effect/Reason.tla](models/workflows-as-effect/Reason.tla); workflow launch and keyed child steps are proved in [Run.tla](models/workflows-as-effect/Run.tla) and [RunPlus.tla](models/workflows-as-effect/RunPlus.tla). |
| Structure | Provider adapters in `tools/repos/effect/packages/ai/*` (`anthropic`, `openai`, `openrouter`, `amazon-bedrock`, `cloudflare`, `openai-compat`, `typesafe`) sit behind the Model port with `tools/repos/effect/packages/effect/src/ExecutionPlan.ts` ([D5](../D5-other-effect-modules/README.md)) for ordered fallback. |
| Derivation | Tool lists and skills are generated deterministically from `B1:element` definitions, node-kind statecharts, and the A3 capability manifest; `notifications/tools/list_changed` fires only on Naive platform version changes (EE-338). |
| Effects | Usage comes from provider `Response.ts` usage parts reconciled by request id ([B11](../B11-outcomes-and-cost-metering/README.md)), falling back to `Tokenizer.ts` marked `estimate`. Audience filtering at the Model port and tool-reply filtering at the door are tracked in section 2c and Open work (EE-342). |
| Observation | `Telemetry.ts` emits OTel `gen_ai` traces ([D9](../D9-observability/README.md)); `McpTest.ts` plus recorded runs execute the per-harness x model conformance suite; TLC checks all 6 configs in [models/workflows-as-effect/](models/workflows-as-effect/). |

### 1. The problem

We control neither the harness (Claude Code, Codex, Cursor) nor the model. So no design may depend on the model "knowing" Naive. Everything the model needs must arrive in what it is sent, and everything it sends back must be checked by code.

### 2. Two directions

#### 2a. Outside model drives Naive (harness -> MCP -> router)

| Need | Effect module | Rule |
|---|---|---|
| What can I do now? | `McpServer` and `Tool.make` | The tool set is stable: one tool per event kind, generated from the node kinds' statecharts, which changes only with the Naive platform version. Which events a node allows now, for the caller's role, comes back in every reply and from a read tool, never as a changing tool list (Torian, 2026-12-15 13:45Z, EE-338). Descriptions are generated from the element's authored ICOM definition. |
| What does this mean? | `Skill` (Agent Skills as data) + `McpServer.skill`, resources, prompts | 13 function entry skills plus process guidance served on demand; generated from element modules and the capability manifest (A3, a Naive platform record), versioned with the Naive platform. |
| What happened? | `Tool` success schema; `failureMode: "return"` | Every reply carries the node's new state and the next allowed events, filtered at the door by the clearance of the person and of the harness the reply passes through, so a field neither may see is never in a reply (R9). Failures come back as typed data the model must read: RecordMissing{owner, request}, Refused{reason, allowed}, Held{draft}, NeedsPerson{card}. |
| A call sent twice | the router and the `Business` entity | Every write tool takes a request id, supplied by the client or derived from the MCP session and call id, which the router uses as the act id, the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)). A harness that retries after a lost reply gets the stored reply, not a second held draft. |
| A call the state no longer allows | the router | The router checks every call against the node's current state; a refused call is `Refused` with the current allowed events. `notifications/tools/list_changed` is sent only when the Naive platform version changes the tool set. |
| Person must decide | the door's hold, and `McpServer.elicit` for input that is not a decision | The vendored `McpServer` never reads `Tool.make`'s `needsApproval`; only the `LanguageModel` tool loop does. So approval for an outside harness's call sits in the door: an agent's write is held as a draft until a person's act releases it. Harness approval or elicitation is relayed, never a signed act. A person's decision lands only as a signed act through the router (DurableDeferred completes from that act). |

#### 2b. Naive calls a model inside a step (generate or judge)

| Need | Effect module | Rule |
|---|---|---|
| Judge | `DecisionModel.decide` / `decideSettled`, `Decision.classify/rate/probability/locate` | Answers are schema-validated; a missing or invalid answer is a tagged failure; code sets the threshold and acts. |
| Generate | `LanguageModel.generateObject` / `generateText`, `Prompt`, `Toolkit`; `Chat` with `maxSteps` when tools loop | Output decoded against the step's output schema; tools offered inside a step are a Toolkit of read-only or draft-only tools; the program, not the model, picks the next step. The tool loop is bounded: `maxSteps` is set by the step (the vendored default is 1, a single model call), each call has an output token cap, and the budget check before the step counts the worst case, `maxSteps` times the cap ([D1](../D1-the-levels-in-effect/README.md), Bounds). |
| Conversation | `Chat` with persistence | History is a conversation node on the timeline, not a hidden Ref. |
| What the provider may see | the Model port | The provider is an audience on the visibility ladder (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). A step's prompt carries only fields up to the provider's clearance and the calling role's, C2 and C3 records only when the provider is on the record's access list, and C4 never; the port refuses the call otherwise, by code. |
| Provider | packages/ai/* behind the Model port, with `ExecutionPlan` for ordered fallback across providers (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)); `Tokenizer`, `Telemetry` (OTel gen_ai) | Budget checked by code before every call ([D1](../D1-the-levels-in-effect/README.md), Bounds). Usage comes from the provider's report in the `Response` usage parts, reconciled by request id ([B11](../B11-outcomes-and-cost-metering/README.md)); when it is missing, a `Tokenizer` count is written marked `estimate`. `Telemetry` only traces the call and is never a source of cost ([D9](../D9-observability/README.md)). |
| Our web app | `AgUi`, `AgUiServer` | Buttons from statechart events ([D6](../D6-our-harness/README.md), object-first web app), same door. |

#### 2c. How we know the model is actually responding

Measured, not assumed: a conformance suite per harness x model pair (`McpTest` plus recorded runs): calls only allowed tools, handles each tagged failure, never claims a person's act. Results stored with the Naive platform version; a pair below the line is not supported. The line is Torian's, set like a bet line (decided 03:21Z). The probes in [D7](../D7-what-ships-per-harness/README.md) check an installation; this suite checks the model's behaviour.

Not built: the Model port's audience check and the filtering of tool replies at the door (EE-342).

## Relationships

| Related view | Direction | Relationship |
|---|---|---|
| [B1 Levels 0 to 6](../B1-levels-0-to-6/README.md) | binds (`B1:element`) | Binds level 6 generate and judge steps and derives MCP tool descriptions from authored ICOM element definitions. |
| [B6 Decisions](../B6-decisions/README.md) | binds (`B6:decision`) | Binds the judge step (`DecisionModel`) while keeping person-signed decisions at the door. |
| [B8 Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) | binds (`B8:request`) | Returns `RecordMissing { owner, request }` as typed failure data on MCP replies. |
| [B11 Outcomes and cost metering](../B11-outcomes-and-cost-metering/README.md) | uses (`B11:gap`) | Reconciles provider `Response` usage parts by request id (or marked `Tokenizer` estimates) against step cost budgets. |
| [B12 Authority and threat model](../B12-authority-and-threat-model/README.md) | uses (`B12:permission`) | Enforces EE-342 audience visibility on model prompts and tool-reply clearance filtering at the door. |
| [B15 Programs](../B15-programs/README.md) | uses (`B15:workflow-run`) | Enforces deadlines feeding `CircuitBreaker` (8.6), fixtures and evaluation sets (8.4 rule 6), and abandoning drafts when a run ends (8.4 rule 8). |
| [C5 Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md) | binds (`C5:connection`) | Stores `Chat` conversation history as a timeline conversation node rather than a hidden Ref. |
| [D1 The levels in Effect](../D1-the-levels-in-effect/README.md) | uses (off-graph) | Supplies the pre-call budget check and worst-case `maxSteps` token cap rules (Bounds). |
| [D4 Durability: cluster and workers](../D4-durability-cluster-and-workers/README.md) | uses (`D4:worker`) | Deduplicates MCP write calls by request id as the `Business` entity's `PrimaryKey` and handles one business's messages one at a time. |
| [D5 Other Effect modules](../D5-other-effect-modules/README.md) | uses (off-graph) | Supplies `ExecutionPlan` for ordered fallback across model providers behind the Model port. |
| [D6 Our harness](../D6-our-harness/README.md) | uses (off-graph) | Shares the same door and `AgUi` / `AgUiServer` modules (D3 is the rule, D6 is the parts list) and drains router answers on cancel. |
| [D7 What ships per harness](../D7-what-ships-per-harness/README.md) | uses (off-graph) | Installation probes complement D3's harness x model conformance suite. |
| [D9 Observability](../D9-observability/README.md) | uses (off-graph) | Consumes `Telemetry` OTel `gen_ai` spans strictly for tracing and never as a source of cost. |

## Runtime views

### 2d. Runtime view: one generate step runs Naive's reasoning loop

The `reasoning-loop` kind is one run of the loop over one step. Its build contract is [`kinds/reasoning-loop.json`](kinds/reasoning-loop.json), and its model is [`models/workflows-as-effect/Reason.tla`](models/workflows-as-effect/Reason.tla). `Reason.cfg` holds `DoneMeansValid`, `WithinBudget`, `EveryRefusalIsSeen` and `NoCallAfterEnd` (119 distinct states).

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | the program, hosted run | the step's prompt, tools and output schema; its run, which is under way | the loop, with its step and budget | `reasoning-loop`: asking |
| 2 | the model, behind the Model port | the messages so far | a reply that calls one route | `reasoning-loop`: calling |
| 3 | the router, as the step's role | the route's gate | a write, held as a draft | `reasoning-loop`: feeding |
| 4 | the program | the router's answer | the same answer, told to the model | `reasoning-loop`: asking |
| 5 | the model | the messages so far | a final output | `reasoning-loop`: done, once the output passes the step's schema |

- **Where each step runs:** the program and router on the Naive platform; the model outside behind the Model port.
- **Reads and writes:** the program reads the step's prompt, tool set, output schema, and router replies; writes draft records through the router and updates the `reasoning-loop` node state.
- **Person decisions:** stopping a loop early (`stopped`) is person-only; releasing any held draft written by the loop is a separate person-signed act at the door.
- **Failure path (the `ReasonDrop.cfg` bug path):** the router refuses the write and the program tells the model it was written. `EveryRefusalIsSeen` breaks in three moves. The design refuses it: `feed` must carry the outcome the router gave, so a loop that drops a refusal cannot leave `feeding`.
- **A run that ends first ([`unasked.cfg`](models/loop-in-a-run/unasked.cfg)):** a person gives up the program run while a call is at the router. The call is answered and told back. The next `call-tool` reads the run's own node, finds it over and is refused, and the runner fires `run-ended`: `reasoning-loop` goes to cut-off. [`left-open.cfg`](models/loop-in-a-run/left-open.cfg) is the loop nobody closes, and [`on-trust.cfg`](models/loop-in-a-run/on-trust.cfg) a step reported done on a loop that never passed.
- **End state:** `done` once the output passes the step's schema. The loop ends `out-of-budget` when its calls are spent, which fails the step, `stopped` only by a person, and `cut-off` with its run.

## Models

All six [TLA+](ref:tla-plus) configurations in [models/workflows-as-effect/](models/workflows-as-effect/) were verified with `node packages/daedalus/scripts/tla.ts`:

| Model | Config | Result |
|---|---|---|
| [Reason.tla](models/workflows-as-effect/Reason.tla) | [Reason.cfg](models/workflows-as-effect/Reason.cfg) | holds (`DoneMeansValid`, `WithinBudget`, `EveryRefusalIsSeen`, `NoCallAfterEnd`; 119 distinct states) |
| | [ReasonDrop.cfg](models/workflows-as-effect/ReasonDrop.cfg) | breaks `EveryRefusalIsSeen` (17 distinct states) |
| [Run.tla](models/workflows-as-effect/Run.tla) | [Run.cfg](models/workflows-as-effect/Run.cfg) | holds (61 distinct states) |
| | [RunNoCheck.cfg](models/workflows-as-effect/RunNoCheck.cfg) | breaks `AgentStartsOnce` (22 distinct states) |
| [RunPlus.tla](models/workflows-as-effect/RunPlus.tla) | [RunPlus.cfg](models/workflows-as-effect/RunPlus.cfg) | holds (81 distinct states) |
| | [RunPlusNoKey.cfg](models/workflows-as-effect/RunPlusNoKey.cfg) | breaks `OneChildPerStep` (73 distinct states) |
| [LoopInRun.tla](models/loop-in-a-run/README.md) | [design.cfg](models/loop-in-a-run/design.cfg) | holds (`NoCallAfterTheRun`, `DoneStandsOnTheLoop`, `EveryLoopEnds`); its three bug configs break one each |

Build contract: [kinds/reasoning-loop.json](kinds/reasoning-loop.json).

## Quality

- **Prompt-cache stability:** Keeping the MCP tool list fixed per Naive platform version (EE-338) prevents cache invalidation across state transitions.
- **Cost and loop bounding:** Every tool loop is bounded by `maxSteps` and a per-call output token cap, with the worst-case cost (`maxSteps` times cap) checked by code before the step runs.
- **Clearance isolation:** Audience checks at the Model port and clearance filtering on MCP replies ensure C4 records never leave the box and harnesses never see fields above their clearance (EE-342).
- **Empirical model support:** Every supported harness x model pair must clear the conformance suite threshold set by Torian before being supported.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D3-C1 | If a reasoning loop finishes `done`, then its final output passes the step's output schema. | model invariant | [Reason.cfg](models/workflows-as-effect/Reason.cfg) (`DoneMeansValid`) |
| D3-C2 | A reasoning loop stays within its call budget and makes no model or tool call after reaching an absorbing state. | model invariant | [Reason.cfg](models/workflows-as-effect/Reason.cfg) (`WithinBudget`, `NoCallAfterEnd`) |
| D3-C3 | If the router refuses a write during a reasoning loop, then `feed` carries the router's refusal outcome back to the model before leaving `feeding`. | model invariant | [Reason.cfg](models/workflows-as-effect/Reason.cfg) (`EveryRefusalIsSeen`) |
| D3-C4 | A reasoning loop enters `stopped` only on a person's act. | person's act | [kinds/reasoning-loop.json](kinds/reasoning-loop.json) (`stop`) |
| D3-C5 | A workflow run finishes only when proven, starts each agent at most once, and leaves `waiting` only on a person's act. | model invariant | [Run.cfg](models/workflows-as-effect/Run.cfg) (`FinishedMeansProven`, `AgentStartsOnce`, `OnlyAPersonLeavesWaiting`) |
| D3-C6 | Sub-workflow runs keep one child per step with no orphan child and carry only proven results across reruns. | model invariant | [RunPlus.cfg](models/workflows-as-effect/RunPlus.cfg) (`JoinHolds`, `OneChildPerStep`, `NoOrphanChild`, `FinishedMeansChildFinished`, `RerunCarriesOnlyProven`) |
| D3-C7 | A prompt sent through the Model port carries only fields allowed by provider clearance, calling role, and record access list (C4 never leaves the box), and MCP replies are filtered at the door by person and harness clearance (EE-342). | code predicate | none: pending implementation (see Open work) |
| D3-C8 | Every MCP write tool uses its request id as the act id (`Business` entity `PrimaryKey`) so retries return the stored reply instead of creating a second held draft. | code predicate | none: pending implementation (see Open work) |
| D3-C9 | Every model call and elicitation races a deadline feeding `CircuitBreaker`, and every tool loop checks worst-case cost (`maxSteps` times output token cap) before running. | code predicate | none: pending implementation (see Open work) |
| D3-C10 | The MCP tool set changes only with the Naive platform version, and every reply returns the node's new state and currently allowed events for the caller's role (EE-338). | code predicate | none: pending implementation (see Open work) |
| D3-C11 | A harness and model pair is supported only when it clears the conformance threshold set by Torian, and each step's `ExecutionPlan` pins only model ids with a passing evaluation set. | code predicate | none: open decision (Gap 1) |
| D3-C12 | A reasoning loop makes no model call once its program run is over, and a step it ran is done only on an output that passed. | model invariant | [design.cfg](models/loop-in-a-run/design.cfg) (`NoCallAfterTheRun`, `DoneStandsOnTheLoop`) |

## Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Defines the Binding viewpoint and stakeholder-concern framing for this view. |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Places this view at the design definition stage. |
| [arc42](ref:arc42) | Structures the 13-section view layout (context, black box, white box, runtime views, quality, decisions). |
| [TLA+](ref:tla-plus) | Verifies the reasoning-loop and Effect workflow-run invariants in [models/workflows-as-effect/](models/workflows-as-effect/). |

## Decisions

| Decision | Status | Summary |
|---|---|---|
| EE-338: Stable MCP tool set | decided (2026-12-15 13:45Z) | One tool per event kind, changing only with the Naive platform version; currently allowed events come back in every reply and from a read tool. |
| EE-342: Model providers as visibility audiences | decided (2026-12-15) | Prompts carry only fields up to provider clearance and calling role; C2/C3 require provider access list; C4 never leaves the box. |
| Ordered provider fallback via `ExecutionPlan` | decided (2026-12-15 03:30Z) | Model port uses `ExecutionPlan` for ordered fallback across `packages/ai/*` providers. |
| Conformance threshold set as a bet line | decided (2026-12-15 03:21Z) | Torian sets the minimum conformance score per harness x model pair; pairs below the line are unsupported. |
| Pin allowed model ids per step for `ExecutionPlan` fallback | proposed | Require each step's `ExecutionPlan` to pin only model ids that have a passing evaluation set for that step (Gap 1). |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view. Effect facts checked against the vendored effect@4.2.1.

| # | State | Answer |
|---|---|---|
| 1 | open | the tool set moves only with the Naive platform version ([2a](#2a-outside-model-drives-naive-harness---mcp---router)); pinning the model ids a step may use, so `ExecutionPlan` fallback cannot meet a model with no passing evaluation set, is not built (owner F-master) |
| 2 | answered | every reply carries the node's new state, and a stale call is `Refused` ([2a](#2a-outside-model-drives-naive-harness---mcp---router)) |
| 3 | answered | a model is called only inside a generate or judge step, and the program picks the next step ([2b](#2b-naive-calls-a-model-inside-a-step-generate-or-judge)) |
| 4 | answered | `RecordMissing` comes back as typed data; a missing or invalid answer is a tagged failure ([2a](#2a-outside-model-drives-naive-harness---mcp---router), [2b](#2b-naive-calls-a-model-inside-a-step-generate-or-judge)) |
| 5 | answered | every model call and every `elicit` races a deadline, and a timeout feeds the `CircuitBreaker` ([B15 8.6](../B15-programs/README.md#86-every-outside-call-has-a-deadline)) |
| 6 | answered | every write tool takes a request id used as the act id ([2a](#2a-outside-model-drives-naive-harness---mcp---router), a call sent twice) |
| 7 | answered | answers are schema-validated and code sets thresholds ([2b](#2b-naive-calls-a-model-inside-a-step-generate-or-judge)); the conformance suite ([2c](#2c-how-we-know-the-model-is-actually-responding)); fixtures and evaluation sets ([B15](../B15-programs/README.md) 8.4 rule 6) |
| 8 | answered | the budget check before every call, and the tool loop bounded by `maxSteps` and a token cap ([2b](#2b-naive-calls-a-model-inside-a-step-generate-or-judge), [D1](../D1-the-levels-in-effect/README.md) Bounds) |
| 9 | answered | the provider is an audience on the visibility ladder: a prompt carries only what the provider's clearance, the calling role and the record's access list allow, C4 never, and tool replies are filtered at the door ([2b](#2b-naive-calls-a-model-inside-a-step-generate-or-judge), What the provider may see; [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | the router checks every call against current state ([2a](#2a-outside-model-drives-naive-harness---mcp---router)); the door handles one business's messages one at a time ([D4](../D4-durability-cluster-and-workers/README.md)) |
| 11 | answered | a cancel drains the router's answer before the session ends ([D6](../D6-our-harness/README.md) section 5); ending a run marks drafts abandoned ([B15](../B15-programs/README.md) 8.4 rule 8) |
| 12 | answered | `McpServer` ignores `needsApproval`, so approval sits in the door's hold, and a person's decision is only a signed act ([2a](#2a-outside-model-drives-naive-harness---mcp---router), Person must decide) |

## Open work

- **Model port audience check and door reply filtering (EE-342):** Build the Model port clearance gate (blocking C4 and unapproved C2/C3 providers by code) and filter MCP tool replies at the door by person and harness clearance.
- **Step model-id pinning for `ExecutionPlan` fallback (Gap 1):** Pin allowed model ids per step so fallback never routes to a model lacking a passing evaluation set (owner `F-master`).
- **Reasoning-loop implementation:** Encode the `reasoning-loop` kind from [kinds/reasoning-loop.json](kinds/reasoning-loop.json) and enforce refusal propagation (`EveryRefusalIsSeen`), budget checks, and person-only `stop`.
- **Stable MCP server and skills generation (EE-338):** Generate the fixed per-event-kind MCP tool set and on-demand skills from element definitions, statecharts, and the A3 capability manifest.
- **Harness x model conformance suite:** Build the `McpTest` conformance runner and store versioned pass/fail results against Torian's support line.

## Folded out of this view
- 2026-12-15 gap rules (R6, R7, R8, R10): the Person must decide row named `Tool.make`'s `needsApproval` for the MCP direction, but the vendored `McpServer` never reads it; approval sits in the door's hold. Added the row for a call sent twice (request id as act id), the bounded tool loop (`Chat` `maxSteps`), and usage from the provider's report with a marked estimate when it is missing.
- 2026-12-15 review (EE-338): tools were generated per node state, so the list changed with every state move, broke prompt caching, and relied on harnesses honoring `list_changed`. The tool set is now stable, and the allowed events come back in every reply.
- 2026-12-15 review: `Tool.needsApproval` is an option of `Tool.make`, not a function, and is named as one.
- "Versioned with the platform" qualified as the Naive platform; skills also generated from the capability manifest (A3, confirmed 04:32Z as a Naive platform record).
- Model port: `ExecutionPlan` fallback across providers (decided 03:30Z).
- Conformance line: Torian sets it, as a bet line (decided 03:21Z); link to D7's probes.
- "section 5 6.1" replaced by [D6](../D6-our-harness/README.md). D6's effect/ai table lists the same modules from the harness side; the two are kept, with D3 the rule and D6 the parts list.
