# rerun

Up: [the master design](../../../README.md)

The model behind [running a process again from one of its steps](../../run-again.md). One run that is over, a person who names its last step, records that may stop passing before the new run looks, somebody else who may start the same process, and one death. The table of configurations is [on that page](../../run-again.md#statechart-and-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/rerun rr-design.cfg`.

## Where the code holds each action

- `APersonAsks`, which `PersonOnly` decides: [who may ask, and for which run and step](../../../../../packages/naive/src/engine/program/start.ts#L93-L102).
- `APersonAsks`, which `Claim` decides: [a rerun is refused while a run is open](../../../../../packages/naive/src/engine/program/run.ts#L1469).
- `TheMarkIsWritten`, which `Together` decides: [the opening carries the rerun](../../../../../packages/naive/src/engine/program/run.ts#L1482).
- `ItDecidesWhatToCarry`, which `Recheck` and `Chain` decide: [each step is held to its exit check, and to what it rests on](../../../../../packages/naive/src/engine/program/rerun.ts#L58-L64).
- `ItDecidesWhatToCarry`, which `Follow` decides: [a step worked out from the named one is left out](../../../../../packages/naive/src/engine/program/rerun.ts#L46-L49).
