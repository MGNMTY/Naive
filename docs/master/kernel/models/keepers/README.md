# Keepers model

Up: [the shared kernel](../../README.md)

Among equals no one person decides for the rest, so a node may name who keeps it. The model asks whether anybody else ever changes what it says, says what it depends on, or turns down a draft that waited for its keeper. Its design is in [the door](../../door-and-entry-classes/README.md#who-keeps-a-node).

| File | Holds |
|---|---|
| [`Keepers.tla`](Keepers.tla) | The rules `OnlyKeepersSay`, `OnlyKeepersRelate` and `OnlyKeepersDecline` |
| `design.cfg` | Holds in 25 distinct states: a change, an edge and the answer to a draft of either are all asked of the keepers |
| `open.cfg` | Breaks `OnlyKeepersSay` in 3 states: any person changes what the node says |
| `edges.cfg` | Breaks `OnlyKeepersRelate` in 3 states: what the node says is asked, and an edge asserted onto it is not |
| `early.cfg` | Breaks `OnlyKeepersRelate` in 2 states: an edge lands on a node nobody has started, and waits there for its keeper |
| `decline.cfg` | Breaks `OnlyKeepersDecline` in 4 states: the accept of a draft is asked, and its decline is not |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/keepers design.cfg
```

## The code it is held to

- [Who keeps a node](../../../../../packages/kernel/src/door/judge.ts#L32-L35), the operator `Keeps`, asked of a change and an edge in `judge`.
- [Who answers a draft](../../../../../packages/kernel/src/door/judge.ts#L50-L64), the condition of `Accept` and `Decline`.
