# answer-again

Up: [the master design](../../../README.md)

The model behind [an answer a person changes](../../run-lifecycle.md). A process asks the same question again, and the old answer stands until a new one is taken.

| Config | Guard left out | Result |
|---|---|---|
| aa-design.cfg | none | holds |
| aa-withdraws.cfg | the old answer stands until a new one | breaks: nothing is in force while the question is open |
| aa-secondrun.cfg | the run that asked goes on itself | breaks: a stop after the answer leaves the rest built on the old one |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/answer-again aa-design.cfg`.

## Where the code holds each action

- `AskAgain`: [`runProgram` in run.ts refuses it while the process is under way](../../../../../packages/naive/src/engine/program/run.ts#L1387), and a run started for it carries the question.
- `Answers` and `Leaves`, which `OldStands` decides: [the run asks that question first, about the live record, and says that a no leaves it as it is](../../../../../packages/naive/src/engine/program/run.ts#L1249-L1253).
- `Works`, which `SameRun` decides: [the same run then goes through the process's activities](../../../../../packages/naive/src/engine/program/run.ts#L1256-L1258).

## Runtime view: a founder changes an answer after the process ended

```mermaid
sequenceDiagram
  actor F as Founder
  participant C as Command line
  participant R as Run (workflow-run)
  participant D as Record door
  F->>C: change the answer to one question
  C->>R: start a run that carries the question
  Note over R: refused while a run of the process is under way
  R-->>F: ask that question first, showing the live record
  alt the founder gives a new answer
    F->>R: the new answer
    R->>D: write it over the old one
    R->>R: go through the process's activities in the same run
  else the founder says no
    F->>R: no
    Note over D: the old answer is still in force
  end
```

- **Bug path `aa-withdraws.cfg`.** The old answer is taken back when the question is asked. The founder closes the laptop without answering, and the business has no answer in force. The old one stands until the new one is written.
- **Bug path `aa-secondrun.cfg`.** The answer is taken by one run and the rest is left to another. The first stops after the write, nobody starts the second, and later records stay built on the old answer. One run does both.
- **End state.** Either the old answer, or the new one with the rest worked out from it.
