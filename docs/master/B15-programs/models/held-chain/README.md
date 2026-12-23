# held-chain

Up: [the master design](../../../README.md)

What a run may build on a draft of its own that no person has accepted yet ([8.13](../../run-lifecycle.md#813-what-a-run-builds-on-its-own-held-draft)). One activity fills a gated record in three tasks, a fourth task writes a record that is not gated from it, a person answers, and the exit check runs. Another run holds a draft of its own beside it. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| hc-design.cfg | none | holds: `NothingLiveBeforeItsBase`, `NoTakesBack`, `AskedOncePerActivity`, `OthersDraftsUnseen`, `MetOnlyOnLive`, `NothingTurnedDownLive` and `Finishes` in 35 distinct states |
| hc-keeps.cfg | none, and a no leaves the draft for the task that rewrites it (`Keeps`) | the same hold in 25 distinct states |
| hc-unseen.cfg | a task sees its own run's draft | `AskedOncePerActivity` breaks in 8 steps: each task waits for a yes to the one before, so the person is asked again |
| hc-early.cfg | what is built on a draft waits with it | `NothingLiveBeforeItsBase` breaks in 3 steps: the second record goes live on a draft nobody accepted |
| hc-orphan.cfg | a no takes back what was built on the draft | `NoTakesBack` breaks in 7 steps: the draft is refused and the record built on it stays |
| hc-anyone.cfg | only the run's own drafts are seen | `OthersDraftsUnseen` breaks in 2 steps: the first task reads the other run's draft |
| hc-counted.cfg | the exit check counts live records only | `MetOnlyOnLive` breaks in 7 steps: the activity is met on the draft, and nobody is asked |
| hc-asis.cfg | with `Keeps`, a draft that was turned down is asked about only once it is rewritten | `NothingTurnedDownLive` breaks in 10 steps: the same draft is put again as it stands, and a yes makes it live |

Not modelled: a crash (the journal, [WorkflowRun](../workflow-run/WorkflowRun.tla); a test kills a run after each of its writes), an answer given outside the run, and two gated records in one chain. Tests hold the last two.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/held-chain hc-design.cfg`.

## Where the code holds each action

- `Sees` and `Own`: [`heldOf` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L248-L267) keeps the drafts whose last write this run made, and [`seenBy`](../../../../../packages/naive/src/engine/program/run.ts#L347-L350) puts them before a task that names their type.
- `Build`, which `Waits` decides: [`builtFrom` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L723-L726) names each draft a write was worked out from, and [the door](../../../../../packages/naive/src/router/router.ts#L981-L985) holds an agent's write that names one still waiting.
- `Ask`: [`standing` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L870-L878) leaves out a draft whose base is not accepted.
- `No`, which `Follows` decides: [`takeBack` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L550-L564) ends the draft and all that rests on it. With `Keeps`, a person task that says `turnedDown: "keep"` has the run write the no into its draft instead, and its `only` is what `Rewrites` stands for.
- `Release`: [`follow` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L571-L602) finds what waits for nothing any more, and writes it through the door.
- `Exit`, which `LiveOnly` decides: [`liveFacts` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L540) is all a guard or a check is given.
