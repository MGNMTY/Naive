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

- [The kind contract's `SideEffect`](../../../../../packages/naive/src/platform/graph/kind-aspects.ts), whose type refuses an irreversible effect without a person's approval.
