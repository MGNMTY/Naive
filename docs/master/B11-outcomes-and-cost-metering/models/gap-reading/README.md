A TLA+ model of the gaps on one accepted part as the gap kind runs them at the kernel's door (EE-269, EE-300, EE-525), for [the target and its gaps](../../README.md#55-the-target-and-its-gaps). [TargetGap](../target-gap/README.md) says who may move a gap. This model says what the move is held to.

- `Matches` and `Differs` are the evidence reader's reading. It names the part and the fields it read, and the guards compare them on the business's own nodes: [the readings' guards in gap.ts](../../../../../packages/naive/src/engine/kinds/gap.ts#L132-L152).
- `Reword` is a person changing what the part says, and `Move` is a record the reading read changing. Either makes the gap stale, because it pins the version of both.
- `Answer` is a person's decision on the question the gap asked. `Choose` is that choice reaching the gap: [the choices' guards in gap.ts](../../../../../packages/naive/src/engine/kinds/gap.ts#L153-L161).
- A gap that ends with a changed target is followed by another one on the same part, once the part says something new.

```mermaid
stateDiagram-v2
  [*] --> Unread
  Unread --> Met: the records show the part's value [part accepted, no gap under way, words not already changed]
  Unread --> Open: they do not [same]
  Met --> Open: they no longer do, and a new question is asked
  Open --> Changing: a person answered change-the-thing [read as it is now]
  Open --> Changed: a person answered change-the-target, with a reason [read as it is now]
  Changing --> Met: the records show the part's value
  Changed --> [*]
```

## Files

| File | Holds |
|---|---|
| [`GapReading.tla`](GapReading.tla) | The model: what the part says, what the record says, two gaps and three questions |
| [`design.cfg`](design.cfg) | Every guard on: all five rules hold, 12,672 distinct states |
| [`claimed.cfg`](claimed.cfg) | A reading is taken at its word: `ReadAsItWas` breaks in 2 steps, a match the records do not show |
| [`same-words.cfg`](same-words.cfg) | A new gap may start on any words: `OneDecisionPerWords` breaks in 6 steps, a person is asked again what they already settled |
| [`stale-choice.cfg`](stale-choice.cfg) | A choice does not look at what moved: `ChosenOnWhatIs` breaks in 6 steps, an old answer lands on new evidence |
| [`old-answer.cfg`](old-answer.cfg) | A gap that opens again keeps its question: `AnsweredThisTime` breaks in 9 steps, the answer to last time decides this time |

Each has a test of its name in [`gap-door-test.ts`](../../../../../packages/naive/src/engine/kinds/gap-door-test.ts).

Run TLC on `GapReading.tla` once per config.
