# Side-effect model

Up: [the shared kernel](../../README.md)

A side effect runs after its line is admitted, at most once, an irreversible one only after a person approves, and an unknown outcome is read back. Its design is in [durable work](../../durable-work/README.md#side-effects).

| File | Holds |
|---|---|
| [`SideEffect.tla`](SideEffect.tla) | The rules this model checks |
| `design.cfg` | Holds: AtMostOnce, PersonFirst and Truthful |
| `noapproval.cfg` | Breaks `PersonFirst`: an irreversible effect runs without a person |
| `blind.cfg` | Breaks `AtMostOnce`: an unknown outcome is retried and the work happens twice |
| `unkeyed.cfg` | Breaks `AtMostOnce`: replay starts the work again for the same event |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/side-effect design.cfg
```

## The code it is held to

- [A run starts once, and an irreversible one waits for a person](../../../../../packages/naive/src/platform/graph/side-effect-run.ts#L17-L17), the actions `Hold` and `Start`.
- [An unknown outcome is read back, never retried](../../../../../packages/naive/src/platform/graph/side-effect-run.ts#L21-L21), the action `Reconcile`.
