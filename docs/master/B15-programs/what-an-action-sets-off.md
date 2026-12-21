# B15 Programs: what one action sets off

Up: [B15 Programs](README.md)

State: design. Nothing on this page is built. Torian asked for it on 2026-12-21 and agreed the shape the same day ([EE-484](../../decisions/EE-484.json)).

This page adds one query and four checks to the trigger rules of [the run lifecycle, 8.3](run-lifecycle.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles). It adds no node kind, no record type and no stored fact.

## 1. The question

A person or a builder names one action: a record of one type is written, or one program starts. The query answers, from the graph alone and before anything runs:

1. **What starts.** Every program the action starts, and by which cause (part 2).
2. **How much.** The number of runs, the depth of the longest chain and the width of the widest step.
3. **Where it stops.** Each path ends at a person step, at a schedule, or because nothing is left to start.
4. **Loops.** Whether any path comes back to a program already on it.
5. **Races.** Whether two of the started programs write the same record.
6. **Where the records go.** Each record type the started programs write, its owner by the placement rule of [the theorems view](../B3-theorems-t1-to-t8/README.md) and its place.
7. **Documents moved.** Each document kind with a section that reads one of those record types, and how many of its sections are filled before and after.
8. **Documents completed.** Each document kind whose last missing section the action fills.

The same query, asked for every element at once, gives each element its emphasis (part 5).

## 2. Three causes start a program

| Cause | Edge it is read from | Designed in |
|---|---|---|
| Record state: program B listens for a record that program A writes | A writes a record type, B listens for it | [run lifecycle 8.3](run-lifecycle.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles) |
| Request: program B needs a record that does not exist, so the owner's program C is asked | B reads a record type, C writes it | [the inputs view](../B8-inputs-import-fail-request/README.md) |
| Stale re-run: program A computed from a record that program C then rewrites | A reads a record type, C writes it, A has run | [run lifecycle 8.2](run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from) |

Each cause has its own loop rule today: the trigger cycle check of 8.3, the requirement cycle check of the inputs view, and the derived pass of the machine. No rule covers a loop that crosses two causes. Part 4 rule 1 closes that.

## 3. Shape

Two shapes were sketched (pstack architect).

- A: each program declares what it sets off, and a check compares the declaration with the graph.
- B: one pure function computes the answer from the edges programs already declare: writes, reads and listens on [the element graph](../../../packages/naive/src/engine/element-graph.ts), and each document section's source in [the document catalog](../../../packages/naive/src/functions/documents.json).

B is chosen. In A the same fact is written twice, once in the edges and once in the declaration. In B each fact has one owner, and a caller needs to know only the action it asks about.

The answer is printed by the `naive effects` command beside the downstream states it prints today ([EE-190](../../decisions/EE-190.json)), and the web app reads the same function.

```mermaid
flowchart LR
  A[One action: a record written, or a program started] --> Q[Pure query over the graph]
  G[Element graph: writes, reads, listens] --> Q
  D[Document catalog: section reads record type] --> Q
  S[Store: which records exist now] --> Q
  Q --> R1[Runs: count, depth, width, stops]
  Q --> R2[Loops and races]
  Q --> R3[Records and their owners]
  Q --> R4[Documents moved and completed]
  R4 --> E[Emphasis per element]
  E --> K[Ranking of what to work on next]
```

## 4. The controls

Each is a check on every pull request, over the programs as written.

1. **One loop check over the three causes together.** The union of the three kinds of edge has no cycle. A person step or a schedule on the path counts as a break, as in 8.3.
2. **A cap on fan-out.** One action starts at most a fixed number of runs. An action over the cap fails unless it is on a list of agreed exceptions, and that list only shrinks. The cap is a number a person sets; 20 is proposed.
3. **No unordered writers of one record.** Two programs that one action starts and that write the same record type fail, unless one is declared to run after the other or they write different keys of a keyed map ([the ownership view](../B7-ownership-and-master-records/README.md)).
4. **A document's completion fires once.** When a write fills the last missing section of a document kind, the document's node gets one completion event, and that event starts assembly ([EE-314](../../decisions/EE-314.json)). A later write to a record the document already had does not fire it again; it makes the assembled version stale, which is the document rungs' own rule.

Rule 3 is structural, so it needs a code predicate and no model. Rules 1, 2 and 4 are modeled in part 6.

## 5. Emphasis

Emphasis is a number per element, computed on every read and never stored, the way the roadmap ranks build items ([the roadmap state view](../D12-roadmap-state/README.md)).

- **Sections it would fill:** the sections of document kinds that read a record type the element writes and that are empty now.
- **Last blocker:** true when some document kind has exactly one empty section and the element writes its record type.

The ranking of what to work on next reads these two values together with what is due and what is locked. An element that is the last blocker of a document is shown first among elements that are otherwise equal. How the ranking weighs emphasis against due dates and goals belongs to [the Decisions view](../B6-decisions/README.md) and is not settled here.

