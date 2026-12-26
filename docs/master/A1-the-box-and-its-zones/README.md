# A1 The box and its zones

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 1 1. Goal; 1 3. The box and the three zones; 1 8. Runtime view: an investor's question reaches Finance and ; 1 11. Open questions for Torian |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z; rewritten to the 13 sections of a complete view 2026-12-17 (EE-406), not yet verified |

## 2. Stakeholders and concerns

This view says once, in a form code can check, what Naive is: one business as a box, the Naive platform that interprets it, the harnesses at its boundary, and everything outside it. Every other view is written against it.

| Stakeholder | Concern |
|---|---|
| Founder and the people of a business | Their business is whole in one place, owned by them, exportable, and changed only by what they sign. |
| Builders of Naive (Claude, Hermes, any harness) | Where a fact belongs: in the box (this business) or in the Naive platform (every business). |
| Authors of every other view | One fixed boundary to write against: the zones, the door and what is outside. |
| Auditors, investors and counterparties | Any figure the business states traces to a signed line on one history. |
| Operators of the hosted runtime | Boxes stay isolated: one organization, one door, one timeline, one key set per box. |

## 3. Context

The entity of interest is the box: one organization's records, timeline and institution, as data. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| People, the legal company, banks, filing offices, models | Outside (zone 3) | Signed acts in, through a harness; sends and snapshots out, only after a person's act. |
| Harnesses: Claude Code, Codex, Cursor, the CLI, the MCP server, the web app ([D6](../D6-our-harness/README.md)) | Outside, at the boundary | A person's signed acts and an agent's drafts in; reads out. |
| The Naive platform: laws, engine, bound services | Outside the box, a mechanism under the A-0 IDEF0 box | It interprets the box at the version the box pins. |
| The hosted runtime ([D13](../D13-hosted-platform/README.md)) | One deployment of the Naive platform | Holds every box as a tenant. |
| Other boxes (a subsidiary, a partner) | Outside, each its own organization | Messages only: an act in one box that the other admits as an observation. |
| Naive's own box | A box like any other | Facts no customer owns: capability manifests, provider actions, Naive platform versions. |

The flowchart in part 5.1 draws this context.

## 4. Black box

What the box provides to the views written against it, and what it requires from them, one row per aspect. The required members are declared as `uses` edges in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The one definition of a business as a box (EE-383), which every view cites. | None: the business's own goals and weights are records inside the box, owned by the Decisions view. |
| Function | The A-0 IDEF0 box of a business. Inputs: signed acts, drafts and observations. Outputs: records, sends and snapshots. Controls: the box's policy and the laws of the pinned Naive platform version. Mechanisms: everything that performs work, outside (part 5.4). | Every element below level 0 (`B1:element`), each with its own IDEF0 contract. |
| Authority | The rule that a box changes only by entries through its door, in three entry classes, and that an entry decides only as a person's signed act (EE-387) or within a limit the business set (EE-542). | Who may act and with which key: the permission kind (`B12:permission`). Messages between boxes need an entry the receiving door admits (request R1 in the authority view). |
| Behavior | A box's history is one line; nothing merges into it (EE-385). | The box's own lifecycle: the `box` kind (`D13:box`). A sandbox copy of a whole box (request R1 in the Hosted Naive platform view). |
| Structure | The three zones and the four inside parts: knowledge, institution, procedure supplied by the Naive platform, mechanism contracts (parts 5.2 to 5.4). One box per organization (EE-389). | Each record type's role, of record or mirrored (EE-390): request R1 in the ownership view. |
| Derivation | The graph's state is never stored; it is worked out by replaying one box's timeline through the machine (part 5.5). A figure across boxes is derived on read and stored nowhere. | None. |
| Effects | None: a box at rest does nothing. Every effect is a Naive platform program run at an entry point. | A missing input fails as a request to its owner (`B8:request`). |
| Observation | The timeline, hash-chained and signed, so the proof travels with the box (EE-384). | None beyond the timeline. |

## 5. White box

