# Action effects model

The model of [what one action sets off](../../what-an-action-sets-off.md): three causes start a program, one check covers their union, and a document's completion fires once. With `Check` set to `union`, the model's `Passes` is [`unionCycles` in check-programs](../../../../../packages/naive/src/checks/check-programs.ts#L179-L183), over [the three kinds of edge](../../../../../packages/naive/src/engine/action-effects.ts#L101-L106) that the query reads too, and [`check-programs` fails on every loop it returns](../../../../../packages/naive/src/checks/check-programs.ts#L245-L251), with each edge's kind. [`check-programs-union-test.ts`](../../../../../packages/naive/src/checks/check-programs-union-test.ts) runs the cross, line, feeds and two shapes as cases. The model and the check draw each read as two edges, a request and a stale re-run, because the programs as written do not say which it is. Neither counts the two edges of one read as a loop, nor a stale edge that carries the record a request asked for (EE-490): [`follows`, the edges a chain may take](../../../../../packages/naive/src/engine/action-controls.ts#L70-L83). The document's completion event is not built yet. The query reads its edges from the element graph: [a program's writes, reads and listens edges on the element graph](../../../../../packages/naive/src/engine/element-graph.ts#L356-L359) and [a document's reads of its record types](../../../../../packages/naive/src/engine/element-graph.ts#L364-L364).

## Files

| File | Holds |
|---|---|
| [`ActionEffects.tla`](ActionEffects.tla) | The model: programs run per subject over a store, a loop across causes installs nothing when the union is checked, runs stay under the bound, the ordinary shapes pass, and a completion assembles once |
| `ae-design.cfg`, `ae-line.cfg` | Hold: the cross shape is refused; the line shape runs at most three times and completes once |
| `ae-feeds.cfg`, `ae-two.cfg` | Hold: one program feeding two others one record type, and two programs each reading two record types from one writer, pass the check and end |
| `ae-separate.cfg` | Breaks `RunsBounded`: each cause checked alone lets a cross-cause loop install |
| `ae-strict.cfg` | Breaks `OrdinaryPasses`: the rule before EE-490 refuses the feeds shape |
| `ae-loose.cfg` | Breaks `RunsBounded`: counting no stale edge after a request lets the cross shape install |
| `ae-reassemble.cfg` | Breaks `AssembledOnce`: completion fired on every write |
