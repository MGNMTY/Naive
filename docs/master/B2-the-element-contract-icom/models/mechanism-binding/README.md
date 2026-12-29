# mechanism-binding

Up: [the master design](../../../README.md)

The model behind the mechanism arrow ([the element contract view, "Mechanism: a role, bound to an actor by a holding"](../../README.md#mechanism-a-role-bound-to-an-actor-by-a-holding), EE-411). An element's mechanism slot names a role and never an actor. A task's performer is worked out when the task starts: an actor whose holding of that role is held ([the operators view](../../../B14-operators/README.md)). The door checks that holding again when the act arrives, and admits a decide act only from a person holder.

## MechanismBinding.tla: one role, a person and a worker holding it, a write task and a decide task

`Suspend` and `Restore` move a holding at any time, as Human capital does. `Resolve` starts a task with an actor that holds the role now. `Act` brings the performer's act to the door, which admits it or sends the task back to waiting so it resolves again. Each bug config turns one guard off.

| Config | Guard left out | Result |
|---|---|---|
| MechanismBinding-design.cfg | none | holds (60 distinct states) |
| MechanismBinding-nodoorcheck.cfg | the door checks the holding when the act arrives | `NoActWithoutHolding` breaks in 4 steps: the write task resolves to the person p1, p1's holding is suspended mid-task, and p1's write is admitted anyway |
| MechanismBinding-anyholder.cfg | a decide act only from a person holder | `OnlyAPersonDecides` breaks in 3 steps: the decide task resolves to the worker w1, which holds the role, and the door admits w1's decide act |

The rules: `NoActWithoutHolding` and `OnlyAPersonDecides`.

Not modelled: no actor holding the role at all, so a task waits on a person with no end; that wait has a deadline and a delegate ([PersonWait](../../../B15-programs/models/person-wait/PersonWait.tla)). A contract that names an actor instead of a role is not a lifecycle but a shape, which the element schema refuses: its mechanism field holds a role.

## Where the code holds each action today

- `Act`'s person-only rule is held by actor kind, not by holding: [router.ts](../../../../../packages/naive/src/router/router.ts#L1012) holds an agent's write to an open decision as a draft, or refuses it where the decision is kept in another source and no draft can wait, so a non-person actor never settles one.

Not built: holdings as records the door reads, so `Resolve` and the door's holding check have no code yet (owner F-master).

Run with `node packages/daedalus/scripts/tla.ts docs/master/B2-the-element-contract-icom/models/mechanism-binding <cfg>`.