Worked case, from main on 2026-12-21. Strategy process 1.1.1 writes the competitor record type. Five document kinds read it: the competitive analysis (3 of its 7 sections), the business plan, the market analysis, the marketing plan and the sales playbook (1 section each). So starting 1.1.1 moves five documents. No program listens for a competitor record, so the action starts no other run.

## 6. Model

[`ActionEffects.tla`](models/action-effects/ActionEffects.tla): three programs. Program b listens for a's record, c is asked for a record b misses, and in the cross shape a had computed from c's record. A document has two sections, filled by a and b. Checked with TLC 1.7.4 on 2026-12-21.

| Config | Result |
|---|---|
| `ae-design.cfg` (cross shape, union check on) | holds: the set is refused and nothing installs |
| `ae-line.cfg` (no stale edge) | holds: three runs, one completion |
| `ae-separate.cfg` (cross shape, each cause checked alone) | `RunsBounded` breaks in 6 steps: a, b, c, then a again |
| `ae-reassemble.cfg` (completion fires on every write while complete) | `AssembledOnce` breaks in 5 steps: c's write assembles a second time |

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Running: an outside action starts one program
  Running --> Running: a run writes, and its write starts what listens, was asked or is stale
  Running --> Assembling: a write fills the document's last section (once)
  Assembling --> Running: other started programs still pending
  Running --> Quiet: nothing left to start
  Assembling --> Quiet: nothing left to start
  Quiet --> [*]
```

## 7. Runtime view: a founder asks what starting a process will do

1. Trigger: the founder runs the effects command for a process, on their own machine. The command calls the hosted door.
2. The door reads the element graph, the document catalog and which records exist. Program nodes: unchanged. Route of each record type: read only, open or locked as it stands.
3. The query walks the three kinds of edge from the action and returns the runs, the stops, the records with their owners, and the documents moved. Nothing is written.
4. The founder starts the process. Workflow-run: absent to running. Each write goes through the door: record route open, record absent to draft or live.
5. A write fills the last empty section of a document kind. Document node: one completion event; first rung absent to due. Assembly starts.
6. End state: the runs the query listed have finished or wait on a person, the documents it listed show the new section counts, and the founder sees the completed document held for approval.
7. Failure path (`ae-separate.cfg`): three programs form a loop across three causes, and each cause's own check passes. One outside action then runs a, b, c and a again without end. The design refuses it at step 0: the union check fails the pull request that adds the third edge, so the set never installs.
8. Second failure path (`ae-reassemble.cfg`): a later write to a record of a complete document fires assembly again. The design fires only on the move from incomplete to complete.

```mermaid
sequenceDiagram
  box Local
    participant F as Founder
  end
  box Hosted
    participant D as Door
    participant Q as Effects query
    participant P as Program runs
    participant N as Document node
  end
  F->>D: what does starting this process set off
  D->>Q: graph, catalog, existing records
  Q-->>F: runs, stops, records and owners, documents moved
  Note over Q: reads only, nothing written
  F->>D: start the process
  D->>P: run (absent to running)
  P->>D: write record (route open, absent to live)
  alt last empty section filled
    D->>N: completion event, once
    Note over N: first rung absent to due, assembly starts
  else union of causes has a loop (ae-separate.cfg)
    Note over D: refused when the pull request was checked, never installed
  end
  Note over Q,N: not built
```

## 8. Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). No row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AE-1 | If the union of record-state, request and stale edges over the programs has a cycle with no person step or schedule on it, then the pull request fails. | code predicate, model invariant `RunsBounded` | `none: not built` |
| AE-2 | If one action starts more runs than the cap and is not on the exceptions list, then the pull request fails. | code predicate | `none: not built` |
| AE-3 | If two programs one action starts write the same record type with no declared order and no distinct keys, then the pull request fails. | code predicate | `none: not built` |
| AE-4 | If a write fills a document kind's last empty section, then its node gets exactly one completion event. | model invariant `AssembledOnce`, `AssembledMeansComplete` | `none: not built` |
| AE-5 | If the query is asked twice on the same graph and store, then it gives the same answer, and it writes nothing. | code predicate | `none: not built` |
| AE-6 | If an element's emphasis is read, then it is computed from the graph at that read and no stored value is used. | code predicate | `none: not built` |

## 9. Open builds, in order

1. The query and its printout, on today's edges.
2. The union loop check (AE-1), which needs the typed triggers of 8.3 and the request edges of the inputs view's open build.
3. The fan-out cap and the unordered writers check (AE-2, AE-3).
4. The document completion event on the document node (AE-4).
5. Emphasis, and the ranking's read of it (AE-6).

Two findings from main that these builds meet. Only one of 363 programs has written steps, so the query answers "nothing starts" for almost every action until programs are written. A document section names its source as a path pattern in a string, which the rule that every reference is an import ([EE-483](../../decisions/EE-483.json)) does not yet reach.
