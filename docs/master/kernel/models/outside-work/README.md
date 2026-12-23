# Outside work model

Up: [the shared kernel](../../README.md)

One run of a program with three steps, while the host may stop in the middle of a call, the workflow engine may lose its memory twice, and a person may cancel at any time. The models of [one call](../side-effect/README.md) and [one cancel](../cancel/README.md) each hold alone; this one asks whether they still hold together. Its design is in [durable work](../../durable-work/README.md#side-effects).

| File | Holds |
|---|---|
| [`OutsideWork.tla`](OutsideWork.tla) | The rules this model checks |
| `design.cfg` | Holds in 298 distinct states: AtMostOnce, DoneIsTrue, NamesWhatStands and Undone |
| `noticket.cfg` | Breaks `AtMostOnce` in 4 states: a call that a stopped host may have made is made again |
| `nodoubt.cfg` | Breaks `AtMostOnce` in 5 states: an engine that forgot the run starts its steps again |
| `askfirst.cfg` | Breaks `NamesWhatStands` in 6 states: the engine forgot the run, stops asking at the cancel, and the run ends without naming a payment that stands |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/outside-work design.cfg
```

## The code it is held to

- [A call is made only with a ticket this process issued](../../../../../packages/kernel/src/durable/durable.ts#L139-L139), the constant `TICKET`.
- [An engine that forgot the run asks the world about every step](../../../../../packages/kernel/src/durable/durable.ts#L154-L154), the constants `DOUBT` and `ASKALL`.
