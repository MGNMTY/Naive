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
