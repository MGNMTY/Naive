# Valid time model

Up: [the shared kernel](../../README.md)

The door judges each line against the state the node is in, so lines are legal in record order. Their stated valid times can go backwards: an event that arrives late, or a correction. The model asks which lines a read as of a valid time may fold. Its design is in [projections and reads](../../projections-and-reads/README.md#the-whole-executable-model-as-of-a-time).

| File | Holds |
|---|---|
| [`ValidTime.tla`](ValidTime.tla) | The rules `EveryReadLegal` and `CorrectionShows` |
| `design.cfg` | Holds in 778 distinct states: a move holds from the later of its stated time and the move before it, and a correction holds from its stated time |
| `stated.cfg` | Breaks `EveryReadLegal` in 3 states: every line holds from its stated time, and a read meets a close with no open before it |
| `clampall.cfg` | Breaks `CorrectionShows` in 3 states: a correction is held back as well, and a read of the time it corrects misses it |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/valid-time design.cfg
```

## The code it is held to

- [The time each line of a node holds from](../../../../../packages/naive/src/platform/graph/valid-time.ts#L14-L21), the variable `MODE`.
