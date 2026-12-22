# Guard read model

Up: [the shared kernel](../../README.md)

A guard that reads another node is only true while that node has not moved, so compare and append names every node the judgment read, not only the node the line writes. Its design is in [the door](../../door-and-entry-classes/README.md#compare-and-append-names-what-was-read).

| File | Holds |
|---|---|
| [`GuardRead.tla`](GuardRead.tla) | The rules this model checks |
| `design.cfg` | Holds: LegalWhereItLands |
| `ownnode.cfg` | Breaks `LegalWhereItLands`: the append names only the written node, so a writer judged while its dependency was open lands after the dependency closed |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/guard-read design.cfg
```

## The code it is held to

- [The nodes that moved since the writer read them](../../../../../packages/naive/src/platform/graph/compare-append.ts#L21-L22), the action `Log`.
