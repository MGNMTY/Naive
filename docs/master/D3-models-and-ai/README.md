# D3 Models and AI

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect/ai, effect@4.2.1) and to the MCP protocol; model providers behind the Model port |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | inspection (Torian verified 03:30Z) |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 25 1. The problem; 25 2. Two directions |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) level 6 judge and generate steps, [B6](../B6-decisions/README.md) (the judge), A3 (the capability manifest, as skills), C5 (the conversation node), [B8](../B8-inputs-import-fail-request/README.md) (failures returned to the model).

## 1. The problem
We control neither the harness (Claude Code, Codex, Cursor) nor the model. So no design may depend on the model "knowing" Naive. Everything the model needs must arrive in what it is sent, and everything it sends back must be checked by code.

## 2. Two directions

### 2a. Outside model drives Naive (harness -> MCP -> router)
| Need | Effect module | Rule |
|---|---|---|
| What can I do now? | `McpServer` and `Tool.make` | The tool set is stable: one tool per event kind, generated from the node kinds' statecharts, which changes only with the Naive platform version. Which events a node allows now, for the caller's role, comes back in every reply and from a read tool, never as a changing tool list (Torian, 2026-12-15 13:45Z, EE-338). Descriptions are generated from the element's authored ICOM definition. |
| What does this mean? | `Skill` (Agent Skills as data) + `McpServer.skill`, resources, prompts | 13 function entry skills plus process guidance served on demand; generated from element modules and the capability manifest (A3, a Naive platform record), versioned with the Naive platform. |
| What happened? | `Tool` success schema; `failureMode: "return"` | Every reply carries the node's new state and the next allowed events, filtered at the door by the clearance of the person and of the harness the reply passes through, so a field neither may see is never in a reply (R9). Failures come back as typed data the model must read: RecordMissing{owner, request}, Refused{reason, allowed}, Held{draft}, NeedsPerson{card}. |
| A call sent twice | the router and the `Business` entity | Every write tool takes a request id, supplied by the client or derived from the MCP session and call id, which the router uses as the act id, the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)). A harness that retries after a lost reply gets the stored reply, not a second held draft. |
| A call the state no longer allows | the router | The router checks every call against the node's current state; a refused call is `Refused` with the current allowed events. `notifications/tools/list_changed` is sent only when the Naive platform version changes the tool set. |
| Person must decide | the door's hold, and `McpServer.elicit` for input that is not a decision | The vendored `McpServer` never reads `Tool.make`'s `needsApproval`; only the `LanguageModel` tool loop does. So approval for an outside harness's call sits in the door: an agent's write is held as a draft until a person's act releases it. Harness approval or elicitation is relayed, never a signed act. A person's decision lands only as a signed act through the router (DurableDeferred completes from that act). |

