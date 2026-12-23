# Storage need model

The model of [what a record type needs from storage](../../storage-needs.md): one record type in one box, across two releases and two stores. Nothing it models is built yet. What exists today is the declaration it extends: [a record type's data category and paths](../../../../../packages/naive/src/records/record-type.ts#L17-L23).

## Files

| File | Holds |
|---|---|
| [`StorageNeed.tla`](StorageNeed.tla) | The model: a box never holds records of a type its store cannot hold at the release it is pinned to (`HeldMeansFits`) |
| `sn-design.cfg` | Holds in 15 distinct states, depth 5 |
| `sn-nowrite.cfg` | Breaks `HeldMeansFits` in 3 steps: a write is not checked against the store |
| `sn-nopin.cfg` | Breaks `HeldMeansFits` in 3 steps: a pin move is not checked against the records a box holds |
| `sn-mutable.cfg` | Breaks `HeldMeansFits` in 3 steps: a release changes under a box pinned to it |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B7-ownership-and-master-records/models/storage-need sn-design.cfg
```

Not modelled: more than one record type, the six needs one by one, and a store that is retired.
