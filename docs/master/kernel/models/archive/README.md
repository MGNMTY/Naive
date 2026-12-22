# Archive model

Up: [the shared kernel](../../README.md)

Sealed segments move to the archive with their root and checkpoint; replay from the checkpoint equals replay of every line. Its design is in [the timeline](../../timeline/README.md#archiving-old-segments).

| File | Holds |
|---|---|
| [`Archive.tla`](Archive.tla) | The rules this model checks |
| `design.cfg` | Holds: SameState and NothingLost |
| `offbyone.cfg` | Breaks `SameState`: the checkpoint is taken one line before the segment's end |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/archive design.cfg
```

## The code it is held to

- [The checkpoint folds every line up to and including the segment's last](../../../../../packages/naive/src/platform/graph/archive.ts#L7-L11), the action `Seal`.
