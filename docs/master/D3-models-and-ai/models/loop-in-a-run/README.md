# Loop in a run model

Up: [Models and AI](../../README.md)

One reasoning loop over one step of one program run. The run can finish or be given up while the loop is anywhere. The model asks whether a model is ever called for a run that is over, whether a step can be reported done on a loop that did not pass, and whether every loop ends.

| File | Holds |
|---|---|
| [`LoopInRun.tla`](LoopInRun.tla) | The rules `NoCallAfterTheRun`, `DoneStandsOnTheLoop` and `EveryLoopEnds` |
| `design.cfg` | Holds in 51 distinct states |
| `unasked.cfg` | Breaks `NoCallAfterTheRun` in 4 states: the run is given up, and the loop asks the model again |
| `left-open.cfg` | Breaks `EveryLoopEnds` in 4 states: the run is given up, and nobody closes the loop |
| `on-trust.cfg` | Breaks `DoneStandsOnTheLoop` in 2 states: the step is reported done, and nothing read its loop |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D3-models-and-ai/models/loop-in-a-run design.cfg
```

## The code it is held to

- [Whether the run a loop works for is under way](../../../../../packages/naive/src/engine/kinds/reasoning-loop.ts#L106-L111) is `UnderWay`, which `Begin` and `Spend` ask.
- [The move that ends a loop with its run](../../../../../packages/naive/src/engine/kinds/reasoning-loop.ts#L157-L157) is `TheRunEnded`.
- [What a run asks of its loops before a step is done](../../../../../packages/naive/src/engine/kinds/workflow-run.ts#L182-L182) is `loop = "done"` in `TheStepIsReported`.
