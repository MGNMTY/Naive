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
| Knowledge article (Capabilities; Customer service writes the ones customers read) | One kind from the shared document lifecycle, marked with who may read it (EE-611, which replaces the split decided 12:49Z) |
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

## Folded out of this view: first fold pass

- Headings renumbered 1 to 9 and the "Piece N" and "(decided)" labels dropped; every piece here was decided in section 14 (10:33Z to 12:20Z). Internal references follow the new numbers.
- Frequent questions (section 14, 7) moves to [C2.6](../C2-6-customer-service-apqc-6-0/README.md), which already holds its loop (14, 13).
- "The Effect modules that realize connections" replaces the line listing `McpClient`, `HttpClient`, `Layer`, `Config`, `Redacted` and `Skill`: those are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md). Manifest rendering through Effect's `Skill` and `McpClient` points to D3.
- Every "platform" now names the Naive platform (key service, token vault, bridge, probes, manifests, diagram box).
- Old section numbers replaced by links: section 4 to C4, section 13 to B4, section 8 to part 5.
- Capability manifests (part 7.4) moved to A3 and settled as Naive platform records; part 8's "in Naive's own box" corrected (confirmed by Torian 04:32Z).
- Evidence now cites the two model folders; verification method stays analysis.
