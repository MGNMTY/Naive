# Content change model

Up: [the shared kernel](../../README.md)

A node can change what it says without changing its state. The model asks whether what stands approved is still what a person agreed to. Its design is in [the door](../../door-and-entry-classes/README.md#a-change-to-what-a-person-approved).

| File | Holds |
|---|---|
| [`ContentChange.tla`](ContentChange.tla) | The rule `ApprovedIsAgreed` |
| `design.cfg` | Holds in 16 distinct states: a change is judged from the state before the write, and in a settled state only a person's lands |
| `keepstate.cfg` | Breaks `ApprovedIsAgreed` in 3 states: a write that keeps the state passes whatever it changes, as `recordAdmission` in `packages/naive/src/engine/kinds/record-kind.ts` does |
| `carried.cfg` | Breaks `ApprovedIsAgreed` in 3 states: a write that also moves the state is judged for the move alone |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/content-change design.cfg
```

## The code it is held to

- [What the door says of a content change](../../../../../packages/kernel/src/door/content-change.ts#L51-L58), the action `MayChange`. What named parties agreed to is refused to everyone there, which is tighter than the model and held by `content-change-test.ts`.
