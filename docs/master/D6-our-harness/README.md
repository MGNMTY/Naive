# D6 Our harness

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect/ai) and the web platform (AG-UI, Next.js with shadcn); our harness is a mechanism outside the box |
| Stage (ISO/IEC/IEEE 15288) | design definition; parts implemented since 12-07 |
| Verification method | analysis (Session.tla) |
| Evidence | Session.tla (headless-harness/model) |
| Encoded as schema | no |
| Implemented | partly: reasoning loop, model port, tools through the router, run events, person waits (measured 2026-12-14) |
| Sources | 5 1. Goal; 5 2. Where the harness sits; 5 3. Built since 12-07; 5 4. Built from `effect/ai`, not by hand; 5 5. The session statechart (rechecked); 5 7. Runtime view: a founder in the web app asks for the quart |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [D3](../D3-models-and-ai/README.md) (models and AI), A1 (mechanisms outside the box), [B1](../B1-levels-0-to-6/README.md) (the router is the Naive platform's).

## 1. Goal

Torian, 2026-12-14 04:10Z and 04:20Z: go to market now as a plugin inside the harnesses people already use, because they bring their own connections; design our own harness now; the question is when to release it, and it must serve the strategy. This section says where our harness sits in the master design, what it is built from, what is built today, and what has to be true before each release.

## 2. Where the harness sits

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

What follows: one door for every harness, so the plugin and our harness are judged by the same gate, run proof and evals; and the box never depends on our harness existing.

## 3. Release stages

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

## 4. Built from `effect/ai`, not by hand

Each hand-built part moves onto the vendored module; the Effect audit thread checks each case.

| Harness part | effect/ai module |
|---|---|
| Model port and providers | `LanguageModel`, `Model`, `@effect/ai-openai-compat`, `-anthropic`, `-openai`, `-openrouter` |
| Structured output, conforming data | `LanguageModel.generateObject` with a Schema, `AnthropicStructuredOutput`, `OpenAiStructuredOutput` |
| Tool registry | `Tool`, `Toolkit`, generated from the route table and record schemas |
| Judge | `Decision`, `DecisionModel`, `@effect/ai-typesafe` `TypeSafeDecisionModel` |
| Session state (turns) | `Chat` over `Prompt` and `Response`; the session node kind stays ours |
| Context budget, truncation | `Tokenizer` |
| Skills given to the loop | `Skill` (generated from the capability manifest, A3) |
| Serving the box to any harness | `McpServer` with the Agent Skills extension |
| Reaching outside MCP servers (hosted only) | `McpClient`, for read tools only ([part 8](#8-session-rules-start-budget-duplicates-and-outside-tools)) |
| Streaming a run to the web app | `AgUi`, `AgUiServer` (AG-UI protocol) |
| Recordings | `TranscriptionModel` |
| Matching, memory search | `EmbeddingModel` |
| Traces and cost | `Telemetry` (`gen_ai.*` attributes) |
| Hosted keys | `WorkloadIdentity` |

What stays ours: the session and reasoning-loop node kinds and their statecharts, context assembly from the graph (brief, step, records, memory), the gate, reach, run proof, and evals. These are the parts that know the venture, and they are why our harness can be better at business work than a general one.

### What leaves through our harness

Our harness's model provider and every outside MCP server it reaches with `McpClient` are audiences on the visibility ladder (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). What the router hands the harness is already filtered at the door by the lower of the person's clearance and the harness's (R9), so context assembly cannot put into a prompt a field the provider may not see. A call to an outside MCP tool that acts goes through the door like a send step, and its arguments carry only fields up to that tool's clearance. Not built: the harness and its outside tools as audiences, and the filtering of the reads it assembles context from.

## 5. The session statechart (rechecked)

The 12-07 model `headless-harness/model/Session.tla` was rerun on 2026-12-14 with TLC 2.19: `Session.cfg` passes; `SessionLose.cfg` breaks `NoSteeringLost` (compaction folds an unread steering message); `SessionNoDrain.cfg` breaks `EveryToolOutcomeKnown` (a cancel ends while a write is at the router). Both fixes stand: compaction keeps unread steering pinned, and a cancel drains the router's answer before it ends. The runtime view in the 12-07 design (a hosted competitor review step) is unchanged.

## 6. The web app

The web app is [D10](../D10-the-web-app/README.md). It is one of our harness's clients and reaches the box through the same door.

## 7. Runtime view: a founder in the web app asks for the quarterly investor pack (stage 1)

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

## 8. Session rules: start, budget, duplicates and outside tools

1. **What starts a session.** A person's act (a button or the prompt in the web app, part 7), or a task whose performer is a digital worker: the task's `DurableQueue` item is taken by the worker, which opens the session inside that attempt ([D1](../D1-the-levels-in-effect/README.md) level 5, part 9 below). A session never opens another session; work for a second agent is another task, wired by the program, so every chain of sessions is one deep ([D1](../D1-the-levels-in-effect/README.md), Bounds).
2. **Budget.** A session opened by a worker spends from its run's budget. A session a person opens takes the budget, in tokens, money and wall time, of the role the person holds in it. Before every model call the loop calls the budget service; at the limit it stops before the call and asks the person to raise the budget or end the session. Every call is metered ([B11](../B11-outcomes-and-cost-metering/README.md)).
3. **Duplicates.** Each AG-UI input from the web app carries a client message id, and the session drops a repeat (a steering message sent again after a reconnect). Each write tool call carries a request id that the router uses as the act id ([D3](../D3-models-and-ai/README.md), a call sent twice), so a call retried after a lost router reply gets the stored reply.
4. **Outside MCP tools.** `McpClient` calls an outside MCP server directly, so its calls never pass the router, the gate or the send hold. So the loop is offered outside tools as read tools only. A tool that acts outside (send an email, post a message) is called only by a send step through the door's hold, released by a person's approval act, like any send ([B15](../B15-programs/README.md) 8.4, smaller rules).

## 9. Runtime view: a workflow step starts a hosted session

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

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | open | a live session's pin to the Naive platform version it opened under (session kind, tools, skills) is not built (owner F-master) |
| 2 | answered | context is assembled from the graph ([part 4](#4-built-from-effectai-not-by-hand)); a stale call is `Refused` ([D3](../D3-models-and-ai/README.md) 2a) |
| 3 | answered | a person's act or a worker's task starts a session, and a session never opens another ([part 8](#8-session-rules-start-budget-duplicates-and-outside-tools), [part 9](#9-runtime-view-a-workflow-step-starts-a-hosted-session)) |
| 4 | answered | a missing record comes back to the loop as `RecordMissing` ([D3](../D3-models-and-ai/README.md) 2a) |
| 5 | answered | a worker's silence is bounded by its deadline ([part 9](#9-runtime-view-a-workflow-step-starts-a-hosted-session)); a person who stops answering is a person step with a deadline, a reminder and a delegate ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla)) |
| 6 | answered | AG-UI inputs carry a client message id, and write tool calls a request id used as the act id ([part 8](#8-session-rules-start-budget-duplicates-and-outside-tools)) |
| 7 | answered | the gate, reach, run proof and evals stay ours ([part 4](#4-built-from-effectai-not-by-hand)); agent writes are held drafts ([part 7](#7-runtime-view-a-founder-in-the-web-app-asks-for-the-quarterly-investor-pack-stage-1)) |
| 8 | answered | a session's budget comes from its run or from the role its person holds, checked before every model call ([part 8](#8-session-rules-start-budget-duplicates-and-outside-tools)) |
| 9 | answered | our harness's model provider and every outside MCP server are audiences on the visibility ladder; what the router hands the harness is filtered at the door, and an outside tool that acts goes through the door's hold ([what leaves through our harness](#what-leaves-through-our-harness), [part 8](#8-session-rules-start-budget-duplicates-and-outside-tools); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | every harness, ours included, reaches the box through the one router ([part 2](#2-where-the-harness-sits)), and the door serializes per business ([D4](../D4-durability-cluster-and-workers/README.md)) |
| 11 | answered | a cancel waits for the router's answer, then ends; compaction keeps unread steering pinned ([part 5](#5-the-session-statechart-rechecked)) |
| 12 | answered | our harness gets no authority the gate would not give Claude Code ([part 2](#2-where-the-harness-sits)); agent writes are held and a person approves ([part 7](#7-runtime-view-a-founder-in-the-web-app-asks-for-the-quarterly-investor-pack-stage-1)) |

## Folded out of this view
- 2026-12-15 gap rules (R6, R8, R10) and local fix: `McpClient` calls bypass the door, so outside tools are read-only and an acting tool goes through the send hold (part 8). Added the session's start, budget and duplicate rules (part 8), and the hosted-session runtime view, moved from the 12-07 harness design with the sandbox and sub-agent sessions left out (part 9).
- 2026-12-15 review: part 3 "Built since 12-07" was dropped, because it is a dated measurement, not design. Step 8 (EE-361) put the release stages in part 3.
- 2026-12-15 review: part 6 (the object-first web app) moved to [D10](../D10-the-web-app/README.md) part 1 word for word, because D10 is the web app's view and the two copies would drift.
- The diagrams split the router and graph machine (the Naive platform) from the venture's records and timeline (B1, confirmed 04:18Z).
- 6.1 (the object-first web app) is a design decision, so it comes back from the plans file word for word, with the 12-14 04:32Z (new app in the monorepo) and 03:30Z (Next.js and shadcn, Atom underneath) decisions. The release stages are part 3.
- "Built since 12-07" kept as implementation evidence (measured 12-14).
- Section and amendment numbers replaced by view links.
