# Own fields model

Up: [the shared kernel](../../README.md)

Some fields of a node are written by one of its events and by nothing else, such as who claimed a build. The model asks whether an agent can make such an event on work a person agreed, without that letting anybody rewrite what was agreed or take the name for themselves. Its design is in [the door](../../door-and-entry-classes/README.md#what-an-event-writes-itself).

| File | Holds |
|---|---|
| [`OwnFields.tla`](OwnFields.tla) | The rules `HolderClaimedIt` and `AgreedStands`, and that somebody claims in the end (`SomebodyClaims`) |
| `design.cfg` | Holds in 3 distinct states: the claim's field is part of the move, and any other write of it is refused |
| `anywrite.cfg` | Breaks `HolderClaimedIt` in 3 states: a change of content writes the holder too |
| `sender.cfg` | Breaks `HolderClaimedIt` in 2 states: the claim writes the name its sender gives |
| `wide.cfg` | Breaks `AgreedStands` in 2 states: a claim writes any field as part of its move |
| `content.cfg` | Breaks `SomebodyClaims`: the holder is content like any other, so every agent's claim is held |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/own-fields design.cfg
```

## The code it is held to

- [Which event writes a field](../../../../../packages/kernel/src/door/judge.ts#L98-L101), the actions `Claim` and `Amend`.
- [Who signed is handed to the kind](../../../../../packages/kernel/src/machine/machine.ts#L563-L563), so `holder'` is the claimer.
