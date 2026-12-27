# one-question

Up: [the master design](../../../README.md)

What a run does while a question waits for a person ([one open question](../../one-question.md), OQ-1 to OQ-6). Six activities, two of which ask, a person who answers in any order, and one death of the process. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| oq-design.cfg | none | holds, 689 distinct states |
| oq-stops.cfg | other work goes on (`GoesOn`) | `NothingReadyStands` breaks |
| oq-early.cfg | work that needs the answer waits (`Holds`) | `NeedsItWaits` breaks |
| oq-alarm.cfg | a check that looks at what is asked about waits (`Aside`) | `NoFalseAlarm` breaks |
| oq-stale.cfg | a question whose record changed is put again (`Fresh`) | `NoStaleQuestion` breaks |
| oq-order.cfg | the answers are taken in the order written down (`Writes`) | `SameOrderAgain` breaks |
| oq-loses.cfg | an answer that was not taken yet is kept (`Keeps`) | `EachAnswerOnce` breaks |

Not modelled: a record that somebody else changes, which [`Redo.tla`](../redo/Redo.tla) holds.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/one-question oq-design.cfg`.

## Where the code holds each action

- `Turn`, which `GoesOn` decides: [`makeTurns` in turns.ts](../../../../../packages/naive/src/engine/program/turns.ts#L35-L72) sets an activity aside at its question, and only one works at a time.
- `Waits`, which `Holds` decides: [`needAnswer` in turns.ts](../../../../../packages/naive/src/engine/program/turns.ts#L85-L94).
- `aside`, which `Aside` decides: [the check that is made again, in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1657-L1662).
- `PutAgain`, `Take` and `Stand`, which `Fresh`, `Writes` and `Keeps` decide: [`nextAnswer` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1877-L1901) looks at each question whose records changed, then takes one answer in a durable race that keeps which it was.
