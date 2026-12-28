# Trigger-cycle model

The model of [B15 8.3](../../README.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles): record-state triggers form a graph over processes, a static check refuses a cycle, and the runs one outside event can fire stay under a bound. [`TriggerCycle.tla`](TriggerCycle.tla) is the model; its configurations live beside the other lifecycle configurations, in [`../run-lifecycle/`](../run-lifecycle/), where they resolve to this module by folder.

<<<<<<< HEAD
The model's `CheckOn` is [`triggerCycles` in check-programs](../../../../../packages/naive/src/checks/check-programs.ts#L307-L311): an edge runs from a program that writes a record type to each other program with a record-state trigger on it, a program with a person step sends no edge, and a schedule trigger is no edge. [`check-programs` fails on every cycle it returns](../../../../../packages/naive/src/checks/check-programs.ts#L399-L407), naming the programs around it. A record-state trigger names its record type by [the imported handle](../../../../../packages/naive/src/engine/program/program.ts#L569-L576) (EE-483). [`check-programs-triggers-test.ts`](../../../../../packages/naive/src/checks/check-programs-triggers-test.ts) runs tc-design, tc-acyclic and the two breaks as cases. The machine also refuses a cycle among the derived kinds: [the derived pass fails a cycle among kinds, so it walks once](../../../../../packages/statechart/src/machine.ts#L877-L889).
=======
The model's `CheckOn` is [`triggerCycles` in check-programs](../../../../../packages/naive/src/checks/check-programs.ts#L317-L321): an edge runs from a program that writes a record type to each other program with a record-state trigger on it, a program with a person step sends no edge, and a schedule trigger is no edge. [`check-programs` fails on every cycle it returns](../../../../../packages/naive/src/checks/check-programs.ts#L425-L433), naming the programs around it. A record-state trigger names its record type by [the imported handle](../../../../../packages/naive/src/engine/program/program.ts#L602-L609) (EE-483). [`check-programs-triggers-test.ts`](../../../../../packages/naive/src/checks/check-programs-triggers-test.ts) runs tc-design, tc-acyclic and the two breaks as cases. The machine also refuses a cycle among the derived kinds: [the derived pass fails a cycle among kinds, so it walks once](../../../../../packages/statechart/src/machine.ts#L877-L889).
>>>>>>> origin/main

## Files

| File | Holds |
|---|---|
| [`TriggerCycle.tla`](TriggerCycle.tla) | The model: a cycle installs nothing when the check is on, an acyclic graph stays under the bound, and a cycle with no check runs past any bound |
| `tc-acyclic.cfg`, `tc-design.cfg`, `tc-nocheck.cfg` | In [`../run-lifecycle/`](../run-lifecycle/): acyclic and design hold; no-check breaks `RunsBounded` |
