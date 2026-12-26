# Cancel model

Up: [the shared kernel](../../README.md)

A cancel stops new steps at the next boundary and compensates finished reversible steps before the run ends cancelled. Its design is in [durable work](../../durable-work/README.md#cancelling).

| File | Holds |
|---|---|
| [`Cancel.tla`](Cancel.tla) | The rules this model checks |
| `design.cfg` | Holds: NoStartAfterCancel, Undone and NothingInFlight |
| `nocheck.cfg` | Breaks `NoStartAfterCancel`: the program does not read its run's state at the boundary |
| `nocomp.cfg` | Breaks `Undone`: cancel ends without undoing a finished reversible step |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/cancel design.cfg
```

## The code it is held to

- [A step starts only if nobody cancelled the run](../../../../../packages/kernel/src/durable/durable.ts#L134-L134), the guard `CHECK` puts on `Start`.
- [Finished steps that can be undone are undone, newest first](../../../../../packages/kernel/src/durable/durable.ts#L163-L163), the action `Compensate`.
