# B15 Programs: what one action sets off

Up: [B15 Programs](README.md)

State: design, built in part: the query for a program starting or a record written ([`setsOff`](../../../packages/naive/src/engine/action-effects.ts)) and the loop check of part 4 rule 1 ([`unionCycles`](../../../packages/naive/src/checks/check-programs.ts)). Torian asked for it on 2026-12-21 and agreed the shape the same day ([EE-484](../../decisions/EE-484.json)).

This page adds one query and four checks to the trigger rules of [the run lifecycle, 8.3](run-lifecycle.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles). It adds no node kind, no record type and no stored fact.

## 1. The question

A person or a builder names one action, and the query answers from the graph and the store, before anything runs. It writes nothing.

### 1.1 What counts as an action

| Action | Example |
|---|---|
| A program starts | Strategy process 1.1.1 is started |
| A record of one type is written, changed or retired | a competitor record is written |
| A person signs a decision | the founder approves the publication policy |
| A schedule fires | the monthly review comes due |
| An event arrives from outside | a bank reports a payment |
| A function is switched on | the business turns on Service delivery |
| A definition changes | a program, an element or a record type is edited by pull request |

### 1.2 What the query answers, by aspect

Torian's first questions were seeds. The list below is the gap pass over them: who, what, when, where, why and how, then the twelve lifecycle questions ([EE-341](../../decisions/EE-341.json)), grouped by the eight aspects so that none is skipped. The last column says where each answer comes from today: built (code on main answers it), designed (a view decides it, no code), or new (this page adds it).

