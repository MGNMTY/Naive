# Master design, section 1: the box

> MOVED 2026-12-15: this section's pieces now live in [A1](views/A1-the-box-and-its-zones.md), [B1](views/B1-levels-0-to-6.md), [B3](views/B3-theorems-t1-to-t8.md), [B4](views/B4-output-types-and-derivation.md), [B5](views/B5-needs-amendments-and-the-membership-test.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [plans](outside-the-design/plans.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only, for Torian's review. Nothing here is built unless a line says so.
Date: 2026-12-14. Repository state read: tchjhnsn/naive main at 24c0caa.

## 1. Goal

Say once, in a form code can check, what Naive is: one venture as a box, the modules inside it, the store inside it, and everything outside it.
Every later section (relationships, the element contract of each function, the scaffold fold) is written against this section.

## 2. Two shapes considered (pstack architect)

Systems this touches: the element graph (`engine/element-graph.ts`), APQC's tree (`functions/pcf.json`), the workflow schema (`process`, step `activity`), `check-pcf-coverage.ts`, the graph machine and the one timeline (`platform/graph/`), the router, people and parties, signed identity, the hidden layout.

| | Shape A: everything through the root | Shape B: tunnel to the lowest common ancestor |
|---|---|---|
| Rule | Every arrow between two boxes goes up to level 0 and back down | An arrow rises only to the lowest box that holds both ends, then descends (IDEF0 tunnelling, IEEE 1320.1) |
| A task talking to its sibling task | Goes through the venture | Stays inside its activity |
| Who owns routing | The venture, for every message | Each parent, for its own diagram |
| Whole venture learns | Yes | Yes, because every write already lands on the one timeline at the root |
| Cost | The venture is a bottleneck; noise at the top | No extra hops |

Picked: **B**. Each piece of state has one owner (the box whose diagram holds the arrow), there is one way to cross a boundary, and a box needs to know only its parent's boundary.

## 3. The box and the three zones

```mermaid
flowchart LR
  subgraph OUT[Outside]
    P[People: founders, investors, customers, staff]
    S[Outside systems: models, banks, tools, the legal company]
    PUB[Published artifacts]
  end
  subgraph V[Level 0: the venture]
    R[The one door: router]
    subgraph M[Zone 1: modules]
      F1[Function 1 .. Function 13]
    end
    ST[(Zone 2: the store and the one timeline)]
  end
  P -- signed acts --> R
  S -- inputs through ports --> R
  R --> ST
  F1 <-- reads and writes through the router --> R
  ST -- publication policy and a person's decision --> PUB
```

1. **Modules.** Every level below the venture: functions, process groups, processes, activities, tasks and steps. Code only. Sandboxed.
2. **The store.** Every record and artifact, at the venture level, on one timeline. Location is shared; ownership is not: each record type has exactly one writing module (the one-writer rule).
3. **Outside.** People, outside systems (models, banks, tools), the legal company and its signed contracts, and the small published subset of the store.

People are never inside the box. Inside, a person exists only as:
- a pointer (`people/people.json`, the party record: names only, no contact details; built),
- a channel to reach them (a connection; built),
- a role they fill (a role is a class inside the box; a person or a digital worker is an instance; built).

A person's input enters only as a signed act through the router and becomes an event, then a record (signed identity; built). People author controls from outside; the controls live inside as code. A control with no signed act behind it has no standing.

A digital worker is split: its definition (role, record, keys, program) is inside; the model that runs it is outside, reached through the model port.

### 3.1 Amendment (decided 2026-12-14, Torian "Yes"): what is inside the box

Whatever performs the work (an IDEF0 mechanism) is outside the box: people, models, calendars, email servers, banks, the machines code runs on. Everything versioned is inside, in four parts:

1. Knowledge: the records, which say what is true.
2. Institution: controls, decision rights, permissions, gates and obligations, which say what may and must happen (the institutional layer, above the knowledge layer).
3. Procedure: Effect workflows, node kinds and their statecharts, the router and solvers, which say what happens next. Code inside decides.
4. Mechanism contracts: roles, worker definitions and connections (a pointer to an outside system, never its contents), which say which outside thing may act, how, and within what limits.

So the venture is knowledge plus institution plus procedure, written in code. It is not only the knowledge layer.

Test: if swapping something for another vendor changes nothing inside except a connection, it is a mechanism and lives outside. If changing it changes what the business is or does, it lives inside.

### 3.2 Amendment (decided 2026-12-14 10:21Z, Torian "let's go with your recommendation"): the box, the platform and the harnesses

This amendment supersedes part of 3.1. Under 3.1, procedure (the Effect workflows, node kinds, statecharts and router) sat inside the box. It now moves to the platform. The 06:29Z decision says all code is ours and a business supplies only data, and the two cannot both hold.

**The box** is one business, and all of it is data:
- its records (knowledge);
- its timeline of every act;
- its institution as data: roles, delegation, decision rights, permission records, thresholds, keys and connections;
- the platform version it runs under, a pin.

