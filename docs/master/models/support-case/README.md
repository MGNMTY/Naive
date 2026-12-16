# SupportCase model

A TLA+ model of the `support-case` node kind's lifecycle, written from its registered table. It checks one rule: a state that only a person's event reaches was reached by a person, so an agent's try at a person's event waits as a draft. The view that owns the kind is [C2.6 Customer service](../../C2-6-customer-service-apqc-6-0/README.md).

- `Rows` is the kind's transitions block, [the schema's `transitions`](../../../../packages/naive/src/records/support-case.schema.json#L9-119), which `node scripts/record-kinds.ts` turns into the kind in `packages/naive/src/engine/kinds/blocks.ts`.
- `Fire` and `May` are the door's authority check, [`mayFire`](../../../../packages/naive/src/platform/graph/machine.ts#L300-L307).
- `Hold` is the event's `agent` column: [an actor who may not fire a held event gets a draft](../../../../packages/naive/src/platform/graph/machine.ts#L346-L346), and the status does not move.

## Files

| File | Holds |
|---|---|
| [`SupportCase.tla`](SupportCase.tla) | The model: the status, who moved it last, and the drafts held for a person |
| [`SupportCase.cfg`](SupportCase.cfg) | The door holds an agent's try: `TypeOK` and `PersonOnly` hold, and nothing leaves an absorbing state. 40 states |
| [`SupportCaseAgentCloses.cfg`](SupportCaseAgentCloses.cfg) | The door lets an agent fire a person's event: `PersonOnly` breaks in 2 steps (an agent files the case, then closes it) |

Run pstack's statechart command (its `scripts/statechart`, TLC) on `SupportCase.tla` once per config with `--config <file>`.
