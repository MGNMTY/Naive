# Held draft model

Up: [the shared kernel](../../README.md)

An agent's draft of an act only a person may make is held: one held line that moves no state, and a person's accept is a new act judged against the node as it then is. Its design is in [the door](../../door-and-entry-classes/README.md#authority).

| File | Holds |
|---|---|
| [`HeldDraft.tla`](HeldDraft.tla) | The rules this model checks |
| `design.cfg` | Holds: LegalWhereItLands, HeldMovesNothing and AnsweredOnce, 39 distinct states; a withdrawal answers the draft like a reject, and there is no expiry action |
| `blind.cfg` | Breaks `LegalWhereItLands`: the accept applies the drafted move as it was drafted, after a person already closed the node |
| `twice.cfg` | Breaks `AnsweredOnce`: an accept that names no held line can answer one draft twice |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/held-draft design.cfg
```

## The code it is held to

- [An accept judges the drafted event again](../../../../../packages/kernel/src/door/door.ts#L116-L116), the action `Accept`. The model has one person, so who may answer a draft is held by `door-test.ts`.
