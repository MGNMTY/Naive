# Product status model

A TLA+ model of the lifecycle that the `product` and `product-capability` node kinds share, written from their registered tables. The tables differ only in the word a record starts in, so one module holds both. It checks that a record is live or retired only because a person made it so (EE-610), and that a record moves one step at a time in one order. The view that owns the kinds is [C2.2 Products](../../README.md).

- `Rows` is each kind's transitions block, [the product's](../../../../../packages/naive/src/records/product.schema.json#L6-L30) and [the capability's](../../../../../packages/naive/src/records/product-capability.schema.json#L6-L29), which `node packages/naive/importers/record-kinds.ts` turns into the kinds in `packages/naive/src/engine/kinds/blocks.ts`.
- `Fire` and `Allowed` are the door's authority check, [`mayFire`](../../../../../packages/statechart/src/machine.ts#L427-L434).
- `Hold` is the event's `agent` column: [an actor who may not fire a held event gets a draft](../../../../../packages/statechart/src/machine.ts#L492), and the status does not move.

## Files

| File | Holds |
|---|---|
| [`ProductStatus.tla`](./ProductStatus.tla) | The model: the status, who moved it last, and the drafts held for a person |
| [`ProductStatus-product.cfg`](./ProductStatus-product.cfg) | A product, which starts as an idea: every rule holds. 21 distinct states |
| [`ProductStatus-capability.cfg`](./ProductStatus-capability.cfg) | A capability, which starts as proposed: every rule holds. 21 distinct states |
| [`ProductStatus-unheld.cfg`](./ProductStatus-unheld.cfg) | The code before EE-610, where any write set any status. `LiveOrRetiredByPerson` is violated in 3 steps: an agent marks a building product live |

Run pstack's statechart command (its `pstack/scripts/statechart`, TLC) on `ProductStatus.tla` once per config with `--config <file>`.
