# box-messages

Up: [the master design](../../../README.md)

The model behind messages between boxes ([the authority view, part 5.9](../../README.md#59-messages-between-boxes-ee-389), EE-389). Two organizations are two boxes, each with its own door. A box sends a message only by an act on its own line. The receiving door admits it only from a box it has a relationship with, only once per sending act, and only as an observation that cites that act, so nothing another organization signs decides anything in the receiving box.

## Messages.tla: two doors, at-least-once delivery

`Send` is a sending box's act that sends a message; the message stays in flight, so it may arrive more than once. `Deliver` is the receiving door: it appends one entry or, when a guard refuses, nothing. Each bug config leaves one guard out.

| Config | Guard left out | Result |
|---|---|---|
| Messages-design.cfg | none | holds (40 distinct states, a related and an unrelated box, 2 acts each) |
| Messages-unknown.cfg | the sender must be a box the receiver has a relationship with | `OnlyRelatedSenders` breaks in 2 steps: a box with no relationship sends, and the door admits it |
| Messages-readmit.cfg | one admission per sending act | `AdmittedOnce` breaks in 3 steps: one message is delivered twice and admitted twice, so a close counts twice |
| Messages-decide.cfg | the door maps a message to an observation | `NeverDecides` breaks in 2 steps: a message enters as an act, so another organization decides in this box |

The rules: `OnlyRelatedSenders`, `EveryEntryCitesASentAct`, `AdmittedOnce` and `NeverDecides`.

Not modelled: a relationship that ends while a message is in flight (the door reads the relationship as it is at admission, as it reads keys), the sender's signature check (the receiving door checks the sending box's key as it checks a person's), and a reply.

## Where the code holds each action today

- `Deliver`'s guard that a message never decides leans on the machine's authority rule: [`mayFire` in machine.ts](../../../../../packages/naive/src/platform/graph/machine.ts#L300-L307) lets a `person` event fire only for a person actor, so an observation the Naive platform admits for another box can never fire one.
- `AdmittedOnce` leans on the step context's `admitted` flag: [`StepCtx.admitted` in machine.ts](../../../../../packages/naive/src/platform/graph/machine.ts#L289-L293) marks an event already on the timeline, which the door passes as false; the pair of sending box and act id is not built.

Not built: messages between boxes. The door has no message entry, no relationship check for a sending box and no idempotence key per sending box and act (owner F-master).

Run with `node packages/daedalus/scripts/tla.ts docs/master/B12-authority-and-threat-model/models/box-messages <cfg>`.
