# Side-effect model

Up: [the shared kernel](../../README.md)

A side effect runs after its line is admitted, at most once, an irreversible one only after a person approves, and an unknown outcome is read back. A person may try a failed one again, and no try repeats a step that stands. Its design is in [durable work](../../durable-work/README.md#side-effects).

| File | Holds |
|---|---|
| [`SideEffect.tla`](SideEffect.tla) | The rules this model checks |
| `design.cfg` | Holds: AtMostOnce, PersonFirst, Truthful, Tried, OneTry, OwnCancel and Shown |
| `noapproval.cfg` | Breaks `PersonFirst`: an irreversible effect runs without a person |
| `blind.cfg` | Breaks `AtMostOnce`: an unknown outcome is retried and the work happens twice |
| `unkeyed.cfg` | Breaks `AtMostOnce`: replay starts the work again for the same event |
| `samekey.cfg` | Breaks `Tried`: every try has the first one's key, so the engine answers with the old failure |
| `agent.cfg` | Breaks `PersonFirst`: an agent's retry runs on the approval of the try before |
| `twice.cfg` | Breaks `OneTry`: a second retry is taken while a try is under way |
| `recall.cfg` | Breaks `AtMostOnce`: a later try calls a step that stands |
| `drop.cfg` | Breaks `Truthful`: a failed try loses the steps that stand from the try before |
| `oldcancel.cfg` | Breaks `OwnCancel`: a cancel asked of one try stops the next |
| `anysuccess.cfg` | Breaks `Shown`: the success of another run hides the failure |
| `early.cfg` | Breaks `Shown`: the node stops showing the failure before the new try succeeds |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/side-effect design.cfg
```

## The code it is held to

- [A run starts only when it needs no person or a person approved it](../../../../../packages/kernel/src/runs/run-kind.ts#L95), the actions `Hold` and `Start`.
- [An unknown outcome is asked of the world, and no row starts it again](../../../../../packages/kernel/src/runs/run-kind.ts#L85), the action `Unknown`.
