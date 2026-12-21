# Action effects model

The model of [what one action sets off](../../what-an-action-sets-off.md): three causes start a program, one check covers their union, and a document's completion fires once. Nothing it models is built yet. The edges the query will read exist: [a program's writes, reads and listens edges on the element graph](../../../../../packages/naive/src/engine/element-graph.ts#L356-L359) and [a document's reads of its record types](../../../../../packages/naive/src/engine/element-graph.ts#L364-L364).

## Files

| File | Holds |
|---|---|
| [`ActionEffects.tla`](ActionEffects.tla) | The model: a loop across causes installs nothing when the union is checked, runs stay under the bound, and a completion assembles once |
| `ae-design.cfg`, `ae-line.cfg` | Hold: the cross shape is refused; the line shape runs three times and completes once |
| `ae-separate.cfg` | Breaks `RunsBounded`: each cause checked alone lets a cross-cause loop install |
| `ae-reassemble.cfg` | Breaks `AssembledOnce`: completion fired on every write |
