# kept-no

Up: [the master design](../../../README.md)

What becomes of a person's no after the run it was given to ([a person's no is kept](../../no-is-kept.md), NK-1 to NK-7). One step that asks, over several runs, a record it rests on that changes twice, and a person who says no at most twice and may name a day. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| kn-design.cfg | none | holds, 128 distinct states |
| kn-forgets.cfg | the no is kept (`Keeps`) | `NewsStartsARun` breaks |
| kn-drops.cfg | a run hands the no on (`Carries`) | `NewsStartsARun` breaks |
| kn-deaf.cfg | what the no rested on is looked at (`Looks`) | `NewsIsAsked` breaks |
| kn-words.cfg | the same words are not asked about again (`SameWords`) | `NotAskedAgain` breaks |
| kn-day.cfg | the day a person named is looked at (`Dated`) | `NewsIsAsked` breaks |
| kn-sleeps.cfg | a change or the day starts the run (`Wakes`) | `NewsStartsARun` breaks |

Not modelled: a change while the question stands, which [`Redo.tla`](../redo/Redo.tla) holds.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/kept-no kn-design.cfg`.

## Where the code holds each action

- `SaysNo`, which `Keeps` decides: [`keepNo` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L1230).
- `Starts`, which hands `kept` to the next run: [the step `noes` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L569).
- `StillNo`, which `Looks`, `SameWords` and `Dated` decide: [`stillNo` in kept-no.ts](../../../../../packages/naive/src/engine/program/kept-no.ts#L41) and [`dayCame`](../../../../../packages/naive/src/engine/program/kept-no.ts#L39).
- `Holds`, which `Carries` decides: [`holdBack`](../../../../../packages/naive/src/engine/program/run.ts#L585-L589) and [`standingNoes` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L591-L595), and [the check before a step is worked again](../../../../../packages/naive/src/engine/program/run.ts#L1626-L1630).
- `Due`, which `Wakes` decides: [`shortOf` in due.ts](../../../../../packages/naive/src/engine/due.ts#L334-L347).
