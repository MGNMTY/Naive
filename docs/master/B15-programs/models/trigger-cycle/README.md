# Trigger-cycle model

The model of [B15 8.3](../../README.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles): record-state triggers form a graph over processes, a static check refuses a cycle, and the runs one outside event can fire stay under a bound. [`TriggerCycle.tla`](TriggerCycle.tla) is the model, and its configurations sit beside it.

The model's `CheckOn` is [`triggerCycles` in check-programs](../../../../../packages/naive/src/checks/check-programs.ts#L364-L368): an edge runs from a program that writes a record type to each other program with a record-state trigger on it, a program with a person step sends no edge, and a schedule trigger is no edge. [`check-programs` fails on every cycle it returns](../../../../../packages/naive/src/checks/check-programs.ts#L472-L480), naming the programs around it. A record-state trigger names its record type by [the imported handle](../../../../../packages/naive/src/engine/program/program.ts#L626-L633) (EE-483). [`check-programs-triggers-test.ts`](../../../../../packages/naive/src/checks/check-programs-triggers-test.ts) runs tc-design, tc-acyclic and the two breaks as cases. The machine also refuses a cycle among the derived kinds: [the derived pass fails a cycle among kinds, so it walks once](../../../../../packages/statechart/src/machine.ts#L877-L889).

## Files

| File | Holds |
|---|---|
| [`TriggerCycle.tla`](TriggerCycle.tla) | The model: a cycle installs nothing when the check is on, an acyclic graph stays under the bound, and a cycle with no check runs past any bound |
| `tc-acyclic.cfg`, `tc-design.cfg`, `tc-nocheck.cfg` | Acyclic and design hold; no-check breaks `RunsBounded` |

## Runtime view: a builder writes three programs that start each other

```mermaid
sequenceDiagram
  actor B as Builder
  participant C as check-programs
  participant P as Programs a, b and c
  B->>P: a starts on c's record, b on a's, c on b's
  B->>C: run the check
  C->>C: draw an edge from each writer to each program its record starts
  C-->>B: fail, naming a, b and c
  B->>P: put a person step or a schedule in the ring
  B->>C: run the check again
  C-->>B: pass
```

- **Bug path `tc-nocheck.cfg`.** Nothing looks at the ring. One request starts a, its write starts b, b's starts c and c's starts a again, past any bound.
- **End state.** No ring of record-state triggers is in the shipped programs, so one outside event starts a bounded number of runs.
