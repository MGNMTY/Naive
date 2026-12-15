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
| A call the state no longer allows | the router | The router checks every call against the node's current state; a refused call is `Refused` with the current allowed events. `notifications/tools/list_changed` is sent only when the Naive platform version changes the tool set. |
| Person must decide | the `needsApproval` option of `Tool.make`, and `McpServer.elicit` | Harness approval or elicitation is relayed, never a signed act. A person's decision lands only as a signed act through the router (DurableDeferred completes from that act). |

### 2b. Naive calls a model inside a step (generate or judge)
| Need | Effect module | Rule |
|---|---|---|
| Judge | `DecisionModel.decide` / `decideSettled`, `Decision.classify/rate/probability/locate` | Answers are schema-validated; a missing or invalid answer is a tagged failure; code sets the threshold and acts. |
| Generate | `LanguageModel.generateObject` / `generateText`, `Prompt`, `Toolkit` | Output decoded against the step's output schema; tools offered inside a step are a Toolkit of read-only or draft-only tools; the program, not the model, picks the next step. |
| Conversation | `Chat` with persistence | History is a conversation node on the timeline, not a hidden Ref. |
| What the provider may see | the Model port | The provider is an audience on the visibility ladder (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#9-what-may-leave-the-box-outside-services-are-audiences)). A step's prompt carries only fields up to the provider's clearance and the calling role's, C2 and C3 records only when the provider is on the record's access list, and C4 never; the port refuses the call otherwise, by code. |
| Provider | packages/ai/* behind the Model port, with `ExecutionPlan` for ordered fallback across providers (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)); `Tokenizer`, `Telemetry` (OTel gen_ai) | Budget counted by code; every call traced. |
| Our web app | `AgUi`, `AgUiServer` | Buttons from statechart events ([D6](../D6-our-harness/README.md), object-first web app), same door. |

### 2c. How we know the model is actually responding
Measured, not assumed: a conformance suite per harness x model pair (`McpTest` plus recorded runs): calls only allowed tools, handles each tagged failure, never claims a person's act. Results stored with the Naive platform version; a pair below the line is not supported. The line is Torian's, set like a bet line (decided 03:21Z). The probes in [D7](../D7-what-ships-per-harness/README.md) check an installation; this suite checks the model's behaviour.

Not built: the Model port's audience check and the filtering of tool replies at the door (EE-342).

## Folded out of this view
- 2026-12-15 review (EE-338): tools were generated per node state, so the list changed with every state move, broke prompt caching, and relied on harnesses honoring `list_changed`. The tool set is now stable, and the allowed events come back in every reply.
- 2026-12-15 review: `Tool.needsApproval` is an option of `Tool.make`, not a function, and is named as one.
- "Versioned with the platform" qualified as the Naive platform; skills also generated from the capability manifest (A3, confirmed 04:32Z as a Naive platform record).
- Model port: `ExecutionPlan` fallback across providers (decided 03:30Z).
- Conformance line: Torian sets it, as a bet line (decided 03:21Z); link to D7's probes.
- "section 5 6.1" replaced by [D6](../D6-our-harness/README.md). D6's effect/ai table lists the same modules from the harness side; the two are kept, with D3 the rule and D6 the parts list.