| # | Aspect | The query answers | Today |
|---|---|---|---|
| 1 | Behavior | What starts: every program, and by which cause (part 2) | new |
| 2 | Behavior | How much: runs, depth of the longest chain, width of the widest step, and instances when a program runs once per subject (one per customer is fan-out too) | new |
| 3 | Behavior | Where each path stops: a person step, a schedule, or nothing left to start | new |
| 4 | Behavior | Loops: a path that comes back to a program already on it | new |
| 5 | Behavior | Races: two started programs that write the same record, and runs already in flight on the same subject | designed: one claim per run ([8.11](run-lifecycle.md#811-the-runs-node-kinds-and-their-models)); new for the query |
| 6 | Behavior | Timers it sets: deadlines, reminders and schedules, and the earliest it can finish | designed ([8.5](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step)) |
| 7 | Behavior | If it fails half way: what is left, what retries, and that the same action twice starts nothing new | designed: the key is process and subject |
| 8 | Structure | Where the records go: each record type written, its owner by the placement rule and its place | built for owners ([the placement check](../B3-theorems-t1-to-t8/README.md)); new for the query |
| 9 | Structure | Which fields are written, new record or overwrite, and whether a value a person confirmed would be touched (never allowed) | designed ([8.2](run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from)) |
| 10 | Structure | What it needs first: missing inputs, locked routes, whether it can start at all | built: the prerequisites lock ([EE-217](../../decisions/EE-217.json)) |
| 11 | Structure | What it unlocks besides documents: programs waiting on it, phase exit criteria, checkpoints | built for routes ([EE-305](../../decisions/EE-305.json)); new for the query |
| 12 | Structure | Element states that change, here and downstream | built ([EE-190](../../decisions/EE-190.json)) |
| 13 | Derivation | Documents moved: each document kind with a section that reads a written record, sections filled before and after | new |
| 14 | Derivation | Documents completed: each document kind whose last missing section the action fills | new |
| 15 | Derivation | What goes stale: derived records, documents already approved, decisions ranked on the old facts | designed (8.2; [the Decisions view](../B6-decisions/README.md)) |
| 16 | Authority | Who may take the action, and what will be held at the gate for a person | built: the door and the gate |
| 17 | Authority | Who it lands on: every person step on the paths, the role, who holds it today, the deadline and the delegate, and how many cards one action puts before one person | designed (8.5) |
| 18 | Authority | Open decisions it touches and decision cards it raises | designed (the Decisions view) |
| 19 | Effects | Everything that leaves the box and cannot be undone: messages sent, things published, outside calls, payments | designed: a send holds for a person ([grammar and packs](grammar-and-packs.md)) |
| 20 | Effects | Money and model cost, against the budget it draws on | designed ([the levels in Effect view](../D1-the-levels-in-effect/README.md)) |
| 21 | Effects | Who can see the new records, and whether anything becomes public | built for document audiences; new for the query |
| 22 | Purpose | Which signed goals, measures and bets it moves; an action that moves none is flagged | new |
| 23 | Purpose | Not doing it: what stays locked and what goes overdue | built in part: due and skipped work ([EE-182](../../decisions/EE-182.json), [EE-213](../../decisions/EE-213.json)) |
| 24 | Purpose | The reverse: to complete this document or reach this state, which actions are needed, shortest path first | new |
| 25 | Observation | What the query cannot see: unwritten programs and owed inputs, said in the answer itself | new |
| 26 | Observation | Afterwards: what it predicted against what the timeline shows happened; a difference is a finding | new |

The same query, asked for every element at once, gives each element its emphasis (part 5). Question 24 is the other half of the ranking: emphasis says what an element would move, and the reverse says what a target needs.

### 1.3 The twelve gap questions, for the query itself

The query is a read with no lifecycle of its own, so each row is answered by a question above or is not applicable.

| # | State | Answer |
|---|---|---|
| 1 | answered | A definition change is itself an action (1.1), and the answer is computed from the definitions as they are at the read. |
| 2 | answered | Nothing is stored, so nothing it read can go stale; question 15 lists what the action makes stale. |
| 3 | answered | A person or the ranking asks; the query starts nothing. |
| 4 | answered | Questions 10 and 25: missing inputs are listed, and what cannot be seen is said. |
| 5 | answered | Question 17 lists each wait on a person with its deadline and delegate. |
| 6 | answered | Question 7; and asking twice gives the same answer (AE-5). |
| 7 | answered | Question 26 compares the prediction with the timeline. |
| 8 | answered | Question 20 for the action; the query's own cost is one graph walk, bounded by the cap of part 4. |
| 9 | answered | Question 19. |
| 10 | answered | Question 5. |
| 11 | answered | Question 7. |
| 12 | answered | Question 16. |

## 2. Three causes start a program

| Cause | Edge it is read from | Designed in |
|---|---|---|
| Record state: program B listens for a record that program A writes | A writes a record type, B listens for it | [run lifecycle 8.3](run-lifecycle.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles) |
| Request: program B needs a record that does not exist, so the owner's program C is asked | B reads a record type, C writes it | [the inputs view](../B8-inputs-import-fail-request/README.md) |
| Stale re-run: program A computed from a record that program C then rewrites | A reads a record type, C writes it, A has run | [run lifecycle 8.2](run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from) |

Each cause has its own loop rule: the trigger cycle check of 8.3, the requirement cycle check of the inputs view, and the derived pass of the machine. None of them covers a loop that crosses two causes. Part 4 rule 1 closes that.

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

1. **One loop check over the three causes together.** The union of the three kinds of edge has no cycle. A person step or a schedule on the path counts as a break, as in 8.3. Built: `check-programs` fails on each loop and prints the programs around it with the kind and the record type of every edge (`unionProblems` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts)). The edges are the table of part 2, from the same two rules the query uses (`causeEdges` in [`action-effects.ts`](../../../packages/naive/src/engine/action-effects.ts)). What counts:
   - A program with a person step sends no edge, and a program that starts only on a schedule gets none.
   - A program's own write starts nothing, as in 8.3.
   - One read is a request or a stale re-run, never both: the record is missing and asked for, or there and rewritten. So a program that reads what another writes is no loop by itself, as in `ae-line.cfg`, where b asks c and no edge runs back. The build took this reading from the causes in part 2; without it every read between two programs would be refused.
   - Whether a record exists and which programs have run is not in the programs as written, so every read counts as an edge both ways.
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

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). AE-1 is bound.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AE-1 | If the union of record-state, request and stale edges over the programs has a cycle with no person step or schedule on it, then the pull request fails. | code predicate, model invariant `RunsBounded` | `unionCycles` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts), tested by [`check-programs-union-test.ts`](../../../packages/naive/src/checks/check-programs-union-test.ts); [`ae-design.cfg`](models/action-effects/ae-design.cfg) |
| AE-2 | If one action starts more runs than the cap and is not on the exceptions list, then the pull request fails. | code predicate | `none: not built` |
| AE-3 | If two programs one action starts write the same record type with no declared order and no distinct keys, then the pull request fails. | code predicate | `none: not built` |
| AE-4 | If a write fills a document kind's last empty section, then its node gets exactly one completion event. | model invariant `AssembledOnce`, `AssembledMeansComplete` | `none: not built` |
| AE-5 | If the query is asked twice on the same graph and store, then it gives the same answer, and it writes nothing. | code predicate | `none: not built` |
| AE-6 | If an element's emphasis is read, then it is computed from the graph at that read and no stored value is used. | code predicate | `none: not built` |
| AE-7 | If the query answers, then every question of 1.2 is in the answer, either with its value or as not answered with the reason; none is left out silently. | code predicate | `none: not built` |
| AE-8 | If an action has run, then its prediction is compared with the timeline, and each difference is listed as a finding. | code predicate | `none: not built` |
| AE-9 | If the graph holds unwritten programs or owed inputs on a path, then the answer says so and is marked incomplete. | code predicate | `none: not built` |

## 9. Open builds, in order

1. The query on today's edges: questions 1 to 5, 8, 13, 14 and 25, for a program starting or a record written.
2. The answers main already computes, joined in: questions 10, 11, 12, 16 and 23.
3. The union loop check (AE-1). Built (`union-loop-check`), on the typed triggers of 8.3. A request edge runs to every program that writes the record type, as in the query, because the door does not resolve a request's owner yet.
4. The fan-out cap and the unordered writers check (AE-2, AE-3).
5. The document completion event on the document node (AE-4).
6. Emphasis, the reverse question and the ranking's read of them (questions 22 and 24, AE-6).
7. The remaining action kinds of 1.1, then the questions that wait on designed builds: 6, 7, 9, 15, 17, 18, 19, 20 and 21.
8. Prediction against the timeline (question 26, AE-8).

Findings from main that these builds meet. Only one of 363 programs has written steps, so the query answers "nothing starts" for almost every action until programs are written. A document section names its source as a path pattern in a string, which the rule that every reference is an import ([EE-483](../../decisions/EE-483.json)) does not yet reach.

The loop check met a third. It counts an edge whether or not the record exists, as the model does, so it refuses three programs with no person step or schedule when c feeds both a and b and a's write starts b. At run time that path ends, because the record b asked for exists the second time round. No shipped program is refused: the only one with written steps, 1.1.1, has a person step. Whether such a set stays refused is for a person to decide.
