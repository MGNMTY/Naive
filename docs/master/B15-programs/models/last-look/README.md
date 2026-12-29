# last-look

Up: [the master design](../../../README.md)

The model behind [the last look](../../run-lifecycle.md). A run changes the records of one type, while other processes go on making more of them.

| Config | Guard left out | Result |
|---|---|---|
| ll-design.cfg | none | holds in 92 distinct states |
| ll-nolook.cfg | the run looks once more before it says done | `NoneMissed` breaks in 3 steps: a record is made after the run read, and the run says done |
| ll-asksall.cfg | it goes back for the new records alone | `AskedOnce` breaks in 4 steps: the second try asks about the first record again |
| ll-forever.cfg | out of tries, it asks a person | `Bounded` breaks: a record comes after each try, and the run goes round without end |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/last-look ll-design.cfg`.

## Where the code holds each action

- `Work`: [each task that changes or judges records keeps the ids it was shown](../../../../../packages/naive/src/engine/program/run.ts#L1297-L1299).
- `Finish` and `GoesBack`, which `LooksAgain` decides: [`appearedSince` names the live records that came since](../../../../../packages/naive/src/engine/program/run.ts#L403-L413). The run asks it [after each activity](../../../../../packages/naive/src/engine/program/run.ts#L1453-L1456) and [once more when every activity is met](../../../../../packages/naive/src/engine/program/run.ts#L1592-L1605).
- `OnlyNew`: [a task that goes back only for new records leaves out what it was shown before](../../../../../packages/naive/src/engine/program/run.ts#L1011-L1011).
- `AsksPerson`, which `StopsToAsk` decides: [out of tries, the run asks a person to go on or to end it](../../../../../packages/naive/src/engine/program/run.ts#L1596-L1600).

## Runtime view: a record comes while the run works

```mermaid
sequenceDiagram
  participant A as Run A (workflow-run)
  participant D as Record door
  participant B as Run B (workflow-run)
  actor F as Founder
  A->>D: read the projects, p-1
  A->>F: who manages p-1?
  B->>D: make p-2
  F-->>A: a name for p-1
  A->>D: write p-1
  A->>D: read the projects, p-1 and p-2
  Note over A: p-2 came since it read, so it is not done
  A->>F: who manages p-2?
  F-->>A: a name for p-2
  A->>D: write p-2
  A->>D: read the projects, nothing new
  Note over A: done
```

- **Bug path `ll-nolook.cfg`.** The run writes p-1 and says done. Run B says done too, and nobody is told that p-2 has no manager.
- **Bug path `ll-asksall.cfg`.** The run goes back to its tasks from the start, and the founder is asked about p-1 again.
- **Bug path `ll-forever.cfg`.** Run B makes one more project after each try, and run A never stops.
- **End state.** Every record that was there when the run said done was worked on, or a person ended the run. A record made after that waits for the process to start again.
