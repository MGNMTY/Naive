# split-intake

Up: [the master design](../../../README.md)

The model behind [an activity that both creates and accepts](../../one-run-per-subject.md#an-activity-that-both-creates-and-accepts): process 4.1.8 drafts a quality standard and has a person accept it in one activity. Two products. The person answers about one, maybe with a no and why first, and never about the other. Each new order may name another maker, who is to be told. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| si-design.cfg | none | holds: `OneQuestion`, `AcceptedOnly`, `AskedStands`, `NothingForgotten` and `NoneHeldUp` in 6212 distinct states of 21113 generated, with two noes and two orders for each product |
| si-chart.cfg | none, with one no and no order | holds in 151 distinct states; the chart on the page is drawn from it |
| si-whole.cfg | the activity is split | `NoneHeldUp` breaks: the product nobody answers about keeps the one run open, so the accepted standard of the other is never told |
| si-forgets.cfg | a record that ends starts the intake | `NothingForgotten` breaks in 6 steps: the person says no and why, and nothing is due that would write the next draft |
| si-run.cfg | only the intake creates | `OneQuestion` breaks in 7 steps: the run that heard the no writes the next draft and goes on asking, and that draft is due a run of its own |
| si-half.cfg | the intake does not count its part as the activity met | `AcceptedOnly` breaks in 3 steps: what follows opens in the intake, and a draft nobody accepted is told |
| si-early.cfg | the split falls right after the last create | `AskedStands` breaks in 8 steps: the intake runs again for an order, and rewrites a draft a person is reading |
| si-far.cfg | a record both runs read starts both | `NothingForgotten` breaks in 10 steps: an order names a new maker, the intake finds nothing to draft, and the maker is never told |

Not modelled: a crash and two processes on one run ([WorkflowRun](../workflow-run/WorkflowRun.tla)), an answer that is lost or a change during a run ([SubjectRuns](../subject-runs/SubjectRuns.tla)), an intake that is out of tries ([OutOfTries](../out-of-tries/OutOfTries.tla)), and the older standard a newer one replaces (held by the test of 4.1.8).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/split-intake si-design.cfg`.

## Where the code holds each action

- `IntakeDrafts`, `Split` and `Last`: [`partsOf` in intake.ts](../../../../../packages/naive/src/engine/program/intake.ts#L36) says which tasks of an activity each run owes.
- `Half`: [`runActivity` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1198) checks the intake's part by its tasks' own checks, and never adds the activity to `met`.
- `Again` and `Near`: [`lanesOf` in due.ts](../../../../../packages/naive/src/engine/due.ts#L251) gives the write of a record that has ended to the intake, and a record both runs read to the intake and to each subject for the same thing.
- `RunStarts` and `PersonSaysNo`: the runner and the claim, as for every subject ([SubjectRuns](../subject-runs/README.md)).
