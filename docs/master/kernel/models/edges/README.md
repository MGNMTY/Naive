# Edge stratification model

Up: [the shared kernel](../../README.md)

Edges come from producers declared on kinds ([edges and propagation](../../edges-and-propagation/README.md)). The model asks whether propagation settles when a producer may read harm.

| File | Holds |
|---|---|
| [`Edges.tla`](Edges.tla) | The rule `Settles`: after the first round another round changes nothing |
| `design.cfg` | Holds in 7 distinct states: a producer reads only the node's own state |
| `unstratified.cfg` | Breaks `Settles` in 2 steps: the edge exists while the node is sound, so the node flips between sound and down |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/edges design.cfg
```

Not modelled: more than one edge kind; `Naive/Graph/Propagate.lean` proves the fixpoint for any stratified graph.

## The code it is held to

- [A producer is given the node's own state and nothing that arrives along an edge](../../../../../packages/kernel/src/machine/machine.ts#L336), the producer of `design.cfg`.
- [Each round reads the round before](../../../../../packages/kernel/src/machine/propagate.ts#L204-L224), the round of `Round`.
