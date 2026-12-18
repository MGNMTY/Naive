# recommendation

Up: [the master design](../../../README.md)

A lifecycle of [Aspects and the registry](../../aspects-and-registry/README.md).

The code it mirrors today: [the decide move of the decision kind](../../../../../packages/naive/src/engine/kinds/decision.ts#L86-L86). The model itself is not built in code.

[`Recommendation.tla`](Recommendation.tla). Code ranks options in a slot from answers and fresh facts, a person decides, and a pick below the top asks what decided it.

| Config | Result |
|---|---|
| design.cfg | holds: `ByPerson`, `DecidedOnCurrent`, `SurpriseBecomesQuestion` |
| stale.cfg | breaks in 4 steps: an answer or a fact changes after the ranking, and the decide step trusts the old ranking (`DecidedOnCurrent`) |
| nowhy.cfg | breaks in 3 steps: the person picks an option below the top and nobody asks what decided it (`SurpriseBecomesQuestion`) |
| agent.cfg | breaks in 3 steps: an agent's decide lands (`ByPerson`) |

Run with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/recommendation <cfg>`, or `java -cp tla2tools.jar tlc2.TLC -config <cfg> Recommendation.tla` in this folder.