How the box meets each face, one row per aspect, then the parts that say it at length. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Part 5.1: the business owns its box and can export it whole. Binding: the export in [the Hosted Naive platform view, part 4](../D13-hosted-platform/README.md#4-export-close-and-delete). |
| Function | Part 5.4: whatever performs the work is a mechanism outside the box; the box holds only the contracts that name it. Binding: each element's contract, `B1:element`. |
| Authority | Part 5.1: the door's mechanism is Naive platform code, its policy is box data read on every act. Part 5.3: a person enters only as a pointer, a channel and a role, and acts only by a signed act. Binding: the door, `packages/naive/src/router/router.ts`, and the policy, `B12:permission`. |
| Behavior | Part 5.7: drafts and scenarios run in a sandbox, and a result reaches the box only as a new act signed at its door. Binding: the model [box-branches](models/box-branches/README.md) and the box's lifecycle, `D13:box`. |
| Structure | Part 5.2 (zones), part 5.6 (one box per organization). Partition: modules are Naive platform code, the store's content is the box, outside is outside. Records and kinds: the box is one `box` node; its records are owned per T5 and T8. Binding: `D13:box`. |
| Derivation | Part 5.5: the machine holds no business's data, and the graph's state is a replay. Binding: `packages/statechart/src/machine.ts`. |
| Effects | none: a box at rest runs nothing; the Naive platform's services (storage, clock, durable runs, model port, keys) hold and run it, and none lives in it (part 5.1). |
| Observation | Part 5.1: a box at rest has no door, so its timeline is hash-chained and its acts signed. Binding: `packages/naive/src/platform/graph/timeline.ts` and the model [box-history](../D13-hosted-platform/models/box-history/README.md). |

### 5.1 The box, the Naive platform, harnesses and the outside

**A box** is a digital twin of one organization that also serves as its system of record, kept by [event sourcing](ref:fowler-2005-event-sourcing) (EE-383). On the hosted Naive platform a box is a tenant: one isolated business among many.

The box is one business, and all of it is data:
- its records (knowledge);
- its timeline of every act;
- its institution as data: roles, delegation, decision rights, permission records, thresholds, keys and connections;
- the Naive platform version it runs under, a pin.

The business owns its box and can export it whole. A box changes only by signed acts through a door.

**The Naive platform** is everything that holds for every business. It is the interpreter of boxes, in three parts:
1. **Laws.** Record type modules, node kinds and their statecharts, workflows and solvers. This is all of Naive's code.
2. **Engine.** The router door, the gate, the machine's `step`, the timeline writer, propagation and signature checks.
3. **Services it binds to.** Storage, the clock, durable execution, the model port, key storage and sandboxes.

The Naive platform changes only by pull requests to Naive, shipped as versions. A box moves to a new version only when a person moves its pin, through a migration. The hosted runtime is the one deployment of the Naive platform, and it holds every box ([D13](../D13-hosted-platform/README.md)). In IDEF0 terms, the Naive platform is a mechanism arrow under the A-0 box, so it sits outside the box, as part 5.4 places every mechanism.

**Rule:** a fact about this business is in the box, and a rule for every business is in the Naive platform. A business's settings may tighten a Naive platform rule, never loosen it, and never add code.

**The store** is split along the same line. Its content (records, blobs, the timeline) is the box. The storage service and the timeline writer are the Naive platform.

**The door** belongs to the Naive platform, but what it lets through belongs to the box:
- the mechanism (router, gate, `step`, signature checks) is Naive platform code and runs the same for every business;
- the policy (who may act, roles, delegation, active keys, thresholds) is box data, read on every act.

A box at rest has no door. That is why its timeline is hash-chained and its acts are signed: the proof travels with the box, so any Naive platform deployment that loads it can check that nothing entered without passing a door.

**Harnesses** are neither person nor business. They are adapters at the boundary: Claude Code, Codex, Cursor, the CLI, the MCP server and the web app ([D6](../D6-our-harness/README.md)). A harness does two jobs:
- it carries a person's signed acts in;
- it runs agent work, a model drafting as a role, whose output arrives as a proposed write.

Either way, it enters only through the door. A harness is outside the box and outside the Naive platform. The Naive platform offers it the door through its ports (CLI, MCP, HTTP).

```mermaid
flowchart TB
  subgraph OUT[Outside]
    P[People, companies, rails]
    MOD[Models]
  end
  subgraph HAR[Harnesses: adapters at the boundary]
    H1[Claude Code, Codex, Cursor]
    H2[CLI, MCP, web app]
  end
  subgraph PLAT[Naive platform: the hosted deployment]
    D{Door: router, gate, step, signatures}
    LAW[Laws: record types, kinds, workflows]
    SVC[Services: storage, clock, durable runs, model port, keys]
    subgraph BOX[The box: one business, all data]
      REC[(Records and blobs)]
      TL[(Timeline)]
      POL[Policy: roles, delegation, keys, thresholds, connections]
      PIN[Naive platform version pin]
    end
  end
  P --> H1 & H2
  MOD --> H1
  H1 & H2 -- signed acts, proposed writes --> D
  D -- reads policy --> POL
  D -- writes --> REC & TL
  LAW -. interprets .-> BOX
  SVC -. holds and runs .-> BOX
  SVC -- model port --> MOD
```

### 5.2 The three zones, read through the box and the Naive platform

1. **Modules.** Every element below the venture ([B1](../B1-levels-0-to-6/README.md)): functions, process groups, processes, activities, tasks and steps. They are Naive platform code (laws); the box holds only the pin naming which version it runs under.
2. **The store.** Its content (records, blobs, the timeline) is the box; the storage service and the timeline writer are the Naive platform. Who owns each record type is settled by T5 and T8 ([B3](../B3-theorems-t1-to-t8/README.md), [B7](../B7-ownership-and-master-records/README.md)).
3. **Outside.** People, outside systems (models, banks, tools), the legal company and its signed contracts, harnesses, and the small published subset of the store.

### 5.3 People are outside

People are never inside the box. Inside, a person exists only as:
- a pointer (`people/people.json`, the party record: names only, with contact details in a table of their own, EE-563; built),
- a channel to reach them (a connection; built),
- a role they fill (a role is a class inside the box; a person or a digital worker is an instance; built).

A person's input enters only as a signed act through the router and becomes an event, then a record (signed identity; built). People author controls from outside; the controls live inside as code. A control with no signed act behind it has no standing.

A digital worker is split: its definition (role, record, keys, program) is inside; the model that runs it is outside, reached through the model port.

### 5.4 What performs the work is outside (amendment 3.1, 2026-12-14)

Whatever performs the work (an IDEF0 mechanism) is outside the box: people, models, calendars, email servers, banks, the machines code runs on. Everything versioned is inside, in four parts:

1. Knowledge: the records, which say what is true.
2. Institution: controls, decision rights, permissions, gates and obligations, which say what may and must happen (the institutional layer, above the knowledge layer).
3. Procedure: workflows, node kinds and their statecharts, the router and solvers, which say what happens next. Under the box, Naive platform and harnesses below, procedure is Naive platform code; the box holds none.
4. Mechanism contracts: roles, worker definitions and connections (a pointer to an outside system, never its contents), which say which outside thing may act, how, and within what limits.

So the venture is knowledge plus institution, with procedure supplied by the Naive platform it pins. It is not only the knowledge layer.

Test: if swapping something for another vendor changes nothing inside except a connection, it is a mechanism and lives outside. If changing it changes what the business is or does, it lives inside.

### 5.5 Machine and graph state; Naive runs on Naive (amendment 3.3, 2026-12-14 12:18Z)

- The graph has two parts. **The machine** is Naive platform code: `machine.ts`, every kind's table, `step`, `replay` and propagation. It holds no business's data. **The graph's state** (which nodes exist, their states and their edges) is never stored. It is worked out by replaying one box's timeline through the machine.
- A business that leaves takes its graph as data: records, timeline and its Naive platform version pin. Any Naive platform deployment at that version replays the same nodes in the same states. A box with no Naive platform running it is a complete, signed history that nothing is running.
- Facts that belong to no customer live in **Naive's own box**. Examples are harness and system capability manifests, provider actions and the platform versions that exist. They are moved by the same machine and kinds, and owned by Naive's IT function. Other businesses read them as Naive's published records. There is one machine and one kind of graph, and no second graph for the Naive platform. (confirmed by Torian 04:43Z)

### 5.6 One box per organization (EE-389)

A box holds one organization: one door, one timeline and one key set.
One box never writes into another.
What travels between boxes is a message: an act in one box that the other box admits as an observation ([B12 section 3](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)).

- A subsidiary has its own box, and the parent's box holds an ownership relationship to it.
- Consolidated books are a derivation across boxes that a person with roles in each box can read, and they are never stored.
- A founder's home view across several boxes lives in the person's account, outside every box.
- A joint venture with its own authority is its own organization, so it gets its own box. Looser collaboration stays in each partner's box, linked by an engagement ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
- A venture before incorporation is already an organization; incorporation adds a pointer to the legal company and does not change the box.

Messages between boxes are not built, and they need a model of two doors before any build (part 13).

### 5.7 One line per box (EE-385)

A box keeps one line of history, and nothing merges into it.
Drafts and what-if scenarios run in a sandbox: a copy of the box that no outside party sees and that nothing in the box reads.
A result from a sandbox reaches the box only as a new act that a person signs at the box's door, under the box's keys and rules as they are at that moment.
A sandbox branch is never merged, because its acts were signed under keys and rules that may have changed, and a merge would put lines in the box that the box's door never admitted.
Held drafts already stay off the line until a person accepts them ([`heldDraft`](../../../packages/naive/src/router/gate-hooks.ts)).
A sandbox copy of a whole box is not built.

The model is [box-branches](models/box-branches/README.md).


## 6. Relationships

| Relationship | From | To |
|---|---|---|
| part-of | this view | [the master design](../README.md), context viewpoint |
| realizes | the Hosted Naive platform view ([D13](../D13-hosted-platform/README.md)) | this view: one deployment that holds every box |
| uses | this view | the `box` kind, the `element` kind, the `permission` kind, the `request` kind ([`interface.json`](interface.json)) |
| allocation | the door's mechanism | the Naive platform; the door's policy: the box |
| satisfy | one box per organization | EE-389 |
| verify | [Branches-design.cfg](models/box-branches/Branches-design.cfg) | one line per box (EE-385) |
| refine | [the terms view](../A2-terms/README.md) | the words "box", "element" and "IDEF0 box" |
| derive | the threat model in [B12](../B12-authority-and-threat-model/README.md) | from the door and the zones drawn here |

## 7. Runtime view

Three scenarios, each with its trigger, its nodes and states, its failure path and its end state.

### 7.1 An investor's question reaches Finance and the answer goes back out

Trigger: the founder closes a first meeting with an investor. Actors: the founder and the investor (outside), the External relationships module, the door (Naive platform) and the venture's timeline, the Finance module, the judge. Everything runs on the hosted Naive platform, which holds the box.

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
    participant In as Investor
  end
  box Venture
    participant R as Door (Naive platform) and timeline (box)
    participant X as 12 External relationships
    participant Fi as 9 Finance
    participant J as Judge
  end
  In->>Fo: "What is your monthly burn?"
  Fo->>R: signed act: meeting minutes
  Note over R: meeting: open to closed (built)
  R->>X: takeaways proposed (naive memory propose, built)
  Fo->>R: signed act: accept takeaway
  X->>R: output at 12's boundary: inbound question
  Note over X,R: boundary arrow (not built)
  R->>Fi: request routed to the owner of the forecast record type (T5, T8)
  Note over R,Fi: request: open, rises to the lowest common ancestor (B8; the code's handoff kind is built; routing by owner not built)
  Fi->>Fi: code step computes burn from the ledger (not built)
  Fi->>R: writes forecast; output crosses Finance's boundary
  R->>X: input at 12's boundary: the forecast
  X->>J: compiled follow-up cites the forecast
  alt a claim cites no record
    J-->>X: unsupported; filed as an open decision, nothing sent
  else every claim supported
    Fo->>R: signed act: public-commitment decision, send
    Note over R: relationship: contacted to engaged (relationship kind not built)
    R->>In: follow-up through a connection
  end
```

Authority: only the founder accepts takeaways, decides to send and commits. Credentials: the outbound channel is the founder's connection; no key enters a record. Failure path: a follow-up that states a number no record holds is sent back as an open decision and nothing goes out (citation check, built). End state: the question has an answer owned by Finance, the follow-up cites it, and the relationship records the step.

### 7.2 A parent company reads its subsidiary's books

1. The subsidiary's finance owner signs an act in the subsidiary's box that sends its monthly close to the parent (node: the close record's route in the subsidiary's box, state written).
2. The parent's door admits the message as an observation that cites the subsidiary's act (node: the observation's route in the parent's box, state written).
3. A person with roles in both boxes opens the consolidated view, which is computed from both boxes on read and stored in neither.

```mermaid
sequenceDiagram
  participant S as Subsidiary box
  participant D as Parent's door (Naive platform)
  participant P as Parent box
  participant V as Person's consolidated view (outside both boxes)
  S->>D: message: the signed monthly close
  alt the sender is not a box the parent has a relationship with
    D-->>S: refused, nothing appended
  else known sender
    D->>P: admit an observation citing the subsidiary's act
  end
  V->>S: read with the person's roles
  V->>P: read with the person's roles
```

Authority: each box's facts are decided only by people acting in that box.
Failure path: a message from a box the parent has no relationship with is refused and nothing is appended.
End state: each box keeps its own line, the parent holds the subsidiary's close as an observation, and the consolidated figure exists only when someone reads it.

### 7.3 A scenario becomes an act

1. A founder opens a sandbox of the box (node: the box, state active; the sandbox is a copy, not a node of the box).
2. The founder and an agent try a pricing change in the sandbox; its acts land on the sandbox's own line.
3. The founder signs the chosen change as a new act at the box's door (node: the pricing record's route, state open).
4. The door checks the signer's key and the rules as they are now, and admits the act to the box's one line (route state: written).
5. The sandbox is closed; nothing in it is copied into the box.

```mermaid
sequenceDiagram
  participant F as Founder (outside)
  participant S as Sandbox copy
  participant D as Door (Naive platform)
  participant B as Box timeline
  F->>S: try a scenario (acts on the sandbox line)
  F->>D: sign the chosen result as a new act
  alt key revoked or rule changed
    D-->>F: refused, nothing appended
  else key live and rules pass
    D->>B: admit one line
  end
  Note over S: closed, never merged
```

Authority: only a person signs the act that carries a result into the box.
With the guard in place, [Branches-design.cfg](models/box-branches/Branches-design.cfg) holds.
Failure path: [Branches-merge.cfg](models/box-branches/Branches-merge.cfg) lets a sandbox branch merge, and TLC breaks `EveryActPassedTheBoxDoor` in 2 steps: an act signed in the sandbox lands in the box without the box's door ever seeing it.
With a revoked key, the door refuses the replay and appends nothing.
End state: the box has one line, every line passed its door, and the sandbox holds only what was tried.

## 8. Models

| Model | What it checks | Bug path |
|---|---|---|
| [box-branches](models/box-branches/README.md) | Every line on a box passed the box's own door (`EveryActPassedTheBoxDoor`). | `Branches-merge.cfg`: a sandbox branch merges, broken in 2 steps. |
| [box-lifecycle](../D13-hosted-platform/models/box-lifecycle/Box.tla) (owned by the Hosted Naive platform view) | A box's lifecycle from founding to deletion. | `Box-anysender.cfg`, `Box-nograce.cfg`, `Box-oldexport.cfg`. |
| [box-history](../D13-hosted-platform/models/box-history/README.md) (owned by the Hosted Naive platform view) | Checkpoints and corrections append, never rewrite. | `Checkpoints-noreceipt.cfg`, `Bitemporal-inplace.cfg`. |

Messages between boxes have no model yet (part 13).

## 9. Quality

| Quality | Target | Measured by |
|---|---|---|
| Integrity | No line on a box that its own door did not admit. | box-branches holds; the hash chain verifies on load. |
| Reproducibility | The same timeline at the same pin replays to the same graph, node for node. | Replay at load (not built as a check). |
| Isolation | No act in one box writes into another. | EE-389 needs judgment; a check is not built. |
| Portability | A box exports whole and loads on any deployment at its pin. | The export in [D13 part 4](../D13-hosted-platform/README.md#4-export-close-and-delete). |

## 10. Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): this is the context view of the master design.
- IDEF0 (FIPS 183): the box is the A-0 IDEF0 box, and the Naive platform is a mechanism under it.
- [Event sourcing](ref:fowler-2005-event-sourcing): the box is kept as its history of events.
- The outside standards for each part of the timeline are named in EE-384 and [D13 part 11](../D13-hosted-platform/README.md#11-how-a-box-keeps-its-history-ee-384).

## 11. Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-383 | A box is a digital twin of one organization that also serves as its system of record, kept by event sourcing. | needs judgment |
| EE-385 | One line per box; sandboxes never merge. | bug path `Branches-merge.cfg` |
| EE-387 | Three entry classes; only an act decides. | needs judgment |
| EE-389 | One box per organization; only messages travel between boxes. | needs judgment |
| EE-390 | Each record type is of record or mirrored. | needs judgment |

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | A box moves to a new Naive platform version only when a person moves its pin, and old lines are read through upcasters, never rewritten (EE-391, model [box-upcasters](../B1-levels-0-to-6/models/box-upcasters/README.md)). |
| 2 | answered | The door reads the box's policy as it is at the moment of each act, so a sandbox result is re-signed under today's keys and rules ([7.3](#73-a-scenario-becomes-an-act)). |
| 3 | answered | A box starts only by a founding act or a signed folder import (EE-398, [D13 part 10](../D13-hosted-platform/README.md#10-provisioning-from-a-business-folder-and-the-box-kind)); it cannot start itself. |
| 4 | answered | A missing input fails as a request that rises to the owner ([B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | Drafts stay held off the line until a person accepts them ([`heldDraft`](../../../packages/naive/src/router/gate-hooks.ts), [B12 part 3.1](../B12-authority-and-threat-model/README.md#521-three-entry-classes-ee-387)); nothing waits inside the box itself. |
| 6 | answered | An act is admitted once by its act id ([B12 part 3](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)). |
| 7 | open | A wrong line is corrected by a new line (EE-384); a mirrored record that disagrees with its outside source raises a reconciliation item for a person, and that item is not built (EE-390). |
| 8 | answered | Per-box limits and cost in [D13 part 5](../D13-hosted-platform/README.md#5-limits-and-cost). |
| 9 | answered | Only snapshots, sends and messages leave, each after a person's act ([7.1](#71-an-investors-question-reaches-finance-and-the-answer-goes-back-out)). |
| 10 | answered | One door per box puts every act in one order ([D13 part 1](../D13-hosted-platform/README.md#1-tenancy-every-row-carries-its-box-pstack-architect)). |
| 11 | answered | Close, export and delete in [D13 part 4](../D13-hosted-platform/README.md#4-export-close-and-delete); erasing one person by key deletion (EE-386). |
| 12 | answered | A person's signed act decides (EE-387), or Naive within a limit the business set (EE-542); who may act is the permission kind in [B12](../B12-authority-and-threat-model/README.md). |

## 13. Open work

- Messages between boxes: a model of two doors (sender's act, receiver admits an observation, refusal from an unknown sender) before any build. Not built; owner F-master; filed as request R1 in the authority view.
- A sandbox copy of a whole box (EE-385). Not built; filed as request R1 in the Hosted Naive platform view.
- The of-record or mirrored role on every record type, and the reconciliation item (EE-390). Not built; filed as request R1 in the ownership view.
- A replay check that the same timeline at the same pin gives the same graph. Not built.

## Folded out of this view
- The first diagram of section 1 part 3 (router and modules drawn inside the venture) is dropped: amendment 3.2 moved the router (door) and all code to the Naive platform; the 3.2 diagram is the current one.
- Amendment 3.2's list "Changes this makes to the rest of this section" is applied here (zones in 2.1, door, no code in the box) and dropped.
- "Each record type has exactly one writing module (the one-writer rule)" is replaced by T5 and T8 as confirmed (one owner per record type, the lowest common ancestor of its writers, never below level 2; any step of the owner may write).
- The level list is replaced by a link to [B1](../B1-levels-0-to-6/README.md).
- Amendment 3.1 part 3 said procedure (Effect workflows) is inside the box; 3.2 superseded it. The wording now says procedure is Naive platform code; Effect names live in [D1](../D1-the-levels-in-effect/README.md).
- Torian's card 2026-12-17 09:17Z (EE-385): one line per box, sandboxes never merge; added as section 4.
- Torian's card 2026-12-17 09:17Z (EE-389): one box per organization; added as section 2.5.
- Every "platform" now names the Naive platform (option B, 03:46Z).
- Runtime view: the router and timeline are split into the door (Naive platform) and the timeline (box); the "handoff" is the B8 request rising to the lowest common ancestor (R4, confirmed 04:32Z).
- Section 1 part 11 (open questions) is dropped: all three were decided; the "element" and "box" terms move to [A2](../A2-terms/README.md), the step as level 6 is in [B1](../B1-levels-0-to-6/README.md), relationships are [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md).
- (confirmed by Torian 04:43Z) Capability manifests: amendment 3.3 places them in Naive's own box; Torian confirmed at 04:32Z they belong to the Naive platform. Read here as data in Naive's own box, read by the Naive platform.
- 2026-12-17 (EE-406): rewritten to the 13 sections. Goal moved into Stakeholders and concerns; parts 2 and 4 into the White box (5.1 to 5.7); the three runtime views into section 7.

