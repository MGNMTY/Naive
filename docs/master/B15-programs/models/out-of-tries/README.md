# out-of-tries

Up: [the master design](../../../README.md)

The model behind [a run out of tries](../../run-lifecycle.md). Two runs write one record type, and a person writes by hand what a run could not.

| Config | Guard left out | Result |
|---|---|---|
| oot-design.cfg | none | holds in 979 distinct states |
| oot-deaf.cfg | a stuck run looks at the record again | `Noticed` breaks: the person writes the record, and the run waits on for good |
| oot-echo.cfg | only a person's write counts | `Bounded` breaks: one run's write wakes the other though no person did anything |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/out-of-tries oot-design.cfg`.

## Where the code holds each action

- `Try`: [the run stops, keeps the version of each record its stuck activity writes, and asks a person](../../../../../packages/naive/src/engine/program/run.ts#L1116-L1124).
- `GoesOn`, which `Notices` and `CountsPrograms` decide: [`freedBy` in open-runs.ts finds a record that changed since, and leaves out a program's own write](../../../../../packages/naive/src/engine/program/open-runs.ts#L80-L86).

## Runtime view: a person writes what the run could not

```mermaid
sequenceDiagram
  participant A as Run A (workflow-run)
  participant D as Record door
  participant B as Run B (workflow-run)
  actor F as Founder
  A->>D: write the record, refused on the last try
  A->>A: keep the version of each record the activity writes, wait
  A-->>F: ask for help with this record
  B->>D: write the same record type
  Note over A: a program wrote it, so A keeps waiting
  F->>D: write the record by hand
  Note over A: a person wrote it, so A may go on
  A->>D: read the record and go on
```

- **Bug path `oot-deaf.cfg`.** The run never looks at the record again. The founder writes it by hand, and the run waits for good.
- **Bug path `oot-echo.cfg`.** Any write counts. Run B's write wakes run A, A's write wakes B, and the two go round though nobody did anything. Only a person's write counts.
- **End state.** The run goes on from the record a person wrote, or still waits and says for what.
