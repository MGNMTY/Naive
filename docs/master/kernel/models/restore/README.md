# Restore model

Up: [the shared kernel](../../README.md)

A host can be restored to an earlier point after a line's receipt or message has left. Each line is shipped to storage outside the host before anything about it leaves, and a restore replays the shipped lines. Its design is in [the timeline](../../timeline/README.md#a-restore-loses-nothing-anyone-was-told).

| File | Holds |
|---|---|
| [`Restore.tla`](Restore.tla) | The rules this model checks |
| `design.cfg` | Holds: NoMessageDropped and ToldIsKept, 505 distinct states, up to three acts and two restores |
| `leavefirst.cfg` | Breaks `ToldIsKept`: a receipt leaves before its line is shipped, and a restore loses the line |
| `frombackup.cfg` | Breaks `NoMessageDropped`: a restore from the host's backup reuses a sequence, and the receiver drops the new message as a copy |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/restore design.cfg
```

## The code it is held to

- [Nothing about a line leaves before the line is shipped](../../../../../packages/naive/src/platform/graph/compare-append.ts#L126), the constant `SHIPFIRST`.
- [A restore starts from every shipped line and refuses a gap](../../../../../packages/naive/src/platform/graph/compare-append.ts#L130-L134), the constant `FROMSHIPPED`.
