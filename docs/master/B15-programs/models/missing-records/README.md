# missing-records

Up: [the master design](../../../README.md)

The model behind [a run that finds its records missing](../../grammar-and-packs.md#92-runtime-view-a-loop-tick-starts-a-due-program). Two programs each wait on a record, a run of one may write what the other one watches, and a person writes twice by hand. [`MissingRecords.tla`](MissingRecords.tla) is the model.

| Config | What it allows | Result |
|---|---|---|
| mr-design.cfg | the design | holds: `NothingFailed`, `Bounded` and `Noticed` in 19,603 distinct states |
| mr-failed.cfg | the line says failed | `NothingFailed` breaks in 3 steps: a person is asked to repeat what never failed |
| mr-deaf.cfg | nothing starts it again | `Noticed` breaks: the record is there and the program waits for ever |
| mr-end.cfg | only writes after the run's line count | `Noticed` breaks: the record arrives between the read and the line, and is never seen |
| mr-echo.cfg | no bound on runs that programs start | `Bounded` breaks: the two start each other without end |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/missing-records mr-design.cfg`.

## Where the code holds each action

- `FindsItMissing`: [the runner names what the closed guards read](../../../../../packages/naive/src/engine/program/run.ts#L1369-L1370), once nothing is left that a person is asked for (EE-544), and [`runLine` records it incomplete, never failed](../../../../../packages/naive/src/engine/program/start.ts#L55-L64).
- `IsDueAgain`, and what `FromEnd` decides: [`shortOf` in due.ts counts a write from when the run began, and leaves out the run's own](../../../../../packages/naive/src/engine/due.ts#L331-L334).
- `row` and what `Bounds` decides: [the runs in a row since the last write by hand](../../../../../packages/naive/src/engine/due.ts#L333-L336), after which [the loop asks](../../../../../packages/naive/src/engine/loop.ts#L201).

The bound is three in the code and two in the model. The model leaves out clock slots: a program with a schedule also comes round at its next one.

## Runtime view: a run finds its records missing

Trigger: the loop starts a due program whose entry guards need a record nobody has written. Actors: the loop and the runner (code), a person outside. The steps are in [grammar-and-packs.md, 9.2](../../grammar-and-packs.md#92-runtime-view-a-loop-tick-starts-a-due-program).

1. The runner starts the run: workflow-run, absent to running. No entry guard holds, so it ends the run: running to incomplete, with the record types the closed guards read.
2. The run log keeps the line. The loop asks nobody, because nothing failed.
3. A person writes the record through the door. At the next tick due finds a write to one of those types after the run began, and the loop starts a new run.
4. End state: the new run is finished, and the old one stays incomplete.

Failure path, from the models' bug paths:

- `mr-end.cfg`: the person writes the record while the first run is still ending. Counting only writes after its line would lose the record, so a write counts from when the run began.
- `mr-echo.cfg`: two programs wait on each other, and each writes something the other one waits for. After three such runs in a row with no write by hand between them, a person is asked.
- `mr-failed.cfg` and `mr-deaf.cfg`: the line says failed, so a person is asked to repeat what never failed, or nothing starts the program again at all.
