# Chained timer model

Up: [the shared kernel](../../README.md)

A deadline can start another deadline: a limit passes, and a grace period starts. A timer that fires is a virtual event of replay and never a line, so the second date is on no line. The model asks whether a release can move a grace period that is already running. Its design is in [the machine](../../the-machine/README.md#timers).

| File | Holds |
|---|---|
| [`ChainedTimer.tla`](ChainedTimer.tla) | The rule `StartedStays`: a grace period that has started keeps its date |
| `design.cfg` | Holds in 86 distinct states: the release check compares the state and the dates it waits on |
| `stateonly.cfg` | Breaks `StartedStays` in 3 states: the check compares states alone, and a release that shortens the grace ships unseen |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/chained-timer design.cfg
```

A release that changes the grace before it starts applies to it: only a date someone could already plan by is held.

## The code it is held to

- [A release compares the state and the dates it waits on](../../../../../packages/naive/src/platform/graph/timers.ts#L49-L52), the variable `PENDING`.
