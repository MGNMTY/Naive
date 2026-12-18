# argument

Up: [the master design](../../../README.md)

The model of the argument graph, the rationale layer of [Decisions](../../README.md) (part 6, EE-370). Two decisions and two arguments. One argument may be linked from both decisions. Stale is derived from a pin, never stored.

The decide guards it checks extend the decision kind's [decide move](../../../../../packages/naive/src/engine/kinds/decision.ts#L86-L86), which only a person makes today. The `grounds` edge it asks for differs from [the `cites` row of `EDGE_RULES` in propagate.ts](../../../../../packages/naive/src/platform/graph/propagate.ts#L105-L108), which re-pins itself (`link: "auto"`). autolink.cfg is that difference.

| Config | Rule | Result |
|---|---|---|
| design.cfg | all six | holds, 1,128,096 distinct states, no deadlock |
| version.cfg | `DecidedUnderCurrentSchema` | breaks in 6 steps |
| cited.cfg | `DecidedOnCurrentRationale` | breaks in 6 steps |
| autolink.cfg | `DecidedOnCurrentRationale` | breaks in 7 steps |
| depth.cfg | `DepthBounded` | breaks in 3 steps |
| never.cfg | `WaitBounded` | breaks in 2 steps |
| withdrawn.cfg | `NoDeadLink` | breaks in 4 steps |
| unanswered.cfg | `ObjectionsAnswered` | breaks in 3 steps |
| frame.cfg | `ObjectionsAnswered` | breaks in 3 steps: an objection to the question itself is left unanswered |

Run with `node packages/daedalus/scripts/tla.ts docs/master/B6-decisions/models/argument <cfg>`, or with pstack's statechart skill and `view.mjs` for the charts. Checked with TLC 1.7.4 on 2026-12-17.
