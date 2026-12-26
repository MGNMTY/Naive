# One run per subject

A process often works on many things of one kind at once. Customer service has many open cases, and each waits on its own customer and its own person.
A program that names a `subject`, a record type, runs once for each live record of that type.
One customer who never answers then holds up nobody else.
This page is part of [Programs](README.md) and holds the rules, the models and the runtime view.

## Rules

The activities that create the subject's type are the **intake**. Nobody declares them, because the acts already say so (`activitiesOf` in [`intake.ts`](../../../packages/naive/src/engine/program/intake.ts)).
The intake runs for the business, with no subject, and closes at once. Every other activity runs once per subject.
An activity that creates the type and then asks a person about it is split between the two: [an activity that both creates and accepts](#an-activity-that-both-creates-and-accepts).

| Id | Rule | Held by |
|---|---|---|
| PS-1 | One open run for each process and subject. A second trigger joins it. | the run's name and its claim ([`run.ts`](../../../packages/naive/src/engine/program/run.ts)) |
| PS-2 | A task sees only its own subject in `records`. To compare with others it reads `others`. | the runner's facts |
| PS-3 | A task writes, judges, labels or asks about a record only when it belongs to the run's subject. Another subject's record is left alone. A new record that names no subject is refused. | the runner, with `ownersOf` ([`subject.ts`](../../../packages/naive/src/engine/program/subject.ts)) |
| PS-4 | Every record type a subject's run judges, writes or sends has a declared reference to the subject's type, is a request, whose `basis` names it, or is a decision, one of whose reasons cites the subject's file. | `subjectProblems` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts) |
| PS-5 | The intake asks nobody: no person task and no send comes before the last task that creates the subject. No other activity waits on an activity that the intake finishes. | the same check |
| PS-6 | A waiting run's wait is written on the run's file before the process answers. An answer names the run and the wait, and is refused unless that run is open and waits there. | `noteRunWait` ([`durable.ts`](../../../packages/naive/src/core/effect/durable.ts)) and `runProgram` |
| PS-7 | Each run has its own store, deleted when the run closes. | `runEngine` in `durable.ts` |
| PS-8 | A change counts as unseen when it came after the last run began and that run did not write it itself. | [`due.ts`](../../../packages/naive/src/engine/due.ts) |
| PS-9 | A subject in a state its lifecycle never leaves gets no run. If it ends while its run waits, the run closes and is recorded as skipped, and its question goes. A program that says `evenEnded` keeps its runs for an ended subject, because what the subject was may still matter: a product no longer sold is still in people's homes, and may still be recalled. | `isLive`, `closeEnded` ([`open-runs.ts`](../../../packages/naive/src/engine/program/open-runs.ts)) and the loop |
| PS-10 | In ask mode one question names every subject that is due. What it names is fixed when it is filed (the decision's `runs`), and one question per program is open at a time. The intake has a question of its own. | `questionId` and `plan` in [`loop.ts`](../../../packages/naive/src/engine/loop.ts) |

| PS-11 | An activity in which a person is asked after the last task that creates the subject is split right there. The intake does the tasks up to that one and hands the activity on, held to the last one's own `check`. Each subject's own run does the rest, is held to the activity's exit check and counts it as met. | `partsOf` in [`intake.ts`](../../../packages/naive/src/engine/program/intake.ts), the runner, and `subjectProblems` |
| PS-12 | In a split program a subject that ends starts the intake, which may owe a new one. A record somebody writes starts, beside what it starts in any program, each live subject for the same thing. Such a program listens for a state of a record. | `lanesOf` in [`due.ts`](../../../packages/naive/src/engine/due.ts) with `sameThing` in [`subject.ts`](../../../packages/naive/src/engine/program/subject.ts), and `subjectProblems` |
| PS-13 | A run that waits on a person looks at the records again when one it may read has changed since it asked. A question that is still right stays as it is, and one that is not is asked again or goes. | `seenOf` and `newsSince` in [`open-runs.ts`](../../../packages/naive/src/engine/program/open-runs.ts), which compare the records and not the log, read by `due.ts` and by `runProgram` |

PS-6, PS-7, PS-8 and PS-13 hold for every program, with a subject or without one.
A program with no `subject` otherwise runs as before: one run, which owes every activity.

**Which subject a written record starts.** Code settles it in this order:

1. The record is a subject: that subject's run.
2. It names one or more subjects: the run of each.
3. The intake listens for its type: the intake's run.
4. Otherwise the run of every live subject. An article somebody wrote by hand may answer any open case.

In a split program the same write also starts, by PS-12, each live subject for the same thing: the subject names the record, or both name one record. An approved production order for the bag starts the intake and the bag's standard, and not the cup's.

What the intake writes on a subject always starts that subject's run, whatever state it took the record to.
A run that waited while somebody else touched its subject gets one more run. That run finds nothing to do and ends, and it does not repeat, because a run's own writes do not count.
Subjects the intake finds in one tick of the loop are started on the next.

A record of the subject's type that cannot be read blocks the program, and `naive due` names the record, because which subjects are live is then unknown.

A host that keeps runs in Postgres (`durable.engine: postgres`) has one store for all of them, so it drives them from one process.

## An activity that both creates and accepts

APQC often puts drafting a record and accepting it in one activity. Supply Chain's 4.1.8.1 drafts the quality targets of each product and has a person accept them.
Run once for the business, one product nobody answered about held up the standard of every other.
So the split falls inside the activity, and it follows from the acts, as the intake does. Nobody declares it.

| Question | Answer |
|---|---|
| Which tasks does each run do? | The intake does those up to the last task that creates the subject. The subject's own run does the ones after it. |
| When is the activity met? | Only in the subject's run, by the exit check. The intake closes with the activity handed on and not met, so nothing that waits on it opens there. |
| What holds the intake to its part? | The `check` of its last task. The exit check speaks of what a person accepted, and the intake has nothing accepted. |
| Who writes the next draft after a no with a reason? | The intake. The no ends the draft, which ends its run, and by PS-12 the ended draft starts the intake. A subject's run never creates another subject (PS-3). |
| What if the record changes between the intake and its run? | The run reads the record afresh. The intake only creates, so it never writes over what a person changed. |
| What if the program changes? | A run waits on the version it started on, as every run does. Only the subjects that already wait keep the old one, and the intake starts on the new one. |
| Which programs does it change? | Those that name a subject and ask a person after the last create. In every other program each run owes what it did before. |

The other shape was a run for each thing the record is for, before the record exists. It was tried on 4.1.8 with the runner as it is.

- With one run per product, the standard of a hazardous material is refused, because it names no product. A standard is for a product or for a material, and those are two types.
- With one run per item, a business with 21 items gets 21 runs, of which 1 has work and 20 run out of tries. They ask the model 367 times where the split asks 3 times. A narrower exit check would save part of that and not the runs.
- The type a record is for would have to be declared, and many records are for nothing on record.

**Process 4.1.8 with two products.** The intake drafts a standard for each and closes. Each standard's own run asks about its targets, writes its tests, has a person approve it and asks for it to be sent to its suppliers.
A newer standard in force starts the run of the one it replaces, which asks whether the older one still holds. By then the suppliers are asked to be sent the newer one, so that request says that the older one still holds, and a second one says when it has ended.

What this does not solve:

- A draft that the model cannot write uses up the intake's tries, and the intake then waits on a person. Standards already drafted go on, and no new product gets a draft until somebody answers. This is the same for the intake of every program.
- A turned-down state that a record can still leave does not end it, so it does not start the intake.
- Two records are for the same thing only by their declared references. The lines of a bill of materials and of a purchase order are no references, and a support case names no product, so the monthly schedule is what brings those to a standard's own run.
- A run of a whole program that was open when the program got a subject has the name the intake has now. The intake starts once a person has ended it.

## Statechart and models

Drawn from the model, for one customer, beside another whose replies nobody approves.

```mermaid
stateDiagram-v2
  s0: No message yet
  s1: Message not in a case
  s2: Due
  s3: Working
  s4: Waiting on a person
  s5: Answered
  s6: Done
  [*] --> s0
  s0 --> s1: the customer writes
  s1 --> s2: the intake run opens the case
  s2 --> s3: the loop starts the case's run
  s3 --> s4: the run drafts the reply and waits
  s4 --> s5: a person approves
  s5 --> s6: the run ends and is recorded
```

[`SubjectRuns.tla`](models/subject-runs/SubjectRuns.tla), TLC, 2026-12-23. Two customers with up to two messages each, one of them never answered about.

| Config | What it changes | Result |
|---|---|---|
| `sr-design` | nothing | holds, 420 states |
| `sr-onerun` | one run for everyone, as today | `NoneHeldUp` breaks |
| `sr-memory` | the wait is kept in memory | `NeverSilent` breaks in 4 steps |
| `sr-end` | a change counts only after the run is recorded, as today | `NothingMissed` breaks in 8 steps |
| `sr-all` | a run drafts for every case it read | `OwnOnly` breaks in 6 steps |
| `sr-second` | a second trigger opens a second run | `OneRun` breaks |

For a split activity, one product beside another nobody answers about, drawn from `si-chart`:

```mermaid
stateDiagram-v2
  s0: Not on record
  s1: Owed a standard
  s2: Drafted, its run is due
  s3: Its run works
  s4: Waiting on a person
  s5: Turned down, the intake is due
  s6: Accepted and told
  [*] --> s0
  s0 --> s1: the product is put on record
  s1 --> s2: the intake drafts it and closes
  s2 --> s3: the loop starts the standard's own run
  s3 --> s4: the run asks a person
  s4 --> s3: a person accepts it
  s4 --> s5: a person says no and why
  s3 --> s6: the run tells the maker and ends
  s5 --> s2: the intake drafts it and closes
```

[`SplitIntake.tla`](models/split-intake/SplitIntake.tla), TLC, 2026-12-23. Two products, one of them never answered about.

| Config | What it changes | Result |
|---|---|---|
| `si-design` | nothing | holds, 6212 states |
| `si-whole` | the activity is not split | `NoneHeldUp` breaks |
| `si-forgets` | a standard that ended starts nothing | `NothingForgotten` breaks in 6 steps |
| `si-run` | the run that heard the no writes the next draft | `OneQuestion` breaks in 7 steps |
| `si-half` | the intake counts its part as the activity met | `AcceptedOnly` breaks in 3 steps |
| `si-early` | the split falls right before the person, so the intake also does the tasks between, which rewrite each draft | `AskedStands` breaks in 8 steps |
| `si-far` | an order starts the intake alone | `NothingForgotten` breaks in 10 steps |

[`SubjectQuestion.tla`](models/subject-question/SubjectQuestion.tla), the loop in ask mode.

| Config | What it changes | Result |
|---|---|---|
| `sq-design` | nothing | holds, 935 states |
| `sq-each` | one question per subject | `OneQuestion` breaks: 100 cases are 100 cards |
| `sq-joins` | a later subject joins an open question | `OnlyWhatWasRead` breaks |
| `sq-unkeyed` | the question names the subject and not its last run | `OnlyWhatWasRead` breaks: an old yes starts new work |

The models leave out crashes and two processes on one run (`models/workflow-run/WorkflowRun.tla` covers both), the end of a subject during a wait (PS-9), and deadlines on a wait.

## Runtime view: three customers, one silent

Trigger: three messages arrive. Everything but the person runs on the business's own machine.

```mermaid
sequenceDiagram
  box Hosted
    participant L as Loop tick (code)
    participant I as Intake run of 6.2.2
    participant A as Run for case m1
    participant B as Run for case m2
    participant D as Door
  end
  box Outside
    participant P as Ana (person)
  end
  L->>I: interaction created, no case holds it
  I->>D: create support/cases m1, m2
  Note over I: workflow-run: running, then finished
  L->>A: m1 is due
  A->>D: create reply-to-m1-1 (drafted)
  Note over A: running to waiting, the wait is written down
  L->>B: m2 is due
  B->>D: create reply-to-m2-1 (drafted)
  Note over B: running to waiting
  P->>D: approves reply-to-m2-1
  B->>D: help article, request for sales
  Note over B: waiting to running to finished
  Note over A: still waiting, and nobody waits for it
  L->>I: a third message
  I->>D: create support/cases m3
  Note over L: m3 is due and gets its own run
  alt sr-end: a change during a run is not counted
    I->>D: m2's customer writes again while run m2 is open
    Note over B: finished, and the message is never answered
  end
```

- **Reads:** interactions, cases, articles, the run log, the open runs' files.
- **Writes:** cases, deliveries, articles and requests, all through the door, plus one run line per run with `for`.
- **Person decides:** each reply and each article, one case at a time.
- **Failure path:** the TLC path of `sr-end`. With PS-8 the message makes m2 due again, and its next run answers it.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `sr-onerun` Ana's silence about m1 keeps the third message out of any case. PS-1 gives each case its own run.
  With `sr-memory` the run for m1 waits and the loop, a second process, sees no question. PS-6 writes it down.
  With `sr-all` the run for m1 drafts m2's reply too. PS-3 leaves it alone.
  With `sr-second` a second message on m1 opens a second run beside the waiting one. PS-1 joins it.
  With `sq-each`, `sq-joins` and `sq-unkeyed` the question about what to start goes wrong: a card per case, a case added after Ana read the card, or an old yes that starts new work. PS-10 refuses all three.
- **End state:** m2 is finished. m1 waits on Ana alone. m3 waits on its own reply.

## Runtime view: two products, one unanswered

Trigger: a bag and a cup are put on record. Everything but the person runs on the business's own machine.

```mermaid
sequenceDiagram
  box Hosted
    participant L as Loop tick (code)
    participant I as Intake run of 4.1.8
    participant B as Run for the bag's standard
    participant C as Run for the cup's standard
    participant D as Door
  end
  box Outside
    participant P as Ana (person)
  end
  L->>I: two items became active
  I->>D: create quality standards bag-1, cup-1 (draft)
  Note over I: 4.1.8.1 is handed on, workflow-run: running to finished
  L->>B: bag-1 is due
  Note over B: running to waiting on Ana
  L->>C: cup-1 is due
  Note over C: running to waiting on Ana
  P->>D: no to cup-1, "nothing is said about the lid"
  Note over C: cup-1 is retired, waiting to running to finished
  L->>I: cup-1 ended
  I->>D: create cup-2 (draft) with the reason
  L->>C: cup-2 is due, a run of its own
  P->>D: yes to the targets, yes to the tests
  C->>D: cup-2 approved, a request to send it to its supplier
  Note over B: still waiting, and nobody waits for it
  alt si-forgets: a standard that ended starts nothing
    Note over I: not due, and the cup has no standard until the monthly run
  end
```

- **Reads:** products, items, bills, cases, duties, goals, standards, the run log and the open runs' files.
- **Writes:** standards and requests, all through the door, plus one run line per run.
- **Person decides:** each standard's targets, its tests, and whether an older one still holds, one standard at a time.
- **Failure path:** the TLC path of `si-forgets`. PS-12 starts the intake again.
- **End state:** the cup has a standard in force and its supplier is asked for. The bag waits on Ana alone.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | The run is a `workflow-run` node keyed by process and subject, with a pointer to the subject's record. No new kind. |
| Behavior | The existing `workflow-run` statechart. `due` gains the reading "waiting", which it takes from the open run. |
| Function | The process keeps its one contract. The intake produces the subject, and the other activities consume it. A split activity is one contract that two runs share. |
| Effects | `runEngine` and `noteRunWait` are Effect programs in `durable.ts`. `ownersOf`, `isLive`, `activitiesOf` and the due rule are pure. |
| Derivation | The intake, the owners and the due subjects are computed on every read. None is stored. |
| Authority | A person's answer goes through the door as now, and covers only the subject it names. |
| Observation | Every run line carries `run`, `started` and `for`. The open run's file says what it waits on and since when. When the kernel's timeline lands, that file becomes the `waiting` event on the run's node. |
| Purpose | None. Order among due subjects stays the order given. Ranking them belongs to the priority design. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for a program that names a subject. A run's own questions are in [part 8.10](run-lifecycle.md#810-gap-table-for-the-workflow-run-kind).

| # | State | Answer |
|---|---|---|
| 1 | answered | a waiting run stays on the program version it started on: [run lifecycle, 8.1](run-lifecycle.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | a change to the subject during its run makes it due once more: [PS-8](#rules), model config `sr-end` |
| 3 | answered | the four rules of [which subject a written record starts](#rules), and in a split program [PS-12](#rules), model configs `si-forgets` and `si-far`; a run's own writes never start it again |
| 4 | answered | a new record that names no subject is refused, and a program whose types cannot name one fails the check: [PS-3 and PS-4](#rules) |
| 5 | answered | only that subject's run waits, and what it waits on is written down: [three customers](#runtime-view-three-customers-one-silent) and [two products](#runtime-view-two-products-one-unanswered), model config `si-whole` |
| 6 | answered | a second trigger joins the open run, and a second answer is refused: [PS-1 and PS-6](#rules) |
| 7 | answered | an answer covers one subject only, so a wrong one reaches nobody else: [Authority](#the-eight-aspects) |
| 8 | answered | at most one open run for each live record, each under the budget rule of [run lifecycle, 8.4](run-lifecycle.md#84-the-other-rules) |
| 9 | answered | nothing new leaves the business; a send holds until a person approves it or a limit allows it: [Authority](#the-eight-aspects) |
| 10 | answered | one claim for each run, and one store for each run: [PS-1 and PS-7](#rules), model config `sr-second` |
| 11 | answered | the run of a subject that ended closes, is recorded as skipped, and its question goes: [PS-9](#rules) |
| 12 | answered | code starts the runs, and only a person answers what a run or the loop asks: [PS-6 and PS-10](#rules) |
