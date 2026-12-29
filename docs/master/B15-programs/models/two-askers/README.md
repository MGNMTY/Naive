# two-askers

Up: [the master design](../../../README.md)

The model behind [two questions about one field](../../run-lifecycle.md). Three processes each ask a person about one field of one record, and the person answers in any order.

| Config | Guard left out | Result |
|---|---|---|
| ta-design.cfg | none | holds |
| ta-unseen.cfg | an answer is judged by the record as it stands | `NothingUnseen` breaks: the first answer is written, and the second writes over it though its question never showed it |
| ta-dropped.cfg | an answer that crossed another puts the question again | `NoneDropped` breaks: the first answer is written, and the second is thrown away |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/two-askers ta-design.cfg`.

## Where the code holds each action

- `Crossed`, which `AsksAgain` decides: [an answer to a question whose record no longer waits is held against the fields somebody else changed](../../../../../packages/naive/src/engine/program/run.ts#L1244-L1249). What a plain yes would set counts as what the person said, and its state counts only while the record can still take that step.
- `ReadsAgain`: [a question put again shows the record as it stands, also when the process no longer asks for it](../../../../../packages/naive/src/engine/program/run.ts#L1109-L1109).

## Runtime view: two processes ask who manages one project

```mermaid
sequenceDiagram
  participant A as Run A (workflow-run)
  participant B as Run B (workflow-run)
  participant D as Record door
  actor F as Founder
  A->>F: who manages p-1? Nobody yet
  B->>F: who manages p-1? Nobody yet
  F-->>A: Ada
  A->>D: write p-1, managed by Ada
  F-->>B: Bo
  B->>D: read p-1
  Note over B: the manager changed since B asked
  B->>F: it is Ada now. Who manages p-1?
  F-->>B: Bo
  B->>D: write p-1, managed by Bo
```

- **Bug path `ta-unseen.cfg`.** Run B writes Bo over Ada, and the founder was never shown that Ada stood there.
- **Bug path `ta-dropped.cfg`.** Run B finds a manager on record, takes its question as settled and ends. The founder said Bo, and Bo is nowhere. The runner did this until EE-618.
- **End state.** Every question is answered, and the field holds the last answer the person gave to a question that showed what stood. A no, or saying what already stands, ends the question at once.
