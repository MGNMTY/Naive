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
| Implemented | see stage |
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

## 3. Built since 12-07

| Part (12-07 table) | Then | Now |
|---|---|---|
| Reasoning loop | not built | built: `engine/agents/loop.ts`, node kind `reasoning-loop` (asking, calling, feeding, done, out-of-budget, stopped), TLC model `Reason.tla` |
| Model port | `NAIVE_AGENT_CMD` only | built, hand-written: `core/effect/model.ts`, one OpenAI-compatible adapter (covers Ollama) |
| Tools | no registry | every router route the step reads or writes is a tool; calls go through the router as the step's role (`core/effect/router-port.ts`) |
| Streaming | spans only | run events as Server-Sent Events and the MCP tool `mentura_run_events` |
| Approvals inside a run | not built | person steps wait on `DurableDeferred` (`engine/workflow-wait.ts`) |
| Session, context assembly, compaction, steering, cancel, sub-agents, cost, evals | not built | still not built |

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
| Reaching outside MCP servers (hosted only) | `McpClient` |
| Streaming a run to the web app | `AgUi`, `AgUiServer` (AG-UI protocol) |
| Recordings | `TranscriptionModel` |
| Matching, memory search | `EmbeddingModel` |
| Traces and cost | `Telemetry` (`gen_ai.*` attributes) |
| Hosted keys | `WorkloadIdentity` |

What stays ours: the session and reasoning-loop node kinds and their statecharts, context assembly from the graph (brief, step, records, memory), the gate, reach, run proof, and evals. These are the parts that know the venture, and they are why our harness can be better at business work than a general one.

## 5. The session statechart (rechecked)

The 12-07 model `headless-harness/model/Session.tla` was rerun on 2026-12-14 with TLC 2.19: `Session.cfg` passes; `SessionLose.cfg` breaks `NoSteeringLost` (compaction folds an unread steering message); `SessionNoDrain.cfg` breaks `EveryToolOutcomeKnown` (a cancel ends while a write is at the router). Both fixes stand: compaction keeps unread steering pinned, and a cancel drains the router's answer before it ends. The runtime view in the 12-07 design (a hosted competitor review step) is unchanged.

## 6. The web app is object-first, not a prompt box (Torian, 2026-12-14 04:35Z)

Stage 1's web app is a new app inside the Naive monorepo (decided 12-14 04:32Z), Next.js and shadcn on the router and AG-UI, with Effect's `Atom` for state underneath (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)).

A blank prompt box puts the burden on the person to know what to ask and hides what the system can do (Nielsen, aided prompt understanding; Nielsen Norman Group, prompt suggestions). The web app shows objects instead, which the graph machine already defines:

- Each node (a relationship, a meeting, a goal, a document rung, a decision) is an object on screen with its state.
- Its actions are the events of its kind's table, shown only when a row allows them from the current state, and only to whoever may fire them (a person's act is a button for a person, never for an agent). So the buttons are generated from the statecharts and cannot promise what the machine refuses.
- AI is attached to the object it works on ("draft the agenda" on a meeting, "find prospects" on a stakeholder profile), not in a separate chat. A prompt remains for open-ended work, with suggestions drawn from what is due (`naive need-now`) and the object in view.
- Refinement is direct: a person edits the object (a field, a section, a slot), which is a write through the router, instead of re-prompting.

The premise is a proposed bet: `bets/object-oriented-ux.json`. When each stage releases is in the plans (outside the design).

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

## Folded out of this view
- The diagrams split the router and graph machine (the Naive platform) from the venture's records and timeline (B1, confirmed 04:18Z).
- 6.1 (the object-first web app) is a design decision, so it comes back from the plans file word for word, with the 12-14 04:32Z (new app in the monorepo) and 03:30Z (Next.js and shadcn, Atom underneath) decisions. The release stages stay in the plans.
- "Built since 12-07" kept as implementation evidence (measured 12-14).
- Section and amendment numbers replaced by view links.
