# Kind version model

Up: [the shared kernel](../../README.md)

A kind's table changes in a release while its nodes have lines on the timeline ([the timeline](../../timeline/README.md)).

| File | Holds |
|---|---|
| [`KindVersion.tla`](KindVersion.tla) | The rule `NoAnomaly`: replay never meets a logged line its table has no row for |
| `design.cfg` | Holds in 5 distinct states: each line carries the table version it was judged under |
| `nostamp.cfg` | Breaks `NoAnomaly` in 3 steps: a line is admitted under version 1, the release drops its row, and replay reads it with version 2 |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/kind design.cfg
```

Not modelled: upcasters, which are the other way to keep an old line readable (EE-391).

## The code it is held to

- [Replay folds every line with the one current kind](../../../../../packages/naive/src/platform/graph/machine.ts#L459-L462), the read in `ReadVersion` when `STAMP` is false.
