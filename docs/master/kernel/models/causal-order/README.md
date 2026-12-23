# Causal order model

Up: [the shared kernel](../../README.md)

Across executable models there is no total order; a message is decided only after the messages that caused it, and every message is decided: admitted, or refused with a line that moves no state. Its design is in [hosts and executable models](../../hosts-and-boxes/README.md).

| File | Holds |
|---|---|
| [`CausalOrder.tla`](CausalOrder.tla) | The rules this model checks |
| `design.cfg` | Holds: Causal and AllDecided (with weak fairness on delivery), 8 distinct states |
| `noafter.cfg` | Breaks `Causal`: a reply carries no `after` and is admitted before the message that caused it |
| `norefusedline.cfg` | Breaks `AllDecided`: a refused message leaves no line at the receiver, so a message that names it in `after` waits forever |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/causal-order design.cfg
```

## The code it is held to

- [A message waits for its sender's previous message to this receiver and for every message in `after`](../../../../../packages/naive/src/platform/graph/messages.ts#L12-L16), the guard on `DeliverB`.
