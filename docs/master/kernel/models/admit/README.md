# Admission model

Up: [the shared kernel](../../README.md)

Two writers race on one node at the door. The door judges each event against the node's state, then the timeline appends it.

| File | Holds |
|---|---|
| [`Admit.tla`](Admit.tla) | The rule `NoAnomaly`: every line on the timeline is a move the node could make where replay meets it |
| `design.cfg` | Holds in 10 distinct states: the append names the head the door read and is refused when it moved, so the writer is judged again |
| `nocas.cfg` | Breaks `NoAnomaly` in 4 steps: both writers are judged against `open`, both lines land, and replay meets `drop` in `done` |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/admit design.cfg
```

Not modelled: more than two writers, guards, authority. `router.ts` reads a stored worker outside the record's lock and writes later, the same shape as `nocas.cfg`, so its write names the version it read. [`worker-end-test.ts`](../../../../../packages/naive/src/interfaces/tests/worker-end-test.ts) replays that path: a copy judged while the worker was active, written after it ended.

## The code it is held to

- [The router reads the stored worker outside the record's lock and judges it](../../../../../packages/naive/src/router/router.ts#L740-L742), the action `Judge`; the write that follows is the action `Log`, and the version read is its expected head.
