# Action effects model

The model of [what one action sets off](../../what-an-action-sets-off.md): three causes start a program, one check covers their union, and a document's completion fires once. The model's `UnionCheck` is [`unionCycles` in check-programs](../../../../../packages/naive/src/checks/check-programs.ts#L153-L168), over [the three kinds of edge](../../../../../packages/naive/src/engine/action-effects.ts#L99-L110) that the query reads too, and [`check-programs` fails on every loop it returns](../../../../../packages/naive/src/checks/check-programs.ts#L230-L235), with each edge's kind. [`check-programs-union-test.ts`](../../../../../packages/naive/src/checks/check-programs-union-test.ts) runs the cross and line shapes of `ae-design`, `ae-separate` and `ae-line` as cases. The model draws each read as one edge, a request or a stale re-run. The check draws both, because the programs as written do not say which it is, and does not count the two edges of one read as a loop. The document's completion event is not built yet. The query reads its edges from the element graph: [a program's writes, reads and listens edges on the element graph](../../../../../packages/naive/src/engine/element-graph.ts#L356-L359) and [a document's reads of its record types](../../../../../packages/naive/src/engine/element-graph.ts#L364-L364).

## Files

| File | Holds |
|---|---|
| [`ActionEffects.tla`](ActionEffects.tla) | The model: a loop across causes installs nothing when the union is checked, runs stay under the bound, and a completion assembles once |
| `ae-design.cfg`, `ae-line.cfg` | Hold: the cross shape is refused; the line shape runs three times and completes once |
| `ae-separate.cfg` | Breaks `RunsBounded`: each cause checked alone lets a cross-cause loop install |
| `ae-reassemble.cfg` | Breaks `AssembledOnce`: completion fired on every write |
