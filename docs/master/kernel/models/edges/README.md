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

- [Propagation runs over the edges its caller passes](../../../../../packages/naive/src/platform/graph/propagate.ts#L158-L160), the round of `Round`; the producers of EE-501 are not built.