The business owns its box and can export it whole. A box changes only by signed acts through a door.

**The platform** is everything that holds for every business. It is the interpreter of boxes, in three parts:
1. **Laws.** Record type modules, node kinds and their statecharts, workflows and solvers. This is all of Naive's code.
2. **Engine.** The router door, the gate, the machine's `step`, the timeline writer, propagation and signature checks.
3. **Services it binds to.** Storage, the clock, durable execution, the model port, key storage and sandboxes.

The platform changes only by pull requests to Naive, shipped as versions. A box moves to a new version only when a person moves its pin, through a migration. The hosted runtime is one deployment of the platform holding many boxes, and a laptop is another deployment of the same platform. In IDEF0 terms, the platform is a mechanism arrow under the A-0 box, so it sits outside the box, as 3.1 places every mechanism.

**Rule:** a fact about this business is in the box, and a rule for every business is in the platform. A business's settings may tighten a platform rule, never loosen it, and never add code.

**The store** is split along the same line. Its content (records, blobs, the timeline) is the box. The storage service and the timeline writer are the platform.

**The door** belongs to the platform, but what it lets through belongs to the box:
- the mechanism (router, gate, `step`, signature checks) is platform code and runs the same for every business;
- the policy (who may act, roles, delegation, active keys, thresholds) is box data, read on every act.

A box at rest has no door. That is why its timeline is hash-chained and its acts are signed: the proof travels with the box, so any platform that loads it can check that nothing entered without passing a door.

**Harnesses** are neither person nor business. They are adapters at the boundary: Claude Code, Codex, Cursor, the CLI, the MCP server and the web app of section 5. A harness does two jobs:
- it carries a person's signed acts in;
- it runs agent work, a model drafting as a role, whose output arrives as a proposed write.

Either way, it enters only through the door. A harness is outside the box and outside the platform. The platform offers it the door through its ports (CLI, MCP, HTTP).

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
  subgraph PLAT[Platform: one deployment, hosted or laptop]
    D{Door: router, gate, step, signatures}
    LAW[Laws: record types, kinds, workflows]
    SVC[Services: storage, clock, durable runs, model port, keys]
    subgraph BOX[The box: one business, all data]
      REC[(Records and blobs)]
      TL[(Timeline)]
      POL[Policy: roles, delegation, keys, thresholds, connections]
      PIN[Platform version pin]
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

Changes this makes to the rest of this section:
- In the section 3 diagram, the router is drawn inside the venture. It is the platform's door, and the venture holds only the policy it reads.
- Zone 1 ("modules") is platform code. The box holds no code; it holds the pin naming which version of that code it runs under.
- Part 4 of 3.1 (mechanism contracts: roles, worker definitions, connections) stays in the box, as data.
- A business holds no record types or workflows of its own: the 06:32Z decision makes a new derivation a PR to Naive and an ad hoc question a saved view (data). So no code ever enters the box.

### 3.3 Amendment (decided 2026-12-14 12:18Z): machine and graph state; Naive runs on Naive

- The graph has two parts. **The machine** is platform code: `machine.ts`, every kind's table, `step`, `replay` and propagation. It holds no business's data. **The graph's state** (which nodes exist, their states and their edges) is never stored. It is worked out by replaying one box's timeline through the machine.
- A business that leaves takes its graph as data: records, timeline and its platform version pin. Any platform at that version replays the same nodes in the same states. A box with no platform is a complete, signed history that nothing is running.
- Facts that belong to no customer live in **Naive's own box**. Examples are harness and system capability manifests, provider actions and the platform versions that exist. They are moved by the same machine and kinds, and owned by Naive's IT function. Other businesses read them as Naive's published records. There is one machine and one kind of graph, and no second "platform graph".

## 4. Levels

| Level | Name | Source | Leaf rule |
|---|---|---|---|
| 0 | Venture | IDEF0 context diagram (A-0) | One per venture |
| 1 | Function (APQC category) | APQC PCF 8.0 | 13 |
| 2 | Process group | APQC | |
| 3 | Process | APQC | |
| 4 | Activity | APQC, or Naive's own after the membership test | |
| 5 | Task | APQC, or Naive's own after the membership test | |
| 6 | Step | Naive | One act on one node by one engine (code, judge, generate, person). Decomposition stops here |

APQC names and definitions stay word for word as the reference (`check-pcf` holds them). Naive extends activities and tasks before it adds a process, and never adds an element without passing the membership test (section 7).

## 5. Types (sketch)

