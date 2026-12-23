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

- `FindsItMissing`: [the runner names what the closed guards read](../../../../../packages/naive/src/engine/program/run.ts#L1267-L1270), and [`runLine` records it incomplete, never failed](../../../../../packages/naive/src/engine/program/start.ts#L57-L65).
- `IsDueAgain`, and what `FromEnd` decides: [`shortOf` in due.ts counts a write from when the run began, and leaves out the run's own](../../../../../packages/naive/src/engine/due.ts#L331-L334).
- `row` and what `Bounds` decides: [the runs in a row since the last write by hand](../../../../../packages/naive/src/engine/due.ts#L333-L336), after which [the loop asks](../../../../../packages/naive/src/engine/loop.ts#L201).

The bound is three in the code and two in the model. The model leaves out clock slots: a program with a schedule also comes round at its next one.
