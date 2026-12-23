# Timer work model

Up: [the shared kernel](../../README.md)

A state's timer starts durable work through a host alarm, and the host can crash after the work starts and fire again ([durable work](../../durable-work/README.md)). Timers themselves stay virtual events of replay; what is modelled is the work they start.

| File | Holds |
|---|---|
| [`Timer.tla`](Timer.tla) | The rules `AtMostOnce` and `EveryDueRuns`: the work of each due date starts exactly once |
| `design.cfg` | Holds in 11 distinct states: the work is keyed by node, timer, the sequence of the last line and the due date |
| `unkeyed.cfg` | Breaks `AtMostOnce` in 4 steps: fire, crash before the alarm clears, fire again |
| `nodue.cfg` | Breaks `EveryDueRuns` in 5 states: the key leaves the due date out, so a weekly timer's second week finds the first week's run and never starts |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/timer design.cfg
```

## The code it is held to

- [Replay records the earliest timer a state still owes](../../../../../packages/naive/src/platform/graph/machine.ts#L481-L486), what the host's alarm in `Fire` wakes for; the keyed start of EE-502 is not built.
- [The key of the work a timer starts](../../../../../packages/naive/src/platform/graph/timers.ts#L57), the variables `KEYED` and `DUE`.
