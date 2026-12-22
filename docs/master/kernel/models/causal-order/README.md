# Causal order model

Up: [the shared kernel](../../README.md)

Across boxes there is no total order; a message is admitted only after the messages that caused it, and every message arrives. Its design is in [hosts and boxes](../../hosts-and-boxes/README.md).

| File | Holds |
|---|---|
| [`CausalOrder.tla`](CausalOrder.tla) | The rules this model checks |
| `design.cfg` | Holds: Causal and AllAdmitted (with weak fairness on delivery) |
| `noafter.cfg` | Breaks `Causal`: a reply carries no `after` and is admitted before the message that caused it |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/causal-order design.cfg
```

## The code it is held to

- [The outbox relay's chart](../../hosts-and-boxes/README.md#behavior-1).
