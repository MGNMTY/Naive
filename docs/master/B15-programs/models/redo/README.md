# redo

Up: [the master design](../../../README.md)

What a run that asks a person does when a record it read changes ([run it again](../../run-again.md), RA-16 to RA-22). One record may change twice at any moment, a second step rests on the first, a third on neither, and the process may die once. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| rd-design.cfg | none | holds, 36 distinct states |
| rd-stands.cfg | the steps are done again (`Redoes`) | `NothingOldIsAsked` breaks |
| rd-takes.cfg | a yes is held against the record as it is (`Checks`) | `NoYesToOldWork` breaks |
| rd-half.cfg | what follows is done again too (`Chains`) | `InOrder` breaks |
| rd-late.cfg | a second change meanwhile gets another pass (`Again`) | `NothingOldIsAsked` breaks |
| rd-all.cfg | only what rests on the record is done again (`Only`) | `OnlyWhatRests` breaks |
| rd-forgets.cfg | what the run had seen outlives its process (`Journals`) | `NothingOldIsAsked` breaks |

Not modelled: a version a person approved before, which [`Beside.tla`](../beside/Beside.tla) holds, and a run out of tries, which [`OutOfTries.tla`](../out-of-tries/OutOfTries.tla) holds.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/redo rd-design.cfg`.

## Where the code holds each action

- `ItIsLookedAt`, which `Checks` and `Journals` decide: [`movedIn` in redo.ts](../../../../../packages/naive/src/engine/program/redo.ts#L8-L12) compares what the run's own journal says it saw with the records as they are.
- `TheFirstAgain` and `TheSecondAgain`, which `Redoes`, `Only`, `Chains` and `Again` decide: [`redo` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1279-L1319) does the tasks again, and starts another pass for a change that is not its own.
- `APersonSaysYes`: [`person` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1107-L1107) takes a yes only to a record that reads as it did when it was asked about.
