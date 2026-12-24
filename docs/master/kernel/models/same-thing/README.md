# Same thing model

Up: [the shared kernel](../../README.md)

Three nodes that may turn out to be one thing. A person reads two and joins them, and may part them again, while anything else lands between the reading and the signing: a write, work that starts, a deadline, an erasure, another join. Its design is in [edges and propagation](../../edges-and-propagation/README.md#two-nodes-that-are-one-thing).

| File | Holds |
|---|---|
| [`SameThing.tla`](SameThing.tla) | Rules `OneStep` (one step always finds the node to read), `Known` (whoever joined two nodes had read both as they stood), `NoneUnderWay` (no work is under way on a node nobody reads), `NoBurst` (parting starts nothing by itself) and `ErasedOnBoth` (somebody is erased on both or on neither) |
| `design.cfg` | Holds in 1,040,976 distinct states, over three nodes that may each move once |
| `race.cfg` | Breaks `OneStep`: A was joined into B while C was being joined into A, and the door looked at neither end as the second landed |
| `unread.cfg` | Breaks `Known`: a node moves after the person read it and before their join lands |
| `busy.cfg` | Breaks `NoneUnderWay`: a node is joined away while work it started goes on |
| `burst.cfg` | Breaks `NoBurst`: a deadline passes after the person read the pair and before the part lands, and its work starts by itself |
| `eraseone.cfg` | Breaks `ErasedOnBoth`: somebody is erased on one of two joined nodes and stays on the other |
| `erasedbefore.cfg` | Breaks `ErasedOnBoth`: a node somebody was erased from is joined to one that still names them |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/same-thing design.cfg
```

Not modelled: what a joined pair shows, which `same-test.ts` and the scenarios hold, and who may read it.

## The code it is held to

- [The door looks at both ends, at erased parts, at work under way and at what was read, as the join lands](../../../../../packages/kernel/src/door/same-rules.ts#L27-L45), the operator `Allowed`.
- [Whoever parts them answers for each deadline that passed](../../../../../packages/kernel/src/door/same-rules.ts#L64-L68), the action `Parts`.
- [A deadline that passed while they were joined starts nothing](../../../../../packages/kernel/src/reads/world.ts#L102), the action `Passes`.
- [The nodes erased together](../../../../../packages/kernel/src/graph/same.ts#L96-L99), the operator `With`.
