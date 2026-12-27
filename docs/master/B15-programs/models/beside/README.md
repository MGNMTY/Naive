# beside

Up: [the master design](../../../README.md)

What a step that is done again does with a record that is there already ([run it again](../../run-again.md), RA-10 to RA-15). The run before may have made the record or somebody else, a person may stand behind it, and what the step works out now may differ. A person may put words of their own in while the run works, and the process may die once, right after it wrote. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| bs-design.cfg | none | holds, 118 distinct states |
| bs-overwrites.cfg | a new version waits when a person stands behind the one in force (`Wait`) | `InForceUntilYes` breaks |
| bs-forgets.cfg | the new version keeps what a person put in (`Merge`) | `KeepsTheirWords` breaks |
| bs-anybodys.cfg | a step replaces only what it made (`Own`) | `OnlyItsOwn` breaks |
| bs-twice.cfg | a run picked up again looks for the version it left waiting (`Look`) | `OneWaits` breaks |
| bs-nags.cfg | nothing waits when the work came out as before (`News`) | `AsksOnlyForNews` breaks |
| bs-stuck.cfg | the run ends without the answer (`Leave`) | `Ends` breaks |

Not modelled: two steps that fill one record, and a second rerun while the first one's version waits. [`beside-test.ts`](../../../../../packages/naive/src/engine/program/beside-test.ts) holds the last one.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/beside bs-design.cfg`.

## Where the code holds each action

- `TheStepIsDoneAgain`, which `Merge` and `News` decide: [`newVersion` in beside.ts](../../../../../packages/naive/src/engine/program/beside.ts#L39-L44) takes only the fields the step now works out differently, and answers nothing when none differs.
- `MayWrite`, which `Own` decides: [`workedOut` in beside.ts](../../../../../packages/naive/src/engine/program/beside.ts#L24-L33) finds what the step itself wrote there, and answers nothing for a record it never made.
- `Beside`, which `Wait` decides: [`personStandsEffect` in gate-program.ts](../../../../../packages/naive/src/engine/gate-program.ts#L77-L78) says whether a person stands behind the version in force, and [the door](../../../../../packages/naive/src/router/router.ts#L1010-L1012) asks it for a write of a run that does its steps again.
- `TheProcessDies`, which `Look` decides: [`write` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L681-L691) looks at the versions that are there before it writes another.
