# D6 Our harness

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect/ai) and the web platform (AG-UI, Next.js with shadcn); our harness is a mechanism outside the box |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition; parts implemented since 12-07 |
| Serves | FD1, FD2, FD3, FD7 |
| Verification method | analysis (Session.tla); model checking ([DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla)) |
| Evidence | Session.tla (headless-harness/model); [DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) |
| Encoded as schema | no |
| Implemented | partly: reasoning loop, model port, tools through the router, run events, person waits (measured 2026-12-14) |
| Sources | 5 1. Goal; 5 2. Where the harness sits; 5 3. Built since 12-07; 5 4. Built from `effect/ai`, not by hand; 5 5. The session statechart (rechecked); 5 7. Runtime view: a founder in the web app asks for the quarterly investor pack |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [D3](../D3-models-and-ai/README.md) (models and AI), A1 (mechanisms outside the box), [B1](../B1-levels-0-to-6/README.md) (the router is the Naive platform's), [B11](../B11-outcomes-and-cost-metering/README.md) (cost metering), [B12](../B12-authority-and-threat-model/README.md) (audience clearance and holds), [B15](../B15-programs/README.md) (person waits and send holds), [C4](../C4-meetings-and-scheduling/README.md) (meeting pack approval flow).

## Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Torian (founder and owner) | Go to market now as a plugin inside existing harnesses while designing our own harness so it ships only when it wins on business workflows. | Defines three gated release stages (0 internal runtime, 1 web app by Torian's judgment, 2 standalone harness only when `cheaper-verified-outcomes` beats general harnesses by his line). |
| Founders using the web app or CLI | Need interactive steering mid-run, safe cancellation without losing draft writes, and predictable per-token budgets. | Pins unread steering through compaction, drains in-flight router writes before ending a cancelled session, checks budgets before every model call, and meters every call. |
| Security and authority reviewers | Our harness must have zero special privileges over Claude Code or Cursor, and outside MCP servers or model providers must never see C4 or above-clearance data. | Places our harness outside the box behind the one router, filters reads by the lower of person and harness clearance, restricts `McpClient` to read-only tools, and routes all acting tools through the door's send hold. |
| Builders of the harness and web app | Need exact `effect/ai` module bindings versus Naive-owned components so nothing is rebuilt by hand. | Maps every harness part to its vendored `tools/repos/effect/packages/effect/src/ai` module and isolates Naive-owned graph context, gate, reach, run proof, and evals. |

## Context

Torian, 2026-12-14 04:10Z and 04:20Z: go to market now as a plugin inside the harnesses people already use, because they bring their own connections; design our own harness now; the question is when to release it, and it must serve the strategy.

A harness is a mechanism: it performs the work, and by the swap test (A1, A3) (swap Claude Code for Cursor and nothing inside the box changes but a connection) it is outside the box. That holds for ours too. Our harness is our product, but it is not the venture: it reaches the box through the router like every other harness, holds no record of its own, and gets no authority the gate would not give Claude Code.

```mermaid
flowchart LR
  subgraph Outside
    CC[Claude Code / Cursor / Codex]
    OURS[Our harness: headless runtime, web app]
    P[People]
    M[Models]
  end
  subgraph NP[The Naive platform]
    R((Router))
    GM[Graph machine, Effect programs]
  end
  subgraph BOX[The venture]
    G[Records, rules, roles, timeline]
  end
  CC -->|MCP| R
  OURS -->|MCP or in-process router port| R
  P --> CC
  P --> OURS
  OURS -->|LanguageModel| M
  CC -->|their own model| M
  R --> GM
  GM --> G
```

What follows: one door for every harness, so the plugin and our harness are judged by the same gate, run proof and evals; and the box never depends on our harness existing. The web app ([D10](../D10-the-web-app/README.md)) is one of our harness's clients and reaches the box through the same door.

## Black box

| Aspect | Contract |
|---|---|
| Purpose | Run the Naive reasoning loop as the internal hosted workflow runtime (stage 0), power the object-first web app over AG-UI (stage 1), and optionally ship as a standalone business-workflow harness (stage 2) when `cheaper-verified-outcomes` is supported. |
| Function | Assemble graph context (brief, step, records, memory), execute tool-calling turns via `LanguageModel` and `Toolkit`, accept mid-run steering over AG-UI, enforce pre-call budgets, and record every tool outcome before ending. |
| Authority | Holds zero authority beyond what the gate grants Claude Code; agent writes land as held drafts requiring a person's signed approval; model providers and outside `McpClient` servers are EE-342 audiences filtered at the door by the lower of person and harness clearance; outside `McpClient` tools are read-only while acting tools pass through the door's send hold. |
| Behavior | A session starts only from a person's act or a worker's `DurableQueue` task and never opens a child session (depth 1); compaction keeps unread steering pinned; cancellation drains in-flight router answers before ending; AG-UI inputs deduplicate by client message id and write calls deduplicate by request id. |
| Structure | Sits outside the venture box alongside third-party harnesses, communicating exclusively through the one router (MCP or in-process router port) and holding no venture records of its own. |
| Derivation | Toolkits and skills are generated from the route table, record schemas, and capability manifest (A3); context assembly reads filtered graph state as of the run. |
| Effects | Router tool calls (held drafts), outbound `LanguageModel` and read-only `McpClient` calls, AG-UI event streams to [D10](../D10-the-web-app/README.md), and `DurableQueue` task completion. |
| Observation | `effect/ai` `Telemetry` (`gen_ai.*` attributes), B11 per-call cost metering, run proof artifacts, and eval scores against `cheaper-verified-outcomes` (EE-307). |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realize every generic LLM and protocol part from vendored `tools/repos/effect/packages/effect/src/ai` while keeping venture-specific session statecharts, context assembly, gate, reach, run proof, and evals in Naive (`D3:reasoning-loop`). |
| Function | Binds `LanguageModel`, `Model`, `Tool`, `Toolkit`, `Decision`, `DecisionModel`, `Chat`, `Prompt`, `Response`, `Tokenizer`, `Skill`, `McpServer`, `McpClient`, `AgUi`, `AgUiServer`, `TranscriptionModel`, `EmbeddingModel`, and `WorkloadIdentity` from `tools/repos/effect/packages/effect/src/ai` and `tools/repos/effect/packages/ai`. |
| Authority | Door clearance filtering (`B12:permission`, EE-342) caps prompt context before `LanguageModel` sees it; `McpClient` exposes read tools only while acting calls route through the send hold (`B15:workflow-run`); write tool calls pass the step's role and request id to the router. |
| Behavior | Hosted sessions are opened by `D4:worker` taking a `DurableQueue` item under a `DurableClock` deadline ([DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla)); person waits follow [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla); session compaction pins unread steering and cancel drains router writes before ending. |
| Structure | Three release stages (0 internal runtime, 1 [D10](../D10-the-web-app/README.md) web app, 2 CLI and web product) share the same headless reasoning-loop core (`D3:reasoning-loop`) and router port (`B1:element`). |
| Derivation | `tools/repos/effect/packages/effect/src/ai` `Toolkit` derives from route definitions and record schemas (`B1:element`); `Skill` derives from the A3 capability manifest; `LanguageModel.generateObject` enforces structured output schemas before ending a step. |
| Effects | `tools/repos/effect/packages/ai` provider packages (`anthropic`, `openai`, `openai-compat`, `openrouter`, `typesafe`) execute model and judge calls; `AgUiServer` streams turn events to the browser; write calls hit the router keyed by request id. |
| Observation | `tools/repos/effect/packages/effect/src/ai` `Telemetry` emits `gen_ai.*` spans to [D9](../D9-observability/README.md); `B11:gap` meters every call against the run or role budget; `cheaper-verified-outcomes` (EE-307) tracks cost per verified outcome. |

### Release stages

The harness is designed whole now. What is released, and when, is a person's decision, written as a bet with lines Torian sets: Naive ships no line, date or probability. All three stages share one measure, the bet `cheaper-verified-outcomes` (EE-307): cost per verified outcome against a general harness.

| Stage | What ships | Who sees it | Condition to release |
|---|---|---|---|
| 0. Internal runtime | the reasoning loop runs workflow steps when no `NAIVE_AGENT_CMD` is set, and hosted | nobody directly; workflows just run | none: it is how hosted workflows run at all |
| 1. Web app ([D10](../D10-the-web-app/README.md)) | the object-first app: the graph's nodes as objects with their states and actions, AI attached to each object, the loop streamed with AG-UI | founders using the web app | Torian's judgment, not a measure (12-14 04:35Z): released when he judges that prompt-driven engagement through a harness holds founders back |
| 2. Our harness as a product | a session-based harness on the CLI and the web | everyone | `cheaper-verified-outcomes` supported: our cost per verified outcome below a general harness's on the same workflows, on eval sets, by his line |

```mermaid
flowchart LR
  S0["0 internal runtime"] -->|"Torian's judgment"| S1["1 web app"]
  S1 -->|"cheaper-verified-outcomes supported, by his line"| S2["2 our harness as a product"]
```

Our harness runs on API keys or a gateway paid per token. That is fine hosted and in the web app, and it is a cost a founder sees on a laptop.

Open questions for Torian:

- The stage 2 line: how far below a general harness's cost per verified outcome ours must be, and on which eval sets.
- Whether stage 2 claims business workflows only. Recommended: yes. Matching the labs' harnesses at general work is a race Naive loses, and ours wins on business workflows because it knows the graph (pushback kept from 12-07).

### Built from `effect/ai`, not by hand

Each hand-built part moves onto the vendored module in `tools/repos/effect/packages/effect/src/ai` and `tools/repos/effect/packages/ai`; the Effect audit thread checks each case.

| Harness part | `effect/ai` module |
|---|---|
| Model port and providers | `LanguageModel`, `Model`, `@effect/ai-openai-compat`, `-anthropic`, `-openai`, `-openrouter` |
| Structured output, conforming data | `LanguageModel.generateObject` with a Schema, `AnthropicStructuredOutput`, `OpenAiStructuredOutput` |
| Tool registry | `Tool`, `Toolkit`, generated from the route table and record schemas |
| Judge | `Decision`, `DecisionModel`, `@effect/ai-typesafe` `TypeSafeDecisionModel` |
| Session state (turns) | `Chat` over `Prompt` and `Response`; the session node kind stays ours |
| Context budget, truncation | `Tokenizer` |
| Skills given to the loop | `Skill` (generated from the capability manifest, A3) |
| Serving the box to any harness | `McpServer` with the Agent Skills extension |
| Reaching outside MCP servers (hosted only) | `McpClient`, for read tools only ([Session rules](#session-rules-start-budget-duplicates-and-outside-tools)) |
| Streaming a run to the web app | `AgUi`, `AgUiServer` (AG-UI protocol) |
| Recordings | `TranscriptionModel` |
| Matching, memory search | `EmbeddingModel` ([search](../kernel/projections-and-reads/search.md)) |
| Traces and cost | `Telemetry` (`gen_ai.*` attributes) |
| Hosted keys | `WorkloadIdentity` |

What stays ours: the session and reasoning-loop node kinds and their statecharts, context assembly from the graph (brief, step, records, memory), the gate, reach, run proof, and evals. These are the parts that know the venture, and they are why our harness can be better at business work than a general one.

### What leaves through our harness

Our harness's model provider and every outside MCP server it reaches with `McpClient` are audiences on the visibility ladder (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). What the router hands the harness is already filtered at the door by the lower of the person's clearance and the harness's (R9), so context assembly cannot put into a prompt a field the provider may not see. A call to an outside MCP tool that acts goes through the door like a send step, and its arguments carry only fields up to that tool's clearance. Not built: the harness and its outside tools as audiences, and the filtering of the reads it assembles context from.

### Session rules: start, budget, duplicates and outside tools

1. **What starts a session.** A person's act (a button or the prompt in the web app, runtime view 1), or a task whose performer is a digital worker: the task's `DurableQueue` item is taken by the worker, which opens the session inside that attempt ([D1](../D1-the-levels-in-effect/README.md) level 5, runtime view 2 below). A session never opens another session; work for a second agent is another task, wired by the program, so every chain of sessions is one deep ([D1](../D1-the-levels-in-effect/README.md), Bounds).
2. **Budget.** A session opened by a worker spends from its run's budget. A session a person opens takes the budget, in tokens, money and wall time, of the role the person holds in it. Before every model call the loop calls the budget service; at the limit it stops before the call and asks the person to raise the budget or end the session. Every call is metered ([B11](../B11-outcomes-and-cost-metering/README.md)).
3. **Duplicates.** Each AG-UI input from the web app carries a client message id, and the session drops a repeat (a steering message sent again after a reconnect). Each write tool call carries a request id that the router uses as the act id ([D3](../D3-models-and-ai/README.md), a call sent twice), so a call retried after a lost router reply gets the stored reply.
4. **Outside MCP tools.** `McpClient` calls an outside MCP server directly, so its calls never pass the router, the gate or the send hold. So the loop is offered outside tools as read tools only. A tool that acts outside (send an email, post a message) is called only by a send step through the door's hold, released by a person's approval act, like any send ([B15](../B15-programs/README.md) 8.4, smaller rules).

## Relationships

Declared in `interface.json`:

- **Uses on the graph:** `B1:element` (router and Naive platform boundary), `B11:gap` (per-call cost metering and budget enforcement), `B12:permission` (EE-342 audience visibility ladder, clearance filtering, and person approval holds), `B15:workflow-run` (send holds and person-wait deadlines), `C4:meeting` (stage 1 quarterly investor pack approval flow), `D3:reasoning-loop` (shared AI, MCP, and conformance rules), and `D4:worker` (hosted `DurableQueue` worker execution and per-business door serialization).
- **Off-graph bindings:** [D1](../D1-the-levels-in-effect/README.md) (level 5 worker tasks, session depth bound of 1, dead letters), [D7](../D7-what-ships-per-harness/README.md) (go-to-market plugin strategy for outside harnesses), [D9](../D9-observability/README.md) (`gen_ai.*` telemetry spans), and [D10](../D10-the-web-app/README.md) (object-first web app client over AG-UI).

## Runtime views

### 1. A founder in the web app asks for the quarterly investor pack (stage 1)

Trigger: the founder presses "prepare pack" on the Acme Q1 meeting object (or types it in the prompt). Where: the web app in the browser, our harness hosted, the box hosted (the business's working copy), models outside.

1. The founder opens the occurrence `acme-2027-q1` and presses its "prepare pack" action (the button is the event the kind allows a person from booked); the web app opens a session (session kind: building context) over AG-UI. The harness assembles context from the graph: the founder's brief, `relationship/acme/investor` (engaged), the open occurrence `acme-2027-q1` (booked), its asks (cap table, runway).
2. The loop asks the model; the model calls tools, each a router route (`documents/[id]` render, and a runway route, which is not built). Route states: open. Agent writes land as held drafts.
3. The founder steers mid-run ("leave out the hiring plan"); the steering message is pinned through compaction (the `SessionLose` path refused).
4. The loop returns the drafted documents; the founder approves them and the send ([C4](../C4-meetings-and-scheduling/README.md): drafted to approved).
5. Failure path: the founder cancels while a render write is at the router. The session waits for the router's answer, records it, then ends (the `SessionNoDrain` path refused). The held draft is visible, never lost.

End state: documents approved, the send scheduled, every write a held draft or accepted, the session ended with every tool outcome known.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant W as Web app
    participant H as Our harness
    participant M as Model
  end
  box The Naive platform and the venture
    participant R as Router
    participant G as Graph
  end
  F->>W: prepare the Acme Q1 pack
  W->>H: open session (AG-UI)
  H->>R: read brief, relationship, occurrence, asks
  R->>G: reads
  loop until output, budget, or cancel
    H->>M: ask (LanguageModel)
    M-->>H: tool calls
    H->>R: route calls as the step's role
    Note over R: agent writes held as drafts
  end
  F->>W: steer: leave out hiring plan
  Note over H: steering pinned through compaction
  alt cancel during a write
    H->>R: wait for answer, record it
    Note over H: session ends, outcome known
  else output
    H-->>W: drafts ready
    F->>R: approve documents and send (person)
  end
  Note over W,H: not built: session kind, web app agent, AG-UI
```

### 2. A workflow step starts a hosted session (stage 0)

Moved from the 12-07 harness design, which this view replaced. Trigger: the loop starts Strategy 1.1.1's "identify competitors" task, whose performer is the strategy worker. Where: the business's run and the session on the Naive platform, the model outside, the founder in the web app.

```mermaid
sequenceDiagram
  box Hosted (the Naive platform)
    participant P as Run 1.1.1 (workflow)
    participant Q as Worker queue (DurableQueue)
    participant S as Session run:<run>/identify-competitors
    participant R as Router (door)
  end
  box Outside
    participant M as Model
    participant F as Founder
  end
  P->>Q: offer the task, race a deadline (DurableClock)
  Q->>S: the strategy worker takes it and opens a session (brief, step prompt, reads as of the run, budget)
  S->>S: budget check before the call
  S->>M: ask
  M-->>S: write purpose/competitor/acme
  S->>R: write as the strategy worker (request id = act id)
  R-->>S: held as a draft
  F->>S: steer "focus on companies selling to clinics"
  S->>S: compact, steering kept pinned
  S->>M: ask with the steering message
  M-->>S: final output
  S->>S: output schema passes
  S-->>Q: result recorded
  Q-->>P: the deferred completes, the run goes on
```

| Step | Node and state | Route and its state | Authority |
|---|---|---|---|
| offer | workflow-run: running; task: waiting on a worker | none | the program |
| start | session: open to working | none | the worker, under its holding |
| write | session: working | `purpose/competitor/[id]`: open | strategy worker under the gate; held as a draft |
| steer | session: working | none | the founder |
| end | session: working to ended | none | the program, guarded by the output schema |

- **Failure paths:** the provider is down (the step's retries, then the task fails and the run raises a request); a write is refused (fed back to the model); the founder cancels during a write (drains, then ends, `SessionNoDrain`); the budget runs out (the loop stops before the call and asks); the worker never answers (the deadline wins, [DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla)).
- **End state:** the competitor drafts are held for the founder, the session ended with every tool outcome known, and the run goes on with the result.

## Models

All 7 on-disk [TLA+](ref:tla-plus) configs referenced by this view were verified via `node packages/daedalus/scripts/tla.ts`:

| Model | Config | Result | Property checked |
|---|---|---|---|
| [DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla) | `deadline.cfg` | holds | Worker silence is bounded by a deadline |
| [DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla) | `nodeadline.cfg` | breaks | Removing the deadline allows an unbounded worker hang |
| [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) | `design.cfg` | holds | Full person-wait protocol holds `OnlyPeopleAnswer`, `AnsweredOnce`, `NeverStuck` |
| [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) | `nodelegate.cfg` | holds | Invariants hold even without a delegate when deadlines and latch remain enabled |
| [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) | `modelanswers.cfg` | breaks | Allowing a model fallback violates `OnlyPeopleAnswer` |
| [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) | `nodeadline.cfg` | breaks | Dropping deadlines violates `NeverStuck` |
| [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla) | `nolatch.cfg` | breaks | Dropping the answer latch violates `AnsweredOnce` |

### The session statechart (rechecked)

The 12-07 model `headless-harness/model/Session.tla` was rerun on 2026-12-14 with TLC 2.19: `Session.cfg` passes; `SessionLose.cfg` breaks `NoSteeringLost` (compaction folds an unread steering message); `SessionNoDrain.cfg` breaks `EveryToolOutcomeKnown` (a cancel ends while a write is at the router). Both fixes stand: compaction keeps unread steering pinned, and a cancel drains the router's answer before it ends. The runtime view in the 12-07 design (a hosted competitor review step) is unchanged.

`Session.tla` was removed from the retired design folder in commit `df7e50fb` (#641); restoring it inside this view's models folder is tracked in Open work.

## Quality

- **Swap independence:** The venture box never depends on our harness existing; swapping Claude Code, Cursor, or our harness changes only a connection.
- **Zero lost steering or orphaned writes:** Unread steering survives compaction, and cancelling a session drains any in-flight router write before ending.
- **Cost predictability:** Pre-call budget checks stop before overspending, every call is metered in [B11](../B11-outcomes-and-cost-metering/README.md), and stage 2 ships only when `cheaper-verified-outcomes` beats general harnesses.
- **Least privilege:** Read-only `McpClient` tools and door clearance filtering guarantee that model providers and outside MCP servers never see C4 or above-clearance fields.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D6-C1 | Compaction keeps unread steering messages pinned so no unread steering is lost. | model invariant | `headless-harness/model/Session.cfg` (`NoSteeringLost`) |
| D6-C2 | Cancelling a session drains any in-flight router write answer before the session ends so every tool outcome is known. | model invariant | `headless-harness/model/Session.cfg` (`EveryToolOutcomeKnown`) |
| D6-C3 | A session is started only by a person's act or a digital worker's task attempt, and a session never opens another session (chain depth 1). | code predicate | none: pending implementation (D1 Bounds) |
| D6-C4 | Every model call checks the session's budget (from its run or calling role) before running and meters cost in B11. | code predicate | none: pending implementation (see Open work) |
| D6-C5 | Outside `McpClient` tools are read-only; any outside tool that acts goes through the door's send hold, and door replies are filtered by the lower of person and harness clearance (EE-342). | code predicate | none: pending implementation (see Open work) |
| D6-C6 | Every AG-UI input carries a client message id and every write tool call carries a request id used as the act id so retries return the stored reply. | code predicate | none: pending implementation (see Open work) |
| D6-C7 | Stage 2 of our harness ships only when `cheaper-verified-outcomes` (EE-307) beats general harnesses by Torian's threshold. | person's act | none: open decision (stage 2 line) |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoint, stakeholders, and concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): Lifecycle stage and verification discipline.
- [arc42](ref:arc42): 13-section view structure (EE-406).
- [TLA+](ref:tla-plus): Formal verification of worker deadlines (`DeadLetter.tla`), person waits (`PersonWait.tla`), and session invariants.

## Decisions

| Decision | Summary |
|---|---|
| 2026-12-14 04:10Z, 04:20Z, 04:35Z (Torian) | Go to market now as a plugin inside existing harnesses; design our own harness now; stage 1 (web app) ships on Torian's judgment; stage 2 ships only when `cheaper-verified-outcomes` (EE-307) beats general harnesses by his line. |
| EE-342 | Our harness's model provider and outside `McpClient` servers are visibility-ladder audiences filtered at the door by the lower of person and harness clearance. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | open | a live session's pin to the Naive platform version it opened under (session kind, tools, skills) is not built (owner F-master) |
| 2 | answered | context is assembled from the graph ([Built from effect/ai](#built-from-effectai-not-by-hand)); a stale call is `Refused` ([D3](../D3-models-and-ai/README.md) 2a) |
| 3 | answered | a person's act or a worker's task starts a session, and a session never opens another ([Session rules](#session-rules-start-budget-duplicates-and-outside-tools), [Runtime views](#runtime-views)) |
| 4 | answered | a missing record comes back to the loop as `RecordMissing` ([D3](../D3-models-and-ai/README.md) 2a) |
| 5 | answered | a worker's silence is bounded by its deadline ([Runtime views](#runtime-views)); a person who stops answering is a person step with a deadline, a reminder and a delegate ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla)) |
| 6 | answered | AG-UI inputs carry a client message id, and write tool calls a request id used as the act id ([Session rules](#session-rules-start-budget-duplicates-and-outside-tools)) |
| 7 | answered | the gate, reach, run proof and evals stay ours ([Built from effect/ai](#built-from-effectai-not-by-hand)); agent writes are held drafts ([Runtime views](#runtime-views)) |
| 8 | answered | a session's budget comes from its run or from the role its person holds, checked before every model call ([Session rules](#session-rules-start-budget-duplicates-and-outside-tools)) |
| 9 | answered | our harness's model provider and every outside MCP server are audiences on the visibility ladder; what the router hands the harness is filtered at the door, and an outside tool that acts goes through the door's hold ([what leaves through our harness](#what-leaves-through-our-harness), [Session rules](#session-rules-start-budget-duplicates-and-outside-tools); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | every harness, ours included, reaches the box through the one router ([Context](#context)), and the door serializes per business ([D4](../D4-durability-cluster-and-workers/README.md)) |
| 11 | answered | a cancel waits for the router's answer, then ends; compaction keeps unread steering pinned ([Models](#models)) |
| 12 | answered | our harness gets no authority the gate would not give Claude Code ([Context](#context)); agent writes are held and a person approves ([Runtime views](#runtime-views)) |

## Open work

1. **Session node kind, AG-UI server, and Naive platform version pin (Gap 1):** Define and build the session kind pinned to the Naive platform version it opened under, plus `AgUiServer` streaming with client-message-id deduplication.
2. **Audience clearance filtering for our harness and `McpClient`:** Register our harness's model provider and outside `McpClient` servers as EE-342 audiences and filter context-assembly reads at the door.
3. **Restore `Session.tla` under this view's models folder:** Re-add the verified `Session.tla` (`Session.cfg`, `SessionLose.cfg`, `SessionNoDrain.cfg`) removed in commit `df7e50fb` so TLC checks `NoSteeringLost` and `EveryToolOutcomeKnown` on every build.
4. **Runway route for stage 1 investor pack flow:** Build the runway router route referenced in the stage 1 quarterly investor pack runtime view.
5. **Stage 2 `cheaper-verified-outcomes` eval harness:** Implement the eval comparison harness once Torian sets the stage 2 threshold and business-workflow eval sets.

## Folded out of this view
- 2026-12-15 gap rules (R6, R8, R10) and local fix: `McpClient` calls bypass the door, so outside tools are read-only and an acting tool goes through the send hold (part 8). Added the session's start, budget and duplicate rules (part 8), and the hosted-session runtime view, moved from the 12-07 harness design with the sandbox and sub-agent sessions left out (part 9).
- 2026-12-15 review: part 3 "Built since 12-07" was dropped, because it is a dated measurement, not design. Step 8 (EE-361) put the release stages in part 3.
- 2026-12-15 review: part 6 (the object-first web app) moved to [D10](../D10-the-web-app/README.md) part 1 word for word, because D10 is the web app's view and the two copies would drift.
- The diagrams split the router and graph machine (the Naive platform) from the venture's records and timeline (B1, confirmed 04:18Z).
- 6.1 (the object-first web app) is a design decision, so it comes back from the plans file word for word, with the 12-14 04:32Z (new app in the monorepo) and 03:30Z (Next.js and shadcn, Atom underneath) decisions. The release stages are part 3.
- "Built since 12-07" kept as implementation evidence (measured 12-14).
- Section and amendment numbers replaced by view links.
