# Inbound events, email for greenfield businesses, and capability manifests

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

Moved word for word from section White box (subsections 7.2 to 7.4) of [C5 Channels, activities, conversations, identity and connections](README.md) to keep the view README under 32 KB.

### 7.2 Inbound events

1. A provider event (a Gmail push, a Slack event, or a Nango sync webhook) reaches the Naive platform's bridge for that system. The bridge treats it as a signal that carries the provider's message id, not as content.
2. The bridge fetches the original through the connection (Nango's proxy, so the token stays in the vault). The activity enters the door graded original, as in part 1.
3. The provider message id is the activity's idempotency key, so a duplicate webhook, or a webhook plus a poll, writes one activity. Timeline order is arrival order. The provider's timestamp is kept as a field.
4. A system with no push is polled by Nango's scheduled sync into the same bridge.
5. If a fetch fails, nothing is recorded as fact. The bridge retries on a schedule and, past the bound, fires the connection's `fail`. The next sync cursor catches missed events.
6. Backfill: the person picks the window at connect, with a default of 30 days. Backfilled messages become activities, but open ask nodes only for threads that are still unanswered.

### 7.3 Email for greenfield businesses

- Now: onboarding recommends connecting an existing business email, or creating a Google Workspace or Microsoft 365 account. Naive links to the signup and does not resell. Workspace reselling (the Reseller API plus the Directory API) needs a partner agreement.
- [Email for a founder](email-for-a-founder.md) says which mail leaves from where. Naive has no email service of its own ([EE-555](../../decisions/EE-555.json)).
- An address for the business's agents comes from a service the business connects itself. An address is always on the business's own domain, never on Naive's, so the business can leave with its email identity. It is only the address the business's agents send from. The founder's own mail stays in tools they own (03:31Z decision).
- Either way, the mailbox is a connection, and its system of record is external.

### 7.4 Capability manifests

Capability manifests are Naive platform records and live in [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) (confirmed by Torian 04:32Z).

```mermaid
sequenceDiagram
  box Outside
    participant Prov as Provider (Gmail)
  end
  box Naive platform
    participant N as Nango (vault, sync)
    participant Br as Bridge
    participant D as Door
  end
  box Box
    participant T as Timeline
  end
  Prov->>N: push or sync change (message id)
  N->>Br: webhook (signal only)
  Br->>N: proxy fetch original
  N->>Prov: API call with token
  Prov-->>Br: original bytes
  Br->>D: activity (grade original, key = message id)
  D->>T: append once
  Note over T: activity: new; ask node opened if the judge is sure
  alt fetch fails past retry bound
    Br->>D: connection fail (system)
    Note over T: connection: connected to failing
  end
```
