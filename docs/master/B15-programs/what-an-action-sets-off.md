# B15 Programs: what one action sets off

Up: [B15 Programs](README.md)

State: design, built in part: the query for a program starting or a record written ([`setsOff`](../../../packages/naive/src/engine/action-effects.ts)), the loop check of part 4 rule 1 ([`unionCycles`](../../../packages/naive/src/checks/check-programs.ts)), and the fan-out cap and the unordered writers check of rules 2 and 3 ([`controlProblems`](../../../packages/naive/src/engine/action-controls.ts)). Torian asked for it on 2026-12-21 and agreed the shape the same day ([EE-484](../../decisions/EE-484.json)).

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
| 2 | Behavior | How much: runs, depth of the longest chain, width of the widest step, and instances when a program runs once per subject (one per customer is fan-out too) | built for runs, depth and width, and for the most runs in any store (part 4 rule 2); new for instances |
| 3 | Behavior | Where each path stops: a person step, a schedule, or nothing left to start | new |
| 4 | Behavior | Loops: a path that comes back to a program already on it | new |
| 5 | Behavior | Races: two started programs that write the same record, and runs already in flight on the same subject | designed: one claim per run ([8.11](run-lifecycle.md#811-the-runs-node-kinds-and-their-models)); built for two started programs (part 4 rule 3) |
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
| 4 | answered | Questions 10 and 25: missing inputs are listed, and what cannot be seen is said. A missing record several programs write starts none of them ([part 2](#whom-a-request-asks), proposed: the views name its owner and not which of the owner's programs answers). |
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
| Request: program B needs a record that does not exist, so the owner's program C is asked | B reads a record type, C is the one program that writes it ([below](#whom-a-request-asks)) | [the inputs view](../B8-inputs-import-fail-request/README.md) |
| Stale re-run: program A computed from a record that program C then rewrites | A reads a record type, C writes it, A has run | [run lifecycle 8.2](run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from) |

Each cause has its own loop rule: the trigger cycle check of 8.3, the requirement cycle check of the inputs view, and the derived pass of the machine. None of them covers a loop that crosses two causes. Part 4 rule 1 closes that.

### Whom a request asks

A missing record raises one request, and the request goes to the record type's owner, not to every program that writes the type ([the inputs view, 4.1](../B8-inputs-import-fail-request/README.md#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z)). The owner is the lowest common ancestor of the writers, raised to the process group ([T8](../B3-theorems-t1-to-t8/README.md#t8-placement-stated)), so it is never a process and never a program. What starts depends on how many programs under it write the type:

| Programs that write the type | Its owner | What the request starts |
|---|---|---|
| one | that program's process group | that program, the only one under the owner that can write the record. The Effect view's worked case asks 1.2.8 for the stakeholder profile this way ([its runtime view](../D2-element-and-record-type-modules-in-effect/README.md)). |
| several | a process group, a function or the business, above all of them | nothing. The request waits at the owner until a person starts one of them, and that is a new action. Proposed on 2026-12-22: the views name the owner and not which of its programs answers, and this reading starts the fewest runs. |
| none | none | nothing. The request becomes a need ([the needs view](../B5-needs-amendments-and-the-membership-test/README.md)). |

The writers are read from the programs as written: what a task writes, and what a program still carries from the workflow it replaced. Built: `askedFor` in [`action-effects.ts`](../../../packages/naive/src/engine/action-effects.ts), for the query and the controls alike, tested by [`request-owner-test.ts`](../../../packages/naive/src/engine/request-owner-test.ts). `ro-every.cfg` of part 6 is the rule before it, which asked every writer.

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
   - The record-state trigger names a state as well as a type. The check reads the type only: joining the state to the rule is not built ([EE-490](../../decisions/EE-490.json)).
   - A trigger may wait for fields instead (`changed`). It is then set off by a write that may change one of those fields and by no other, as when it runs ([`due.ts`](../../../packages/naive/src/engine/due.ts)). A task that only makes new records changes no field, and a type a program only lists names none. A task with no act may change any field. A program whose every trigger on a type waits for fields has said what wakes it, so it has no stale edge for that type either.
   - One read is a request or a stale re-run, never both: the record is missing and asked for, or there and rewritten. So a program that reads what another writes is no loop by itself, and neither is one that reads two record types from one writer (`ae-two.cfg`): a stale record means the writer has run, so the writer is not asked.
   - The write that answers a request makes no program stale on the record that was missing, because nothing had computed from it. So c may feed both a and b one record type while a's write starts b (`ae-feeds.cfg`).
   - Every other path back is refused. When a reads a second record type of c's, c's answer to b can make a stale on it, and a, b, c go round without end (`ae-separate.cfg`). An answer also starts each program that listens for the record, so a path through a listener stays a loop.
   - Whether a record exists and which programs have run is not in the programs as written, so every read counts as an edge both ways.
   - A read of what the program wrote itself is no edge. A task code or a model writes with says it (`own` and `ownRaised` in [`acts.ts`](../../../packages/naive/src/engine/program/acts.ts)) and the runner hands it no other record, nor shows one to the model. An entry guard or an exit check says it with `ofOwn` in [`program.ts`](../../../packages/naive/src/engine/program/program.ts), naming its own process. An exit check that looks whether the records of its own activity stand is the same. It is agreed for every kind of record ([EE-599](../../decisions/EE-599.json)). A program that names its own records by how their ids begin is refused when another program's ids begin the same way, whichever is the longer (`ownNameProblems` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts)). A program that does not say how it names its records is not compared.
2. **A cap on fan-out.** One action starts at most a fixed number of runs. An action over the cap fails unless it is on a list of agreed exceptions, and that list only shrinks. The cap is a number a person sets; 20 is proposed. Built: `check-programs` fails on each action over the cap and prints its runs (`controlProblems` in [`action-controls.ts`](../../../packages/naive/src/engine/action-controls.ts)), and `naive sets-off` prints the number for one action. What counts:
   - An action here is a program starting or a record of one type written, the two the query answers.
   - The runs are the new ones, down the whole chain, the action's own program included: each that listens for a record written, and the one writer a missing record is asked of ([EE-607](../../decisions/EE-607.json)). A program with a person step runs and starts nothing further, and one that starts only on a schedule is not started.
   - A program that only reads a record gets no new run when that record is written: only its triggers start one. A run of it that waits, for that record or on a person, goes on when it is written ([`due.ts`](../../../packages/naive/src/engine/due.ts)). It began before the action, so it is not counted, and neither are the stale edges of rule 1. Not built (owner F-master): ready work that starts by itself ([EE-542](../../decisions/EE-542.json)). The change that builds it counts the readers again.
   - One write counts as one write: it makes a record or changes one, leaves it in one state and gives each field one value. Programs that wait for different ones are not counted together, and the largest set one write starts is the count.
   - A trigger may say which records of a type it waits for, by how their ids begin or by the values their fields hold ([EE-655](../../decisions/EE-655.json)). Only those start the program, in the runner and in this count.
   - Every read counts as asking for a missing record, so no store starts more.
   - A program counts once, because there is one run per process and subject ([8.4](run-lifecycle.md#84-the-other-rules)). A program that runs once per subject counts as one run.
   - The cap and the exceptions are in [`fan-out.json`](../../../packages/naive/src/engine/fan-out.json), with 20 and no exceptions. The file only shrinks: raising the cap or adding an exception needs a decision a person signed. An exception that is no longer over the cap fails until it is taken off.
3. **No unordered writers of one record.** Two programs that one action starts and that write the same record type fail, unless one is declared to run after the other or they write different keys of a keyed map ([the ownership view](../B7-ownership-and-master-records/README.md)). Built: `check-programs` fails on each pair and names the record type and an action that starts both, and `naive sets-off` prints the pairs of one action (`unorderedWriters` in [`action-controls.ts`](../../../packages/naive/src/engine/action-controls.ts)). What counts:
   - A program is declared to run after another when its record-state trigger names a record type the other writes, or when its `requires` names the other or a record type of which only the other can write the first ([EE-217](../../decisions/EE-217.json), [EE-604](../../decisions/EE-604.json)), directly or through programs between. The trigger declares it also when a person acts between the two, because the write wakes the program either way.
   - Every reader is looked at here, unlike in rule 2: two runs that wait for one record both go on when it is written, and may write one record at once.
   - A read declares no order, so a stale re-run and the writer that caused it are a pair.
   - Different keys are read from `owns` on each task that writes the record type. A task that names no keys, and a write carried from an old workflow, writes the whole record.
   - A program counts as writing a type only where one of its tasks writes it ([EE-617](../../decisions/EE-617.json)). A type it only lists is in no pair. From the first task that writes it, the pair fails unless the two are kept apart. What a listed type starts still counts in rules 1 and 2, so a loop is seen before its step is written.
   - Two programs whose every task that writes the type is a create ([work that runs alone](work-that-runs-alone.md)) never write one record: each makes a record of its own, and a create leaves one that is there already as it stands. So any number of programs may raise a request side by side.
   - Two programs whose every write of the type carries an act, and whose acts change no field both do, are no pair, also when one of them makes new records ([EE-608](../../decisions/EE-608.json)). The one that writes second reads again and keeps the other's fields, and a record made while the other changes them is found by [the last look](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step). A field both change, or one write with no act, makes them a pair.
   - A field both change is no pair where in both programs only a person's answer changes it ([EE-618](../../decisions/EE-618.json)): the second question is put again by what stands then ([two questions about one field](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step)). What a yes writes beside the record it is about was not shown to the person as it stands, so it is no such answer. A field a model or code changes in either program makes them a pair.
   - A field both change is no pair either where one program hands the record on to the other ([EE-646](../../decisions/EE-646.json)). Each step says in which states it writes: `while: { field: "status", is: ["proposed"] }`. The steps are held against each other one by one, and two are apart when they share no state. A later program may also take the record over with its first change. That step adds `leaves: ["active"]`, the states it leaves the record in, and none of them may be one the other still writes in. The program runner asks the live record at the write, so a program that read it before the hand-over is refused. A step that names no states is a pair with every step that changes the same field, unless their names keep them apart (below), and so are two later programs in one state. A record that goes back to an earlier state is its first program's again.
   - Two steps whose acts name their records (`ids`) are apart where no name fits both, also when other steps of their programs name none.
   - A step that can't list the names of the records it changes may say which it leaves alone: `notIds: ["committee-"]`. The program runner refuses it those records, and it is apart from a step that changes only them. The agents added this; Torian was not asked about it.
   - The query still names every record type two started programs write (`races`), pair or not.
   - A person's yes may also write records of other types. Each is read by its own act, and not by the act of the record the person was asked about.
   - A program started only after a person acts is not started by the action, so it is in no pair.
4. **A document's completion fires once.** When a write fills the last missing section of a document kind, the document's node gets one completion event, and that event starts assembly ([EE-314](../../decisions/EE-314.json)). A later write to a record the document already had does not fire it again; it makes the assembled version stale, which is the document rungs' own rule.

Not built (owner F-master): holding a program back while the one it requires runs again. The lock on `requires` opens once a meeting has walked the other program and stays open, so on a later action it orders the declaration and not the runs.

Rule 3 is structural, so a code predicate decides it; part 6 also models what it stops. Rules 1, 2 and 4 are modeled in part 6.

### When something changes after the hand-over

A process that handed a record on leaves it alone, also when something the record rests on changes later ([EE-654](../../decisions/EE-654.json)). It asks for a look at it, with a request for a record of the same type.

- **Asking** ([`asksForChange`](../../../packages/naive/src/engine/program/change-after.ts)). Code writes the request and names what changed. A further change is said in the request that is still open. Once that one is settled, the next change gets a request of its own, numbered 2, 3 and on.
- **Answering** (`closesChanges`). The later process does the work and moves the request to `answered`. It closes only a request whose words are the ones it worked from. While the work gave no answer about the record, or the record waits for a person's yes, the request stays open. That is so when the step passed the record over, when a draft was refused, when the model left the record out, and when the judge said nothing. A run for one record leaves a request about another to that one's run. A step that code works out looks at all the records of its run. A request that came while the work was under way stays open too, and the next run takes it. It starts when a change is asked for (`changeAsked`), and again when the open request says a further change (`changeSaidAgain`).
- **No later process** (`ownerLooks`). The process that asks puts the request to a person, for the record's owner to answer, and their yes closes it. A later process that never looks at what changed is no process that can answer, so a person is asked there too.
- **Many processes, one type.** Several processes make decisions or projects. Each side then names its own records by how their ids begin (`ids`), and each closes for its own.
- **Check.** A pull request fails when a program asks for changes to records and nobody closes such requests, or more than one process does without each naming its own records by id. The step that did the work has to change the record itself.

Model [change-after](models/change-after/README.md): `ca-design.cfg` holds, and its page walks one change from start to end.

## 5. Emphasis

Emphasis is a number per element, computed on every read and never stored, the way the roadmap ranks build items ([the roadmap state view](../D12-roadmap-state/README.md)).

- **Sections it would fill:** the sections of document kinds that read a record type the element writes and that are empty now.
- **Last blocker:** true when some document kind has exactly one empty section and the element writes its record type.

The ranking of what to work on next reads these two values together with what is due and what is locked. An element that is the last blocker of a document is shown first among elements that are otherwise equal. How the ranking weighs emphasis against due dates and goals belongs to [the Decisions view](../B6-decisions/README.md) and is not settled here.

Worked case, from main on 2026-12-21. Strategy process 1.1.1 writes the competitor record type. Five document kinds read it: the competitive analysis (3 of its 7 sections), the business plan, the market analysis, the marketing plan and the sales playbook (1 section each). So starting 1.1.1 moves five documents. No program listens for a competitor record, so the action starts no other run.

## 6. Model

[`ActionEffects.tla`](models/action-effects/ActionEffects.tla): three programs over a store. A program runs once for one subject, a record is a type and the subject it is about, and a program that misses a record waits while its writer is asked. b listens for a's record and reads one c writes. Each run of a writes about a new subject. c writes a second record that all subjects share. What a reads makes the shape: nothing (line), the same record type as b (feeds), or c's shared record (cross). In the shape two, a and b each read both of c's. A document has two sections, filled by a and b. Each config starts from an empty store and from one where every program has run once. Checked with TLC 1.7.4 on 2026-12-21, with a bound of five runs.

| Config | Result |
|---|---|
| `ae-design.cfg` (cross shape, union check on) | holds: the set is refused and nothing installs |
| `ae-line.cfg` (a reads nothing) | holds, 23 distinct states: at most three runs, one completion |
| `ae-feeds.cfg` (c feeds a and b one record type) | holds, 33 distinct states: the set passes the check and at most five runs start |
| `ae-two.cfg` (two programs each read two record types of c's) | holds, 21 distinct states: the set passes the check |
| `ae-separate.cfg` (cross shape, each cause checked alone) | `RunsBounded` breaks in 8 steps: c, a, b, then c, a, b again for the next subject |
| `ae-strict.cfg` (feeds shape, the rule before EE-490) | `OrdinaryPasses` breaks at the start: the set is refused though its runs end |
| `ae-loose.cfg` (cross shape, no stale edge counted after a request) | `RunsBounded` breaks in 8 steps, as `ae-separate.cfg` does, so the rule stops short of this |
| `ae-reassemble.cfg` (completion fires on every write while complete) | `AssembledOnce` breaks in 3 steps: two writes to a document that was already complete assemble it twice |

[`FanOut.tla`](models/fan-out/FanOut.tla) is the model of rules 2 and 3: an outside action starts a, a program starts its listeners when its run ends, and one declared to run after another waits while that one runs. The cap is three. Checked with TLC 1.7.4 on 2026-12-22.

| Config | Result |
|---|---|
| `fo-design.cfg` (a chain of four programs) | holds: the set is refused and nothing installs |
| `fo-fork.cfg` (a starts b and c, which write one record type) | holds: the set is refused and nothing installs |
| `fo-after.cfg` (c is declared to run after b) | holds, 8 distinct states: the set passes, and b and c never write at once |
| `fo-keys.cfg` (b and c write different keys) | holds, 12 distinct states: the set passes |
| `fo-creates.cfg` (b and c each only make new records) | holds, 12 distinct states: the set passes |
| `fo-listens.cfg` (a chain of three by triggers, all writing one record type) | holds, 8 distinct states: the set passes |
| `fo-direct.cfg` (only what the action's own program starts is counted) | `RunsCapped` breaks in 7 steps: the chain installs, and d is the fourth run |
| `fo-noorder.cfg` (no unordered writers check) | `OneWriter` breaks in 5 steps: b and c write one record at once |

[`RequestOwner.tla`](models/request-owner/RequestOwner.tla) is the model of [whom a request asks](#whom-a-request-asks): a program misses a record, and its request finds the owner. The cap is two runs. Checked with TLC 1.7.4 on 2026-12-22.

| Config | Result |
|---|---|
| `ro-design.cfg` (three programs write the record type) | holds, 11 distinct states: none starts until a person starts one, and the request is met |
| `ro-one.cfg` (one program writes it) | holds, 4 distinct states: that program starts and the request is met |
| `ro-unowned.cfg` (none writes it) | holds, 2 distinct states: the request is a need |
| `ro-every.cfg` (every writer is asked) | `RunsCapped` breaks in 1 step: one missing record starts three programs |
| `ro-race.cfg` (every writer is asked, with a higher cap) | `OneWriter` breaks in 3 steps: two of them write the record at once |
| `ro-silent.cfg` (a request with no single program to answer is dropped) | `NeverSilent` breaks in 1 step: the program waits and nothing says why |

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
7. Failure path (`ae-separate.cfg`): three programs form a loop across three causes, and each cause's own check passes. a's write starts b, b asks c for a record, and c's run rewrites the other record a computed from. One outside action then runs a, b, c and a again without end. The design refuses it at step 0: the union check fails the pull request that adds the third edge, so the set never installs.
8. Second failure path (`ae-reassemble.cfg`): a later write to a record of a complete document fires assembly again. The design fires only on the move from incomplete to complete.
9. Third failure path (`ae-strict.cfg`): a builder opens a pull request where c feeds a and b one record type and a's write starts b. The rule before EE-490 refuses it, though every run ends. The design passes it: b asks c only for a record that is missing, so c's answer makes nothing stale. End state: the set installs.
10. Fourth failure path (`ae-loose.cfg`): a rule that counts no stale edge after a request passes the set of step 7. b asks c, c also rewrites the shared record a computed from, a runs again and starts b for the next subject, without end. The design leaves out only the edge that carries the record asked for, so this set is refused.
11. Fifth failure path (`fo-direct.cfg`): a pull request adds a listener at the end of a chain. A count of what the first program starts directly stays small, and the chain passes the cap one program at a time. The design counts down the whole chain and refuses the pull request.
12. Sixth failure path (`fo-noorder.cfg`): one write starts two programs that both write the same record type. Whichever ends last wins, and nothing says which that is. The design refuses the pair until one is declared to run after the other or each owns different keys.
13. Seventh failure path (`ro-every.cfg`): a program misses the budget, which ten programs write. Asking every writer starts all ten for one missing record, past a small cap, and under a larger one two of them write it at once (`ro-race.cfg`). Asking nobody and keeping no request leaves the program waiting with no reason shown (`ro-silent.cfg`). The design asks the owner. No single program answers for it, so the request waits there and the founder sees it. End state: the founder starts one of the ten, its write meets the request, and the waiting program goes on.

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

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). AE-1, AE-2, AE-3 and AE-10 to AE-13 are bound.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AE-1 | If the union of record-state, request and stale edges over the programs has a cycle with no person step or schedule on it, then the pull request fails. The two edges of one read, and a stale edge that carries the record a request asked for, are not a way round. | code predicate, model invariant `RunsBounded` | `unionCycles` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts), tested by [`check-programs-union-test.ts`](../../../packages/naive/src/checks/check-programs-union-test.ts) and, for triggers that wait for fields, [`check-programs-listed-writes-test.ts`](../../../packages/naive/src/checks/check-programs-listed-writes-test.ts); [`ae-design.cfg`](models/action-effects/ae-design.cfg), [`ae-loose.cfg`](models/action-effects/ae-loose.cfg) |
| AE-2 | If one action starts more runs than the cap, readers that get no new run left out, and is not on the exceptions list, then the pull request fails. | code predicate, model invariant `RunsCapped` | `controlProblems` in [`action-controls.ts`](../../../packages/naive/src/engine/action-controls.ts), run by `check-programs` and tested by [`check-programs-fan-out-test.ts`](../../../packages/naive/src/checks/check-programs-fan-out-test.ts) and [`check-programs-real-starts-test.ts`](../../../packages/naive/src/checks/check-programs-real-starts-test.ts); [`fo-design.cfg`](models/fan-out/fo-design.cfg), [`fo-direct.cfg`](models/fan-out/fo-direct.cfg) |
| AE-3 | If two programs one action starts write the same record type with no declared order, no distinct keys, not only by creating records, not every write of both carrying an act that names what it does with no field both change but by a person's answer, no record handed on from one to the other by steps that say in which states they write, not each naming its records in a way that fits none of the other's (an act's `ids`, which the runner holds) and with a task of each writing the type, then the pull request fails. | code predicate, model invariant `OneWriter` | `unorderedWriters` in the same file, with the same check and test as AE-2, and [`check-programs-listed-writes-test.ts`](../../../packages/naive/src/checks/check-programs-listed-writes-test.ts) and [`check-programs-listed-is-no-write-test.ts`](../../../packages/naive/src/checks/check-programs-listed-is-no-write-test.ts) for a type only listed, and [`check-programs-shared-record-test.ts`](../../../packages/naive/src/checks/check-programs-shared-record-test.ts) for writes that name their fields, and [`check-programs-two-askers-test.ts`](../../../packages/naive/src/checks/check-programs-two-askers-test.ts) for a field both ask a person about, and [`check-programs-handed-on-test.ts`](../../../packages/naive/src/checks/check-programs-handed-on-test.ts) and [`handed-on-test.ts`](../../../packages/naive/src/engine/program/handed-on-test.ts) for a record that is handed on; [`fo-fork.cfg`](models/fan-out/fo-fork.cfg), [`fo-noorder.cfg`](models/fan-out/fo-noorder.cfg) |
| AE-4 | If a write fills a document kind's last empty section, then its node gets exactly one completion event. | model invariant `AssembledOnce`, `AssembledMeansComplete` | `none: not built` |
| AE-5 | If the query is asked twice on the same graph and store, then it gives the same answer, and it writes nothing. | code predicate | `none: not built` |
| AE-6 | If an element's emphasis is read, then it is computed from the graph at that read and no stored value is used. | code predicate | `none: not built` |
| AE-7 | If the query answers, then every question of 1.2 is in the answer, either with its value or as not answered with the reason; none is left out silently. | code predicate | `none: not built` |
| AE-8 | If an action has run, then its prediction is compared with the timeline, and each difference is listed as a finding. | code predicate | `none: not built` |
| AE-9 | If the graph holds unwritten programs or owed inputs on a path, then the answer says so and is marked incomplete. | code predicate | `none: not built` |
| AE-10 | If one program feeds two others one record type and the first one's write starts the second, or a program reads two record types from one writer, then the loop check passes. | code predicate, model invariant `OrdinaryPasses` | the same check and test as AE-1; [`ae-feeds.cfg`](models/action-effects/ae-feeds.cfg), [`ae-two.cfg`](models/action-effects/ae-two.cfg), [`ae-strict.cfg`](models/action-effects/ae-strict.cfg) |
| AE-11 | If a program misses a record, then its request starts the one program that writes the record type, and starts nothing when several write it or none does. | code predicate, model invariant `RunsCapped`, `NeverSilent` | `askedFor` in [`action-effects.ts`](../../../packages/naive/src/engine/action-effects.ts), tested by [`request-owner-test.ts`](../../../packages/naive/src/engine/request-owner-test.ts); [`ro-design.cfg`](models/request-owner/ro-design.cfg), [`ro-every.cfg`](models/request-owner/ro-every.cfg), [`ro-silent.cfg`](models/request-owner/ro-silent.cfg) |
| AE-12 | If a program asks for changes to records that were handed on, and not exactly one process, or the owner through the program that asks, closes such requests, then the pull request fails. | code predicate, model invariant `Settles` | `unclosedChanges` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts), tested by [`check-programs-change-after-test.ts`](../../../packages/naive/src/checks/check-programs-change-after-test.ts); [`ca-design.cfg`](models/change-after/ca-design.cfg), [`ca-nobody.cfg`](models/change-after/ca-nobody.cfg) |
| AE-13 | If a request for a change is worded again after the later process read it, then closing it is refused. | code predicate, model invariant `AnsweredWasLookedAt` | [`change-after-test.ts`](../../../packages/naive/src/engine/program/change-after-test.ts); [`ca-older-words.cfg`](models/change-after/ca-older-words.cfg) |

## 9. Open builds, in order

1. The query on today's edges: questions 1 to 5, 8, 13, 14 and 25, for a program starting or a record written.
2. The answers main already computes, joined in: questions 10, 11, 12, 16 and 23.
3. The union loop check (AE-1). Built (`union-loop-check`), on the typed triggers of 8.3. A request edge runs to the program [part 2](#whom-a-request-asks) names, as in the query. At run time the door resolving a request's owner, and showing a person the request that waits there, are not built (owner F-master).
4. The fan-out cap and the unordered writers check (AE-2, AE-3). Built (`action-effects-fanout`), for the two kinds of action the query answers.
5. The document completion event on the document node (AE-4).
6. Emphasis, the reverse question and the ranking's read of them (questions 22 and 24, AE-6).
7. The remaining action kinds of 1.1, then the questions that wait on designed builds: 6, 7, 9, 15, 17, 18, 19, 20 and 21.
8. Prediction against the timeline (question 26, AE-8).

Findings from main that these builds meet. Only one of 363 programs has written steps, so the query answers "nothing starts" for almost every action until programs are written. A document section names its source as a path pattern in a string, which the rule that every reference is an import ([EE-483](../../decisions/EE-483.json)) does not yet reach.

The loop check met a third. As first built it refused two ordinary shapes whose runs end: c feeding both a and b one record type while a's write starts b, and a program reading two record types from one writer. Torian agreed on 2026-12-21 that both pass ([EE-490](../../decisions/EE-490.json)), and part 4 rule 1 says how. No shipped program meets either rule yet: the only one with written steps, 1.1.1, has a person step.

The fan-out check first ran on programs that hardly read anything, and the most runs one action started was 3. Then programs 1.1.2 and 1.1.3 were written. 1.1.3 reads the budget, the products, the goals and the connections, which 10, 8, 8 and 34 programs write, so asking every writer made starting it 67 runs. With the request at the owner that fell to 5. The number still held every reader of a changed record, and a reader gets no new run, so the cap now counts new runs only ([EE-607](../../decisions/EE-607.json)).

The unordered writers check found the two new programs still carrying a decision record and a handoff from their old workflows. Their contracts name neither ([Strategy 1.1](../C2-1-strategy-apqc-1-0/processes-1-1.md)), and no task of theirs writes one, so both were taken off. Before that, 150 pairs failed, all on those two record types. The other programs still list a decision record, and a type a program only lists clashes with nothing ([EE-617](../../decisions/EE-617.json)), so a new program no longer meets this. No pair is unordered today, also with `requires` left out.

Then processes of Assets were built that write decisions and requests. 353 of the 363 programs list a decision record and no task of theirs writes one, so the check reported 2,813 problems. 21 are left with the two rules on fields and listed types above. All 21 are a request that a task of Strategy 1.1.1, 1.1.4 or 1.1.5 writes with no act, so nothing says which requests are its own.
