# Trigger-cycle model

The model of [B15 8.3](../../B15-programs/README.md#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles): record-state triggers form a graph over processes, a static check refuses a cycle, and the runs one outside event can fire stay under a bound. [`TriggerCycle.tla`](../run-lifecycle/TriggerCycle.tla) is the model, and its configurations live beside the other lifecycle configurations in [`../run-lifecycle/`](../run-lifecycle/), where they resolve to this module by folder.

The static trigger check the model's `CheckOn` stands for is not built yet. The one cycle refusal the code holds today is the machine's, over the derived kinds: [the derived pass fails a cycle among kinds, so it walks once](../../../../packages/naive/src/platform/graph/machine.ts#L611-L616). The typed triggers are listed as not built in [B15 8.10](../../B15-programs/README.md#810-gap-table-for-the-workflow-run-kind).

## Files

| File | Holds |
|---|---|
| [`TriggerCycle.tla`](TriggerCycle.tla) | The model: a cycle installs nothing when the check is on, an acyclic graph stays under the bound, and a cycle with no check runs past any bound |
| `tc-acyclic.cfg`, `tc-design.cfg`, `tc-nocheck.cfg` | In [`../run-lifecycle/`](../run-lifecycle/): acyclic and design hold; no-check breaks `RunsBounded` |
