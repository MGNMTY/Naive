# Delivery model

A TLA+ model of the `delivery` node kind's lifecycle, written from its registered table. The kind extends no shared lifecycle, so it has a module of its own. It checks the rules the shared lifecycle models in [record-types](../../../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) check (a model never moves the record, a state only a person reaches was reached by a person, a state only code reaches was reached by code), and two that belong to sending: what the channel was given is what a person approved, and one delivery reaches the channel once. The view that owns the kind is [Channels](../../README.md).

- The states and the moves are the kind's transitions block, in `packages/naive/src/records/delivery.schema.json`, which `node packages/naive/importers/record-kinds.ts` turns into the kind in `packages/naive/src/engine/kinds/blocks.ts`.
- `Draft`, `Approve` and `Withdraw` follow the door's authority check, [`mayFire`](../../../../../packages/kernel/src/machine/machine.ts#L424-L431).
- `Hold` is the event's `agent` column: [an actor who may not fire a held event gets a draft](../../../../../packages/kernel/src/machine/machine.ts#L489), and the status does not move.
- `Edit`, `Call` and `Restart` are not in the table. They are what happens around it: the words change, the runner calls the channel, and the run stops and starts again. No code sends a delivery today, so they model the design in [the outbound send](../../activities-and-identity.md#the-outbound-send).

## Files

| File | Holds |
|---|---|
| [`Delivery.tla`](./Delivery.tla) | The model: the status, who moved it last, the words now, the words approved, the words sent, and how often the channel was called |
| [`Delivery-design.cfg`](./Delivery-design.cfg) | The design. Every rule holds, and nothing leaves an absorbing state. 145 distinct states |
| [`Delivery-anyone.cfg`](./Delivery-anyone.cfg) | `draft` open to an agent, as the table had it until 2026-12-23. `AgentNeverMoves` is violated in 1 step: an agent drafts a delivery itself |
| [`Delivery-nocheck.cfg`](./Delivery-nocheck.cfg) | The runner sends without comparing the words with the approved ones. `SentAsApproved` is violated: draft, approve, edit, send, call |
| [`Delivery-calls-first.cfg`](./Delivery-calls-first.cfg) | The runner calls the channel before it logs that it is about to. `SentOnce` is violated: draft, approve, call, restart, call |

`node packages/daedalus/scripts/tla.ts <this folder> <config>` runs one of them.

## What it does not cover

A run that stops while sending does not know whether the channel took the message, so the design calls it failed and does not call again. A person who then writes a new delivery may send the customer the same words twice. The model covers one delivery, so it does not show this.
