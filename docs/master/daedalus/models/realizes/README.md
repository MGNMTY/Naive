# realizes

Up: [the master design](../../../README.md)

The model of the `realizes` edge ([D14](../../../D14-the-build-method-in-effect/README.md), EE-354): a module realizes the view that declares it, and its edge pins the version of the view it was built against. The rule it checks is [the `realizes` row of `EDGE_RULES` in propagate.ts](../../../../../packages/naive/src/platform/graph/propagate.ts#L121-L124), and [`Realizes.lean`](../../../../../packages/naive/lean/Naive/Graph/Realizes.lean) proves the same row.

| Config | Result |
|---|---|
| design.cfg | holds: `Truthful` and `NoFalseAlarm` in 18 distinct states |
| goneonly.cfg | breaks in 1 step: the view is deleted from main, reads as a node nothing knows (stage absent, no version), and a row that orphans only on gone leaves the module sound |
| autolink.cfg | breaks in 2 steps: the view is edited, the edge re-pins itself, and the module reads sound while its code was built against the old view |

So the row raises `orphaned` on absent as well as gone, and the edge is declared only: its pin moves only when a build lands and declares it. The propagation model ([graph-propagation](../../../A1-the-box-and-its-zones/models/graph-propagation/Propagate.tla)) is unchanged and still holds on its four graphs, because the row reads only the view's stage and pin, which propagation never changes.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> Realizes.tla`, or `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/realizes <cfg>`.
