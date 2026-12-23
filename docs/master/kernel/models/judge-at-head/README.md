# Judge at head model

Up: [the shared kernel](../../README.md)

Compare and append at the executable model's last sequence: a judgment is good only while no line has landed since it read, because harm can reach a read node through a node whose sequence does not move, and a new edge can add a node the judgment never saw. Its design is in [the door](../../door-and-entry-classes/README.md#compare-and-append-at-the-models-head).

| File | Holds |
|---|---|
| [`JudgeAtHead.tla`](JudgeAtHead.tla) | The rules this model checks |
| `design.cfg` | Holds: LegalWhereItLands and Answered, 11 distinct states |
| `designlink.cfg` | Holds the same with a new edge added while a writer waits |
| `twohops.cfg` | Breaks `LegalWhereItLands`: expected per node misses harm that reaches b from c |
| `newedge.cfg` | Breaks `LegalWhereItLands`: expected per node misses a node a new edge adds |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/judge-at-head design.cfg
```

## The code it is held to

- [An append lands only at the model's last sequence the writer read](../../../../../packages/naive/src/platform/graph/compare-append.ts#L12-L13), the test `Moved` in `Append1`.