```ts
type Level = 0 | 1 | 2 | 3 | 4 | 5 | 6
type Origin = { apqc: number; text: string } | { naive: `EE-${number}` }

interface ParsedDefinition {
  verb: VerbId                    // from a fixed verb list; "integrate", "map", "communicate"
  head: NounId                    // an ontology noun; the only noun that counts for membership
  modifiers: readonly Modifier[]  // adjectives and noun adjuncts; never count for membership
  objects: readonly NounId[]
  origin: Origin
  confirmedBy: PersonId           // a model drafts the parse, a person confirms it
}

type Endpoint =
  | { box: ElementId }            // a child box inside the same diagram
  | { boundary: ElementId }       // the edge of the parent box that holds this diagram
  | { outside: OutsideId }        // only at level 0

interface Arrow {
  kind: "input" | "control" | "output" | "mechanism"
  noun: NounId
  recordType?: RecordTypeId       // the key for membership; a noun alone only proposes candidates
  state?: StateName               // the state the output moves its node to
  from: Endpoint
  to: Endpoint
}

interface Box {
  id: ElementId
  level: Level
  parent: ElementId | null
  definition: ParsedDefinition
  icom: { inputs: Arrow[]; controls: Arrow[]; outputs: Arrow[]; mechanisms: Arrow[] }
  children: readonly ElementId[]
}
```

Graph edges, on Effect's `Graph`: input = reads, control = governed-by, output = writes, mechanism = performed-by.

## 6. Rules, stated as theorems to prove

- **T1 Sandbox.** Every arrow joins two boxes of one diagram, or a box and its parent's boundary. No edge joins boxes that are not siblings.
- **T2 Tunnel.** A connection from box a to box b in different parents is a chain: up from a through each boundary to the lowest common ancestor, then down to b, with a matching boundary arrow at every level crossed.
- **T3 Coverage, by structural induction.** A box's outputs are the child outputs that cross its boundary. Every child input comes from a sibling's output, from the parent's boundary, or, at level 0 only, from outside. Proved for leaves, it holds for the tree.
- **T4 Controls inherit.** A child carries every control of its parent; it may add or tighten, never drop or loosen.
- **T5 One owner** (amended 2026-12-14, Torian). Each record type has exactly one owner, the element that T8 places it in (the venture, a function or a process group; amended 13:28Z: the lowest common ancestor, never below level 2); any step under the owner may write it, and no other element may. (Was: each record type is the output of exactly one step.)

**T8 Placement** (added 2026-12-14, Torian). The owner of a record type is the lowest common ancestor of the elements that write it (reads never count). When every writer sits in one process group it is that process group (never deeper, decided 13:28Z), under one function it is that function; across functions it splits on a discriminator or, when instances are shared, belongs to the venture; with no writer it has no owner. T5 follows from T8. Proved in [models/placement/Placement.lean](models/placement/Placement.lean); see section 12.

Correction (Torian, 2026-12-14 05:49Z): signing is a mechanism outside the box, and the signed document lives inside it.
- **T6 Membership.** A child is admitted only when `belongs(child, parent)` holds (section 7).
- **T7 Outside.** Every arrow from outside enters at the level 0 boundary; an arrow from a person is a signed act through the router.

T1 to T6 are structural: a generator writes the tree as Lean cases and `lake build` checks them, the way `Subphases.lean` and `ElementCases.lean` work today. No lifecycle is added in this section, so no TLA+ model is needed; the relationship kind in section 2 gets one.

## 7. Membership test

`belongs(child, parent)` holds when all five hold:
1. **Noun.** The child's head noun is the parent's head noun or narrower in the ontology (shareholder under investor under stakeholder). Code.
2. **Verb.** The child's verb is a part of the parent's verb, from the fixed verb list ("build relationships" = identify, qualify, engage, commit, maintain). Code.
3. **Output.** The child's outputs fit inside the parent's outputs. Code.
4. **Definition.** The child does not contradict the parent's APQC definition. Meaning, so the judge answers and a line in code decides.
5. **Best fit.** No other parent passes 1 to 3 more narrowly. Code.

Finding a function for something starts from its record type and a writes edge, never from a noun: a noun only proposes candidates, and a reads edge never counts.

## 8. Runtime view: an investor's question reaches Finance and the answer goes back out

Trigger: the founder closes a first meeting with an investor. Actors: the founder and the investor (outside), the External relationships module, the venture boundary (router, timeline), the Finance module, the judge. Everything inside runs where the venture runs (laptop or hosted).

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
    participant In as Investor
  end
  box Venture
    participant R as Router and timeline (level 0)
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
  R->>Fi: routed to the owner of the forecast record type
  Note over R,Fi: handoff: open (handoff built; routing by owner not built)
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

## 10. Next: the 5-step pass

Run against today's code and docs, measured against this section:
1. Question each requirement in sections 3 to 7.
2. Delete what this section makes unnecessary (candidates: direct cross-function feeds, duplicated lifecycles, workflows whose only output is another function's fact).
3. Simplify what remains to the box, the zones and the levels.
4. Accelerate: the order to build it in.
5. Automate: the checks (T1 to T7) as generators and Lean cases, each with an exceptions list that may only shrink.

## 11. Open questions for Torian

1. Decided 2026-12-14 (Torian): the step is level 6.
2. Decided 2026-12-14 (Torian): "element" everywhere; "box" only when describing an IDEF0 diagram.
3. Decided 2026-12-14 (Torian): relationships and stakeholder profiles are section 2.