### 2b. Naive calls a model inside a step (generate or judge)
| Need | Effect module | Rule |
|---|---|---|
| Judge | `DecisionModel.decide` / `decideSettled`, `Decision.classify/rate/probability/locate` | Answers are schema-validated; a missing or invalid answer is a tagged failure; code sets the threshold and acts. |
| Generate | `LanguageModel.generateObject` / `generateText`, `Prompt`, `Toolkit`; `Chat` with `maxSteps` when tools loop | Output decoded against the step's output schema; tools offered inside a step are a Toolkit of read-only or draft-only tools; the program, not the model, picks the next step. The tool loop is bounded: `maxSteps` is set by the step (the vendored default is 1, a single model call), each call has an output token cap, and the budget check before the step counts the worst case, `maxSteps` times the cap ([D1](../D1-the-levels-in-effect/README.md), Bounds). |
| Conversation | `Chat` with persistence | History is a conversation node on the timeline, not a hidden Ref. |
| What the provider may see | the Model port | The provider is an audience on the visibility ladder (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). A step's prompt carries only fields up to the provider's clearance and the calling role's, C2 and C3 records only when the provider is on the record's access list, and C4 never; the port refuses the call otherwise, by code. |
| Provider | packages/ai/* behind the Model port, with `ExecutionPlan` for ordered fallback across providers (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)); `Tokenizer`, `Telemetry` (OTel gen_ai) | Budget checked by code before every call ([D1](../D1-the-levels-in-effect/README.md), Bounds). Usage comes from the provider's report in the `Response` usage parts, reconciled by request id ([B11](../B11-outcomes-and-cost-metering/README.md)); when it is missing, a `Tokenizer` count is written marked `estimate`. `Telemetry` only traces the call and is never a source of cost ([D9](../D9-observability/README.md)). |
| Our web app | `AgUi`, `AgUiServer` | Buttons from statechart events ([D6](../D6-our-harness/README.md), object-first web app), same door. |

### 2c. How we know the model is actually responding
Measured, not assumed: a conformance suite per harness x model pair (`McpTest` plus recorded runs): calls only allowed tools, handles each tagged failure, never claims a person's act. Results stored with the Naive platform version; a pair below the line is not supported. The line is Torian's, set like a bet line (decided 03:21Z). The probes in [D7](../D7-what-ships-per-harness/README.md) check an installation; this suite checks the model's behaviour.

Not built: the Model port's audience check and the filtering of tool replies at the door (EE-342).

### 2d. Runtime view: one generate step runs Naive's reasoning loop

The `reasoning-loop` kind is one run of the loop over one step. Its build contract is [`kinds/reasoning-loop.json`](kinds/reasoning-loop.json), and its model is [`models/workflows-as-effect/Reason.tla`](../models/workflows-as-effect/Reason.tla). `Reason.cfg` holds `DoneMeansValid`, `WithinBudget`, `EveryRefusalIsSeen` and `NoCallAfterEnd` (119 distinct states).

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | the program, hosted run | the step's prompt, tools and output schema | nothing | `reasoning-loop`: asking |
| 2 | the model, behind the Model port | the messages so far | a reply that calls one route | `reasoning-loop`: calling |
| 3 | the router, as the step's role | the route's gate | a write, held as a draft | `reasoning-loop`: feeding |
| 4 | the program | the router's answer | the same answer, told to the model | `reasoning-loop`: asking |
| 5 | the model | the messages so far | a final output | `reasoning-loop`: done, once the output passes the step's schema |

Failure path (the `ReasonDrop.cfg` bug path): the router refuses the write and the program tells the model it was written. `EveryRefusalIsSeen` breaks in three moves. The design refuses it: `feed` must carry the outcome the router gave, so a loop that drops a refusal cannot leave `feeding`.

The loop ends `out-of-budget` when its calls are spent, which fails the step, and `stopped` only by a person.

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

## Folded out of this view
- 2026-12-15 gap rules (R6, R7, R8, R10): the Person must decide row named `Tool.make`'s `needsApproval` for the MCP direction, but the vendored `McpServer` never reads it; approval sits in the door's hold. Added the row for a call sent twice (request id as act id), the bounded tool loop (`Chat` `maxSteps`), and usage from the provider's report with a marked estimate when it is missing.
- 2026-12-15 review (EE-338): tools were generated per node state, so the list changed with every state move, broke prompt caching, and relied on harnesses honoring `list_changed`. The tool set is now stable, and the allowed events come back in every reply.
- 2026-12-15 review: `Tool.needsApproval` is an option of `Tool.make`, not a function, and is named as one.
- "Versioned with the platform" qualified as the Naive platform; skills also generated from the capability manifest (A3, confirmed 04:32Z as a Naive platform record).
- Model port: `ExecutionPlan` fallback across providers (decided 03:30Z).
- Conformance line: Torian sets it, as a bet line (decided 03:21Z); link to D7's probes.
- "section 5 6.1" replaced by [D6](../D6-our-harness/README.md). D6's effect/ai table lists the same modules from the harness side; the two are kept, with D3 the rule and D6 the parts list.
