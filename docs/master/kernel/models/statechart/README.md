# Statechart model

Up: [the shared kernel](../../README.md)

One node kind as a real statechart ([the machine](../../the-machine/README.md)): a compound state `open` with two parallel regions, a `paused` state that resumes through history, and a done event when both regions finish.

| File | Holds |
|---|---|
| [`Statechart.tla`](Statechart.tla) | Rules `Legal` (a legal configuration), `NoLostWork` (resume restores the children), `DoneOnlyWhenAllFinal` |
| `design.cfg` | Holds in 59 distinct states |
| `noexit.cfg` | Breaks `Legal` in 3 steps: pause leaves the children active under `paused` |
| `nohistory.cfg` | Breaks `NoLostWork` in 5 steps: a paused review resumes as a fresh draft |
| `earlydone.cfg` | Breaks `DoneOnlyWhenAllFinal` in 4 steps: the done event fires when only one region is final |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/statechart design.cfg
```

Not modelled: deep history, guards, conflicting transitions at two levels.

## The code it is held to

- [A state may sit in a parent, hold regions and act on entry and exit](../../../../../packages/naive/src/platform/graph/machine.ts#L198-L198), the state tree of EE-499. `Pause`, `Resume` and `DoneOpen` are rows of the example kind in [`machine-statechart-test.ts`](../../../../../packages/naive/src/platform/graph/machine-statechart-test.ts), whose tests noexit, nohistory and earlydone are the three bug paths.
