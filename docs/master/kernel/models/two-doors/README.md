# Two doors model

Up: [the shared kernel](../../README.md)

Executable model A sends a message to executable model B: an act in A, admitted in B as an observation (EE-389, [hosts and executable models](../../hosts-and-boxes/README.md)). EE-389 asked for this model before any build.

| File | Holds |
|---|---|
| [`TwoDoors.tla`](TwoDoors.tla) | Rules `Cited` (every observation in B cites a line on A's timeline) and `Once` (B admits a message at most once) |
| `design.cfg` | Holds in 7 distinct states: an outbox sends only committed lines, and B keys each message by executable model and sequence |
| `sendfirst.cfg` | Breaks `Cited` in 2 steps: A sends before it appends, and B holds a fact A never recorded |
| `unkeyed.cfg` | Breaks `Once` in 5 steps: the acknowledgement is lost, the relay retries, and B admits twice |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/two-doors design.cfg
```

Not modelled: more than two executable models, ordering across senders, a closed receiver.

## The code it is held to

- [What an append does](../../../../../packages/kernel/src/ports/timeline.ts#L152-L166), the action `AppendA`, and at the receiver the same message again answered with the line it has, the constant `KEYED`.
- [The relay](../../../../../packages/kernel/src/durable/durable.ts#L126-L154), the actions `Relay` and `Retry`: it runs only for a line that is kept, the constant `OUTBOX`.
- Its bug paths run against that code in [messages-test.ts](../../../../../packages/kernel/src/messages-test.ts).
