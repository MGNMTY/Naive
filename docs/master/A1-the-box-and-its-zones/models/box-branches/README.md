# box-branches

Up: [the master design](../../../README.md)

The model behind one line per box ([A1 part 5.7](../../README.md#57-one-line-per-box-ee-385), EE-385). A box keeps one line of history. A draft or a what-if scenario runs in a sandbox copy, and nothing in the sandbox reaches the box except as a new act a person signs at the box's door, under the box's keys as they are then.

## Branches.tla: every act in a box passed the box's door

A person works in a sandbox, and the sandbox gathers acts. The signer's key can be revoked at any time (a stolen laptop, a person who left). `Replay` is a person signing a sandbox result again as a new act at the box's door, which refuses a key that is not live. `Merge` is the guard left out: a sandbox branch merged into the box as it is. `EveryActPassedTheBoxDoor` says every line in the box was admitted at the box's door under a live key.

| Config | Guard left out | Result |
|---|---|---|
| Branches-design.cfg | none | holds (14 distinct states, 2 acts) |
| Branches-merge.cfg | a sandbox branch may merge into the box | `EveryActPassedTheBoxDoor` breaks in 2 steps: a person acts in the sandbox, the sandbox merges, and an act the box's door never saw is in the box |

Not modelled: several sandboxes, a sandbox forked from an older point of the line, and two people replaying the same result (the compare on write below refuses the second).

## Where the code holds each action today

- A draft is held off the line until a person accepts it: [`heldDraft` in gate-hooks.ts](../../../../../packages/naive/src/router/gate-hooks.ts#L140-L145) stores an agent's held draft beside the record, never in it. This is the nearest thing to a sandbox in the code today.
- A `Replay` that read a stale record is refused: [the compare on write in record-write.ts](../../../../../packages/naive/src/store/record-write.ts#L12-L15) fails with `VersionConflict` and writes nothing when the record moved since the caller read it.

Run with `node packages/daedalus/scripts/tla.ts docs/master/A1-the-box-and-its-zones/models/box-branches <cfg>`.
