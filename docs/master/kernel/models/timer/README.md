# Timer work model

Up: [the shared kernel](../../README.md)

A state's timer starts durable work through a host alarm, and the host can crash after the work starts and fire again ([durable work](../../durable-work/README.md)). Timers themselves stay virtual events of replay; what is modelled is the work they start.

| File | Holds |
|---|---|
| [`Timer.tla`](Timer.tla) | The rule `AtMostOnce`: the work a timer starts runs once per entry into its state |
| `design.cfg` | Holds in 6 distinct states: the work is keyed by node, timer and the sequence of the state's entry |
| `unkeyed.cfg` | Breaks `AtMostOnce` in 4 steps: fire, crash before the alarm clears, fire again |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/timer design.cfg
```

Not modelled: re-entry into the state, which gives a new key by design.

## The code it is held to

- [Replay records the earliest timer a state still owes](../../../../../packages/naive/src/platform/graph/machine.ts#L394-L397), what the host's alarm in `Fire` wakes for; the keyed start of EE-502 is not built.
