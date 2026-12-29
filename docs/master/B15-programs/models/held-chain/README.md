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

- `Sees` and `Own`: [`heldOf` in folder-keeper.ts](../../../../../packages/naive/src/engine/program/folder-keeper.ts#L38-L57) keeps the drafts whose last write this run made, and [`seenBy`](../../../../../packages/naive/src/engine/program/run.ts#L287-L290) puts them before a task that names their type.
- `Build`, which `Waits` decides: [`builtFrom` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L777-L780) names each draft a write was worked out from, and [the door](../../../../../packages/naive/src/router/router.ts#L1055-L1059) holds an agent's write that names one still waiting.
- `Ask`: [`standing` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1038-L1054) leaves out a draft whose base is not accepted.
- `No`, which `Follows` decides: [`takeBack` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L575-L589) ends the draft and all that rests on it. With `Keeps`, a person task that says `turnedDown: "keep"` has the run write the no into its draft instead, and its `only` is what `Rewrites` stands for.
- `Release`: [`follow` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L596-L627) finds what waits for nothing any more, and writes it through the door.
- `Exit`, which `LiveOnly` decides: [`liveFacts` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L565) is all a guard or a check is given.

## One order, three tasks, one question (the held-chain bug paths)

Trigger: a purchase run drafts an order for the founder to approve. The door guards orders and does not guard requests.

1. Task 1 writes the order. The door holds it: held, asks for a person. Tasks 2 and 3 see it marked held and fill in the terms and the day. If they could not see it (`hc-unseen`), the founder would answer after each task. If they saw any draft (`hc-anyone`), they would build on another run's order.
2. Task 4 writes a request for shelf space from the order and names the draft. The door holds it: held, waits for its base. If it went live (`hc-early`), other people would act on an order nobody approved.
3. The runner asks once. The question shows the whole order and names the request that waits with it.
4. On a yes, the order goes live, then the request. The exit check reads live records and passes. If it counted the draft (`hc-counted`), the activity would be met and the founder never asked.
5. On a no, both are taken back and the trace says why. If only the order ended (`hc-orphan`), a request for a refused order would remain.
6. On a no to a change of a live order, a task may keep the draft with the reason in it and leave the live order as it stands. Another task writes the draft again, and only then is the founder asked. If the same draft were put again as it stands (`hc-asis`), one yes would make live what the founder had just turned down.

```mermaid
sequenceDiagram
  box Hosted
  participant R as workflow-run 4.2.4
  participant D as door
  end
  box Outside
  participant F as founder
  end
  R->>D: tasks 1 to 3 write the order
  D-->>R: held, asks for a person
  R->>D: task 4 writes the request, derived_from the order's draft
  D-->>R: held, waits for its base (built-on-draft)
  R->>F: one question, with the whole order and the request that waits
  Note over R: run: waiting
  alt yes
    F->>D: approves the order
    Note over D: order: live
    R->>D: the request again, its base is live
    Note over D: request: live
  else no
    F->>R: no, with a reason
    R->>D: settles both drafts
    Note over D: order and request: taken back
  end
```

End state: the founder answered once, and what is live is what they approved and what was built on it.
