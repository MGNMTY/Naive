# Run start model

Up: [Programs](../../README.md)

A program needs a record before it runs. At the kernel's door its start is a signed event, and the sender could put anything in it. The model asks whether a run starts only on a record a person stands behind at that moment, and whether a rerun carries only the steps the run before it settled.

| File | Holds |
|---|---|
| [`RunStart.tla`](RunStart.tla) | The rules `StartsOnWhatIsLive` and `RerunCarriesOnlyProven`, over one record, a run and its rerun |
| `design.cfg` | Holds in 54 distinct states: both guards read the graph and never the write |
| `claimed.cfg` | Breaks `StartsOnWhatIsLive` in 2 states: the start says the program is ready, and there is no record |
| `drafts.cfg` | Breaks `StartsOnWhatIsLive` in 3 states: a record somebody only proposed counts as there |
| `carried.cfg` | Breaks `RerunCarriesOnlyProven` in 6 states: the rerun names a step as proven that the failed run never settled |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/run-start design.cfg
```

## The code it is held to

- [The guard a start asks](../../../../../packages/naive/src/engine/kinds/workflow-run.ts#L177-L180) is `There`, through the lock the kind is made with.
- [The guard a rerun asks](../../../../../packages/naive/src/engine/kinds/workflow-run.ts#L207-L216) is `carried \subseteq first.settled`.
