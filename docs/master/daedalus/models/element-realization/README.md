# element-realization

Up: [the master design](../../../README.md)

The model of how a 15288 element is realized ([Standards coverage](../../standards-coverage/README.md), EE-492). One element and two views: a view claims the element in its interface file, drops the claim, is deleted or is built, and a person sets the element aside with a reason or takes the reason back. The gap list may only shrink. The element's state is derived on every read: tailored, unrealized, realized or built. `Truthful` says the coverage check passes only when that state is sound: nothing set aside is realized, and an unrealized element is a listed gap.

| Config | Result |
|---|---|
| design.cfg | holds: `Truthful` in 400 distinct states, with the check reading the views' claims |
| index.cfg | breaks in 3 steps: the element is set aside, a view then claims it, nobody updates the index, and the check passes on an element both set aside and realized |
| bothrule.cfg | breaks in 3 steps: the same path, with the check reading the claims but not refusing an element both set aside and realized |

Today the check reads the index's single `home` field, [K2 and K3 in coverage.ts](../../../../../packages/daedalus/src/standard/coverage.ts#L80-L95), which is the rejected shape: the index.cfg path is open on main until the claims are built. So the claim lives with the view, the index keeps only the element and its tailoring reason, and the check refuses an element that is both set aside and realized. The edge is the architecture graph's `realizes` edge, declared only, as [the realizes model](../realizes/README.md) requires.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> ElementRealization.tla`, or `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/element-realization <cfg>`.
