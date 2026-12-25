# Objects with no node kind yet (graph coverage)

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

Moved word for word from section White box (subsection 8) of [C5 Channels, activities, conversations, identity and connections](README.md) to keep the view README under 32 KB.

### 8. Objects with no node kind yet (graph coverage)

| Object | On the graph as |
|---|---|
| Activity | An event, immutable (a coverage exception of class event) |
| Delivery | A kind: drafted, approved, stale, sending, sent, delivered, failed, withdrawn (one kind for every outbound send, C4's included) |
| Conversation | A derived kind over its legs |
| Ask | A kind from the shared request lifecycle (transitions block, generated) |
| Obligation | A kind: open, kept, broken, released (new table) |
| Handle link | A kind: proposed, verified, rejected (new table) |
| Channel policy | A kind shaped like the permission: drafted, active, superseded, tighten only |
| Question cluster | A derived kind: below the line, frequent, raised, answered |
| Knowledge article (internal, capabilities) and help article (customer-facing, Customer service) | Kinds from the shared document lifecycle (split decided 12:49Z) |
| Consent | A kind: granted, withdrawn (absorbing); a new grant is a new node (new table) |
| Capability (manifest entry) | A kind of the Naive platform: declared, verified, broken ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) (confirmed by Torian 04:32Z) |

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- One outbound kind: the delivery now carries the approval states of C4's pre-meeting send, and is bound to its target.
- The inbound "request" node is renamed the ask node; "request" stays the B8 request only.
- Overdue is a cause on an open ask, not one of its states.
- The conversation is Computed with no owner; the T8 line is removed (derived records are not stored or owned, B4).
- Runtime view 6.1: the ask's owner is the investor relationship's function (12), and Finance gets a B8 request.
- `connection.ts`, "Effect has no marketplace" and the vendor check note are removed (binding: D3, D5; checks: plans).
- Obligation, HandleLink and Consent models gain a `Done` step; all three design configs pass the deadlock check, and all 9 bug configs still break their named rule. Channels.tla now charts too (a crash in pstack's statechart script on specs that EXTEND standard modules is patched in the review copy).
