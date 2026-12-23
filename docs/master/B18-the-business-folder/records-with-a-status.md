# Records with a status of their own

A page of [the business folder](README.md). A supplier, a purchase order and a deal each hold a status. This page says what every such record type shares; the moves of each one are in its contract, beside the view that owns the record.

A record type declares its lifecycle in its own schema: the states, the moves between them, who may make each move, and why. The [kinds](../../../packages/naive/src/engine/kinds/README.md) are generated from there, so the status a file holds and the events on the timeline follow one table. Three rules hold for all of them, each checked by [status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts):

1. Every move is a person's. An agent's write waits for a person as a draft, unless the founder has given that agent the class of decision it belongs to.
2. A step where a person decides cannot be skipped: a purchase order is not sent before it is approved.
3. Every status can be reached from nothing, so no word in a schema is one a record can never hold.

Gap table: covered by [the view's table](README.md#10-gap-table)

## Gap table for the records with a status

Kinds: `account`, `deal`, `fixed-asset`, `founder-idea`, `lead-plan-bet`, `lease`, `obligation`, `opportunity`, `postmortem`, `postmortem-action`, `process`, `product`, `product-capability`, `purchase-order`, `raise`, `raise-material`, `raise-target`, `requirement`, `service-engagement`, `service-engagement-change`, `service-engagement-deliverable`, `service-offer`, `spend-register`, `stakeholder-update`, `strategic-initiative`, `strategic-initiative-milestone`, `supplier`, `team-plan-role`, `validation-plan-assumption`, `validation-problem-form`.

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each line names the table it was judged under, so history reads by its own rules, and a changed table is a new version ([Releases and consumers](../kernel/releases-and-consumers/README.md), [the EarlierTable model](../kernel/models/earlier-table/README.md)) |
| 2 | answered | Something it read changes: each reference to another record is an edge, so a retired supplier shows on the service it hosts, a cancelled purchase order leaves its bill with nothing behind it, and a disposed asset marks what is still paid for it ([status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts)) |
| 3 | answered | What starts it, and can it start itself: a person's first write starts it. It has no timer and no reaction, so no status moves by itself ([record-events-test.ts](../../../packages/naive/src/engine/kinds/record-events-test.ts)) |
| 4 | answered | An input is missing: a status left out starts where the record's schema says it starts, and an item its writer names in no way is refused ([record-kinds-test.ts](../../../packages/naive/importers/record-kinds-test.ts), [record-events-test.ts](../../../packages/naive/src/engine/kinds/record-events-test.ts)) |
| 5 | answered | A person or outside party answers late or never: what an agent writes waits as a draft that never expires. A supplier, customer or investor who is late moves nothing, because silence is no event: the record says where things stand until a person writes what happened ([status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts), [the ContentChange model](../kernel/models/content-change/README.md)) |
| 6 | answered | The same event arrives twice: the same signed act is answered as it was, and lands once ([door-test.ts](../../../packages/kernel/src/door/door-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: an agent's move waits, so a person reads it before it stands, and a step where a person decides cannot be skipped. Where a wrong move can be taken back, the table has the move that does it, such as an opportunity reopened or a supplier reinstated ([status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts)) |
| 8 | answered | What bounds its cost and time: the door limits the size of an act and how often one signer writes ([limits-test.ts](../../../packages/kernel/src/door/limits-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: the lifecycle calls nothing outside. It records that a person approved or sent a purchase order or an update to investors, and a sent update and a disposed asset move no further ([status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: the second act was signed against a sequence that moved, so it is refused and read again ([the SeenBySigner model](../kernel/models/seen-by-signer/README.md)) |
| 11 | answered | It is ended, cancelled or retired part way: every table ends in words of its own, such as cancelled, closed, dropped or retired. The history stays, and what rests on the ended record says so ([status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts)) |
| 12 | answered | Who may act on it, and who decides: every move is a person's, and an agent's write waits. The one exception is a class of decision a founder has given an agent, as the finance agent keeps the spend register ([spend-register-test.ts](../../../packages/naive/src/interfaces/tests/spend-register-test.ts), [status-rules-test.ts](../../../packages/naive/src/engine/kinds/status-rules-test.ts)) |
