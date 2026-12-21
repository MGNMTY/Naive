# C5 Channels, activities, conversations, identity and connections

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/channels/Channels.tla (257 states), models/channel-kinds/ (Obligation, HandleLink, Consent), models/plugin-setup/connection/Connection.tla (11 states) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 14 3. Piece 2: the activity (decided); 14 4. Piece 3: the conversation (decided); 14 5. Piece 4: identity linking (decided); 14 6. Piece 5: channel policy per function (decided); 14 7. Frequent questions (decided; lives in Customer service co; 14 8. Piece 6: model check; 14 9. Runtime views; 14 10. Piece 7: connections and the marketplace (decided 12:05-; 14 11. Objects with no node kind yet (graph coverage, proposed ; 14 12. Model check of the three new tables (12:20Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## 1. The activity

| Field | Holds |
|---|---|
| `id`, `type` | message, event or act |
| `direction` | inbound or outbound |
| `channel`, `connection` | the last hop and the connection it came through |
| `via` | the harness, when relayed |
| `from`, `to` | a channel-scoped handle (resolved in part 3); a role or function |
| `conversation`, `reply_to` | part 2 |
| `source` | pointer to the original (Message-ID, Slack ts) |
| `grade` | original, relayed or stated |
| `body` | text; attachments by blob hash |
| `occurred_at`, `received_at` | source time and door time (bitemporal) |
| `signature` | when it is a person's act |

**Grades (decided, [W3C PROV](ref:prov-o)):**
- **original** means Naive fetched the bytes through its own connection and stored them by hash;
- **relayed** means a harness passed it on, which counts as that harness's claim, like an agent's draft;
- **stated** means a person signed it.

Relayed content never counts as a fact.

**Pointer, then fetch (decided):** a harness tool asks for the source id, not its content. Naive fetches the original itself. With no connection, it keeps the text as relayed and raises a gap asking to connect the source. Harness connectors are for finding; Naive's connections are for recording.

**Inbound activities are immutable events (decided).** A grade improves only by a newer activity that `corroborates` the older one. A fact's grade is the best grade among the activities supporting it.

**Outbound is a delivery node,** the one kind for everything we send, the pre-meeting send of [C4](../C4-meetings-and-scheduling/README.md) included. States: drafted, approved (a person approves exact bytes, recipient, channel and time), stale (anything changed after approval), sending (intent logged), then sent and delivered, or failed, or withdrawn. It is bound to its target (a conversation, or the one meeting it was approved for) and rechecked against that target at delivery, the fix for the send-before-log bug found in the fold design.

**Speech acts become nodes (decided).** The judge reads an inbound activity, after the guardrail screen, and answers whether it holds a request, of what kind, from whom, and which words state the deadline. Code turns those words into a date.

- **An ask node** (what a counterpart asks of us; named so it does not share a name with the [B8](../B8-inputs-import-fail-request/README.md) request) uses the shared `request` lifecycle. Its states:
  - open, until our reply in the same conversation (code decides);
  - answered;
  - fulfilled, when a meeting is booked or documents are delivered;
  - declined, a person's act;
  - withdrawn, by their later message.

  Overdue is a cause, not a state: code raises it at the deadline on an open ask, and it propagates to the conversation and the relationship.
- **Above the judge's yes line, the ask is created open at once**, and a person may dismiss it. Below the line it waits for a person. Nothing is sent without a person.
- **Our own promise** ("I'll send it by Friday") becomes an obligation node, as in [C4](../C4-meetings-and-scheduling/README.md).

## 2. The conversation

A conversation is a **derived node** above channel threads. Each channel thread it spans is a **leg**. It holds:
- the party or parties and the role;
- its legs and activities;
- the requests and obligations born inside it.

Its state is computed, never stored:

| State | When |
|---|---|
| waiting on us | an ask we owe is open |
| waiting on them | our last activity asked something, or an obligation they owe is open |
| active | recent activity, nothing owed |
| dormant | quiet longer than a business-set prior |
| closed | closed by a person, or everything settled and quiet |

**How a new activity joins a conversation, in order:**
1. Threading headers or the thread id match a leg (code, certain).
2. Same party on another channel and the judge is sure: it joins automatically, and a person may split it.
3. Otherwise it starts a new conversation.

A join across **different parties** is never automatic. It is a person's act.

**A join merges whole conversations, replies included** (found by TLC, part 5). A split reverses it whole.

The conversation is Computed ([B4](../B4-output-types-and-derivation/README.md)): derived on read from its activities and stored nowhere, so it has no owner.

## 3. Identity linking

**The door resolves, the box stores.**
- The door must know who sent an act before it can judge authority.
- The door is the last place the raw address exists. It resolves the handle and strips it.
- The box keeps one **link node** per handle. Each holds:
  - an HMAC keyed hash of the normalized handle;
  - the channel and the party (an organization for shared addresses);
  - the link strength, who made it and when.

This satisfies "no contact details in the box": the box can recognize an address but never produce one. The HMAC secret is a Naive platform key service. It travels with an exported box, and exporting is a person's act.

**Link lifecycle:** proposed, then verified, then revoked.
- **Deterministic** links are verified automatically: the channel authenticates (a signed-in Slack workspace member) or the party proves possession (a code sent and returned).
- **Probabilistic** links (the judge) are only proposed, and a person confirms them.

An **unknown sender** stays unresolved. An agent may propose a prospect party.

**A link is not a signature.** A linked handle makes an activity stated and attested by the channel. A person's act inside the box still needs signed identity.

## 4. Channel policy per function

The policy is data in the box, one record per function.
- For each audience (relationship role, internal team, public community) it gives the ranked channels, who may start, and a response target. The response target is a prior that feeds the overdue cause.
- Naive ships defaults and a business overrides them. A function's policy may tighten the business-wide policy, never loosen it.

| Function | External | Internal | Community |
|---|---|---|---|
| Strategy | email | Slack | none |
| Finance | email | Slack | none |
| Marketing and sales | email, site forms, social | Slack | social |
| Products | email | Slack | Discord or forum |
| Customer service | email, chat, SMS with consent | Slack | forum |
| External relationships (12) | email | Slack | none |

Functions not listed use the business-wide row for their audience.

**Inbound routing:** by the conversation's relationship. Internal Slack channels are mapped to functions. Anything unmatched goes to function 12's intake, which routes it to its owner.

**Outbound reply order (decided):** same leg, then the party's stated preference (stored as a preference, never an address), then the function default.

**Code rules:**
- consent (a record with source and grade) gates SMS, WhatsApp templates and marketing email;
- public audiences go through the publication policy and a person's approval.

## Frequent questions

The frequent-questions loop is a Customer service contract and lives in [C2.6](../C2-6-customer-service-apqc-6-0/README.md).

## 5. Model check: conversations, requests and grades

Model: `models/channels/Channels.tla`, TLC on tla2tools.

The design configuration (`Channels.cfg`) holds three invariants:
- `NoAutoCrossParty`: a conversation mixes parties only through a person's join;
- `AnsweredInItsConversation`: a request is answered only by our reply in its own conversation;
- `OriginalOnlyIfFetched`: a grade of original requires a fetch.

Result: **no error, 257 distinct states.**

| Config | Breaks | Meaning |
|---|---|---|
| `BugCrossPartyAuto` | NoAutoCrossParty (10 states) | auto-joining on the judge across parties leaks context |
| `BugAnswerAnyReply` | AnsweredInItsConversation (22) | any outbound to anyone marks the request answered |
| `BugGradeByRelay` | OriginalOnlyIfFetched (13) | a second relay upgrades a paraphrase to fact |
| `BugMoveOneActivity` | AnsweredInItsConversation (78) | **real design bug, now fixed:** a person's join moved only the activity and left our reply behind, so the request showed answered with no reply in its conversation. Fix: a join merges whole conversations, replies included |
| `OneThreadReachable` | NeverOneThread (7), expected | witness that the design can keep a2 in a1's conversation after the email-to-Slack switch |
| `BugJoinByThreadOnly` | holds, the bug (79) | with thread headers only, a channel switch can never stay one thread |

## 6. Runtime views

### 6.1 An investor emails an ask, then follows up on Slack

```mermaid
sequenceDiagram
  box Outside
    participant I as Investor
    participant G as Gmail
    participant S as Slack
  end
  box Naive platform
    participant B as Bridge (Nango)
    participant D as Door
    participant J as Judge
  end
  box Box
    participant A as Activities
    participant C as Conversation
    participant R as Ask
  end
  I->>G: "Send the cap table by Friday"
  G->>B: new message (webhook)
  B->>D: activity, channel email, grade original
  D->>D: HMAC handle, link verified, party = investor
  D->>A: append a1 (address stripped)
  Note over C: new conversation c1, leg email, waiting on us
  D->>J: an ask? kind? deadline words?
  J-->>D: ask, documents, "by Friday" (yes line met)
  D->>R: create ask (code parses Friday)
  Note over R: ask open, deadline Fri, owner External relationships (investor); Finance gets a B8 request for the cap table
  I->>S: "also, can we meet next week?"
  S->>B: message
  B->>D: activity a2, channel slack
  D->>J: same as c1? (same party)
  J-->>D: same, sure
  D->>C: join leg slack to c1
  Note over C: c1, legs email + slack
  D->>R: second ask, a meeting, to a meeting proposal (C4)
  alt Friday passes, no reply
    Note over R: overdue cause raised, propagates to c1 and relationship
  else Founder approves send of the cap table
    D->>B: delivery logged intended, then sent on the email leg
    Note over R: answered, then fulfilled
  end
```

- **Authority:** only a person approves the outbound document. The agent drafts it.
- **Credentials:** Nango holds the Gmail and Slack tokens in the Naive platform. The box holds only connection records.
- **Built:** none of this is built. It reuses the judge seam, the timeline, the gate and the publication policy, which are built.

### 6.2 A harness relays an email

```mermaid
sequenceDiagram
  participant P as Founder
  participant H as Claude (harness)
  participant D as Door
  participant G as Gmail via Naive connection
  participant A as Activities
  P->>H: "log what Dana emailed me"
  H->>D: tool record_email(message_id)
  alt Naive has a Gmail connection
    D->>G: fetch original by Message-ID
    G-->>D: bytes
    D->>A: activity, grade original, via claude
  else no connection
    H->>D: relayed text + pointer
    D->>A: activity, grade relayed, via claude
    Note over A: gap raised: connect Gmail to verify
  end
```

Failure path: the fetch fails, so the activity stays relayed. Nothing built on it can become a fact (`OriginalOnlyIfFetched`).

### 6.3 Failure scenario from TLC: a person joins two conversations

1. a1 (P1, email) opens an ask in c2.
2. We reply in c2, so the request is answered.
3. A person joins a1's conversation into P2's conversation c1.
4. With a one-activity move, a1 lands in c1 while our reply stays in c2. The request reads answered with no reply in its conversation.

**The design refuses this by merging conversations whole:** every activity and delivery of c2 moves to c1, and a split reverses it.

### 6.4 A person revokes a connection, and a crash comes between

```mermaid
sequenceDiagram
  participant P as Founder
  box Naive platform
    participant D as Door
    participant N as Nango (token vault)
    participant W as Sweep
  end
  box Box
    participant C as Connection record
  end
  P->>D: revoke the Gmail connection (signed)
  D->>C: status revoked, written first
  Note over C: connection: connected to revoked
  D-xN: delete the Nango connection (the process crashes before it)
  Note over N: a stray Nango connection still holds the token, and nothing calls it
  W->>C: read the status: revoked
  W->>N: delete the stray connection
```

The four bug configs of the connection model each drop one guard (section 7.5). Their shortest paths:

1. BugNangoFirst breaks DeletedOnlyAfterRevoked. A person declares the connection, Nango's hosted auth finishes, and the person connects it. Naive then deletes the Nango connection before the box write, and the process stops there. The box still shows the connection connected, with no token behind it.
2. BugCallUnchecked breaks UsedOnlyWhenConnected. A person declares the connection and Nango's hosted auth finishes. The bridge calls the system because Nango holds a token, without reading the box, before the person connects it. The same missing guard lets a call use the stray token after a revoke.
3. BugNangoConnects breaks ConnectOnlyByPerson. Nango's hosted auth finishes and its auth webhook fires connect itself, so no person signed the connect.
4. BugReconnect breaks RevokedStays. A person connects and then revokes the connection while the stray token is still in Nango, and the connection is connected again.

## 7. Connections and the marketplace

- Nango sits behind Naive's connection port.
- The token vault is a Naive platform service. The box keeps only connection records (provider, scopes, status) and Nango's connection id as a pointer.
- The Effect modules that realize connections are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md).
- Not built (owner F-master): the connection port, Nango behind it, the token vault, the bridge, the probe and the sweep. Today a person writes a connection's status through the router, and that write makes no trace span.
- Hand work that remains: an OAuth app per branded provider, and Google's verification for Gmail's restricted scopes.

### 7.1 The connection

The connection keeps the existing node kind: declared, connected, failing and revoked, with revoked absorbing.

| Event | Source | Who fires it |
|---|---|---|
| declare | A person writes the connection record for a capability cluster | Person only, by design. An agent's declaration is to be held as a draft for a person to accept; today the code opens it to anyone (not built) |
| connect | Nango's hosted auth finishes, and its auth webhook reaches the Naive platform | The person who started the flow, signed by them, never by Nango |
| fail | Nango reports a failed token refresh, or the Naive platform's probe gets a refused call | The system (an observation) |
| recover | A successful refresh or probe | The system |
| revoke | The person, in the box | Person only |

- Revoke is written box-first. The Naive platform then deletes the Nango connection, and a sweep deletes any stray connection a crash left behind. A crash can therefore leave a stray Nango connection, which nothing calls because the bridge calls only a connected connection. It never leaves a connection that the box shows as connected after its Nango connection is gone ([6.4](#64-a-person-revokes-a-connection-and-a-crash-comes-between)).
- A revoked connection never returns. The person declares a new one.
- The Naive platform probes each connection on a schedule, so a quiet failure (for example, a disabled API key) becomes `fail` before a real call meets it. The kind has no timer today: not built.
- There is one connection per business per system. Functions share it, and each role's permission record narrows what it may reach (EE-311).

### 7.2 Inbound events

1. A provider event (a Gmail push, a Slack event, or a Nango sync webhook) reaches the Naive platform's bridge for that system. The bridge treats it as a signal that carries the provider's message id, not as content.
2. The bridge fetches the original through the connection (Nango's proxy, so the token stays in the vault). The activity enters the door graded original, as in part 1.
3. The provider message id is the activity's idempotency key, so a duplicate webhook, or a webhook plus a poll, writes one activity. Timeline order is arrival order. The provider's timestamp is kept as a field.
4. A system with no push is polled by Nango's scheduled sync into the same bridge.
5. If a fetch fails, nothing is recorded as fact. The bridge retries on a schedule and, past the bound, fires the connection's `fail`. The next sync cursor catches missed events.
6. Backfill: the person picks the window at connect, with a default of 30 days. Backfilled messages become activities, but open ask nodes only for threads that are still unanswered.

### 7.3 Email for greenfield businesses

- Now: onboarding recommends connecting an existing business email, or creating a Google Workspace or Microsoft 365 account. Naive links to the signup and does not resell. Workspace reselling (the Reseller API plus the Directory API) needs a partner agreement.
- Later: addresses provided by the Naive platform come through an agent inbox provider. An address is always on the business's own domain, never on Naive's, so the business can leave with its email identity. It is only the address the business's agents send from. The founder's own mail stays in tools they own (03:31Z decision).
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

### 7.5 Model check: the connection

Model: models/plugin-setup/connection/Connection.tla, TLC on tla2tools. It models the box's status, whether Nango holds a token, who signed the connect, the box's status at each worker call, and whether Nango's connection was deleted. It has a Done step, so TLC runs it with the deadlock check on.

The design config, Connection.cfg, holds four invariants with no error, 11 distinct states:
- UsedOnlyWhenConnected: a worker's call runs only while the connection is connected;
- ConnectOnlyByPerson: only the person who started the flow connects, never Nango;
- DeletedOnlyAfterRevoked: Naive deletes Nango's connection only after the box says revoked;
- RevokedStays: a revoked connection never returns.

| Config | Breaks | Guard it drops |
|---|---|---|
| BugNangoFirst | DeletedOnlyAfterRevoked (5 states on the path) | the box write before the Nango delete |
| BugCallUnchecked | UsedOnlyWhenConnected (4) | the bridge reads the box before a call |
| BugNangoConnects | ConnectOnlyByPerson (4) | connect is the person's signed act |
| BugReconnect | RevokedStays (6) | revoked is absorbing |

[6.4](#64-a-person-revokes-a-connection-and-a-crash-comes-between) walks each bug path.

## 8. Objects with no node kind yet (graph coverage)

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

## 9. Model check: obligations, handle links and consent

Models are in `models/channel-kinds/`. Each has a `Done` step for its end states, so pstack's statechart runs them with the deadlock check on.

| Model | Design config | Bug configs (each breaks the rule named) |
|---|---|---|
| Obligation.tla: open, kept, broken, released | No error, 120 states. KeptNeedsDelivered, OnlyPersonMovesDue, Absorbing | KeepOnIntent breaks KeptNeedsDelivered. AgentRenegotiates breaks OnlyPersonMovesDue. TimerAfterKeep breaks Absorbing |
| HandleLink.tla: proposed, verified, rejected | No error, 55 states. OneParty, GuessNeedsPerson, NoRepropose | AutoVerifyGuess breaks GuessNeedsPerson. NoOneParty breaks OneParty. ReproposeRejected breaks NoRepropose |
| Consent.tla: granted, withdrawn | No error, 8 states. DeliveredOnlyWithConsent, GrantFromParty, WithdrawnAbsorbing | CheckAtIntentOnly breaks DeliveredOnlyWithConsent. AgentGrants breaks GrantFromParty. RegrantSameNode breaks WithdrawnAbsorbing |

Rules the tables carry:
- An obligation is kept only when its delivery is delivered, not merely intended. It is the piece 2 delivery node, logged before it is sent. Only a person moves a due date. Kept, broken and released are absorbing. A late delivery after broken is a field on the obligation, not a move.
- A handle verifies to at most one party. A shared address (such as info@) links to the organization party, never to two people. Guess evidence becomes verified only by a person. A rejected pair is never proposed again by the matcher.
- Consent is checked at intent and again at delivery, the same fix as the meetings send in section 4, so a withdrawal between the two cancels the send ([C4](../C4-meetings-and-scheduling/README.md)). Only the party grants consent. An agent can record a pointer to the party's grant, but cannot be the grant. Withdrawn is absorbing, and a new grant is a new node.

The bug configs are guards that were left out on purpose, so each rule is shown to be load-bearing. Unlike part 5, TLC found no new design bug here.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | not built (owner F-master): a channel policy that changes while a conversation is live |
| 2 | answered | [section 1](#1-the-activity): a delivery whose inputs change goes stale |
| 3 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): an inbound event at the door makes an ask node |
| 4 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): Finance gets a B8 request for what the ask needs |
| 5 | answered | [section 9](#9-model-check-obligations-handle-links-and-consent): model Obligation (overdue is a cause, not a state) |
| 6 | open | not built (owner F-master): the same inbound event delivered twice by a connection |
| 7 | answered | [6.2](#62-a-harness-relays-an-email): a harness relay is graded relayed, never fact; 6.3: the TLC failure path |
| 8 | open | not built (owner F-master): a bound on sends per channel and on connection cost |
| 9 | answered | [section 1](#1-the-activity): a delivery is sent only after approval; section 9: model Consent |
| 10 | answered | [6.3](#63-failure-scenario-from-tlc-a-person-joins-two-conversations): a person joins two conversations (the TLC failure scenario) |
| 11 | answered | [section 1](#1-the-activity): the withdrawn state; section 9: consent withdrawn |
| 12 | answered | [section 4](#4-channel-policy-per-function): channel policy per function; section 3: a probabilistic handle link waits for a person, a deterministic one is verified by the channel or a code |

## Folded out of this view
- Headings renumbered 1 to 9 and the "Piece N" and "(decided)" labels dropped; every piece here was decided in section 14 (10:33Z to 12:20Z). Internal references follow the new numbers.
- Frequent questions (section 14, 7) moves to [C2.6](../C2-6-customer-service-apqc-6-0/README.md), which already holds its loop (14, 13).
- "The Effect modules that realize connections" replaces the line listing `McpClient`, `HttpClient`, `Layer`, `Config`, `Redacted` and `Skill`: those are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md). Manifest rendering through Effect's `Skill` and `McpClient` points to D3.
- Every "platform" now names the Naive platform (key service, token vault, bridge, probes, manifests, diagram box).
- Old section numbers replaced by links: section 4 to C4, section 13 to B4, section 8 to part 5.
- Capability manifests (part 7.4) moved to A3 and settled as Naive platform records; part 8's "in Naive's own box" corrected (confirmed by Torian 04:32Z).
- Evidence now cites the two model folders; verification method stays analysis.

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- One outbound kind: the delivery now carries the approval states of C4's pre-meeting send, and is bound to its target.
- The inbound "request" node is renamed the ask node; "request" stays the B8 request only.
- Overdue is a cause on an open ask, not one of its states.
- The conversation is Computed with no owner; the T8 line is removed (derived records are not stored or owned, B4).
- Runtime view 6.1: the ask's owner is the investor relationship's function (12), and Finance gets a B8 request.
- `connection.ts`, "Effect has no marketplace" and the vendor check note are removed (binding: D3, D5; checks: plans).
- Obligation, HandleLink and Consent models gain a `Done` step; all three design configs pass the deadlock check, and all 9 bug configs still break their named rule. Channels.tla now charts too (a crash in pstack's statechart script on specs that EXTEND standard modules is patched in the review copy).
