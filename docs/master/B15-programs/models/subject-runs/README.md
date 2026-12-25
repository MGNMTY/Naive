# subject-runs

Up: [the master design](../../../README.md)

The model behind [one run per subject](../../one-run-per-subject.md): a program that runs once for each record of one type, such as process 6.2.2 once for each support case. Two customers write. A person answers about one and never about the other, the silent one. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| sr-design.cfg | none | holds: `OneRun`, `OwnOnly`, `NeverSilent`, `NothingMissed` and `NoneHeldUp` in 420 distinct states of 1077 generated |
| sr-chart.cfg | none, with one message each | holds in 35 distinct states; the chart on the page is drawn from it |
| sr-onerun.cfg | one run for each subject | `NoneHeldUp` breaks: the silent customer's reply holds the one run open, so the other customer's messages are never taken in |
| sr-memory.cfg | the wait is written down | `NeverSilent` breaks in 4 steps: the run waits, and whoever asks from another process sees no question |
| sr-end.cfg | a change made during a run counts | `NothingMissed` breaks in 8 steps: the customer writes again while the run is open, and the message is never answered |
| sr-all.cfg | a run touches its own subject's records only | `OwnOnly` breaks in 6 steps: one customer's run drafts the reply to the other |
| sr-second.cfg | a second trigger joins the open run | `OneRun` breaks in 7 steps: a second message opens a second run for one case |

Not modelled: a crash, and two processes on one run ([WorkflowRun](../workflow-run/WorkflowRun.tla) covers both), a subject that ends while its run waits (rule PS-9, held by a test), and a deadline on a wait ([PersonWait](../person-wait/PersonWait.tla)).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/subject-runs sr-design.cfg`.

## Where the code holds each action

- `CustomerWrites` and `Intake`: [`lanesOf` in due.ts](../../../../../packages/naive/src/engine/due.ts#L233-L255) gives a new message to the intake's lane, and a record the intake wrote to its subject's lane.
- `Start`, and what `Since` decides: [`dueOne` in due.ts](../../../../../packages/naive/src/engine/due.ts#L367-L370) counts a write from when the last run began, and leaves out the run's own.
- `Start` once for each subject, which `Join` decides: [`claimRun` in durable.ts](../../../../../packages/naive/src/core/effect/durable.ts#L123-L128) refuses a second process, and [`runProgram` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1437) finds the open run.
- `Draft`, narrowed to the run's subject: [`whose` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L352-L356) says whose a record is, by [`ownersOf` in subject.ts](../../../../../packages/naive/src/engine/program/subject.ts#L46-L50).
- `shown`, the wait that `Kept` decides: [`noteRunWait` in durable.ts](../../../../../packages/naive/src/core/effect/durable.ts#L172-L174) writes it on the run's file before the process answers.
- `PersonApproves`: [`the answer check` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1453-L1454) takes an answer only for the run and the wait it names.
- `End`: [`dropRun` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1496) closes the run once its workflow finishes.
