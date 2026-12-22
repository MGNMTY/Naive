# Closing receiver model

Up: [the shared kernel](../../README.md)

A message arrives at an executable model that is paused or closing. A person can still resume it or cancel the close, so it answers "not now" and the relay retries up to a bound. Only a deleted receiver refuses. The model covers what the door answers from the receiver's state, not a guard that refuses a message the receiver judged. Its design is in [hosts and executable models](../../hosts-and-boxes/README.md).

| File | Holds |
|---|---|
| [`ClosingReceiver.tla`](ClosingReceiver.tla) | The rules this model checks |
| `design.cfg` | Holds: RefusedMeansDeleted and Ends (with weak fairness on the relay), 35 distinct states |
| `refuseclosing.cfg` | Breaks `RefusedMeansDeleted`: a paused or closing receiver refuses, and the message is lost though the receiver can come back |
| `nobound.cfg` | Breaks `Ends`: with no bound, a message to a receiver that stays paused is retried forever |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/closing-receiver design.cfg
```

## The code it is held to

- [What a receiver's door answers, by its state](../../../../../packages/naive/src/platform/graph/messages.ts#L39-L40), the constant `NOTNOW`.
- [The relay stops at its bound and the message goes stale](../../../../../packages/naive/src/platform/graph/messages.ts#L27-L31), the constant `BOUND`.
