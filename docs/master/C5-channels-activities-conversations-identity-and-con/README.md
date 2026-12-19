# C5 Channels, activities, conversations, identity and connections

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one channel, activity, conversation, identity, and connection graph across all external tools), FD3 (person-only approval for outbound deliveries, cross-party joins, probabilistic handle links, and connection declarations, connects, and revokes) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) models in [models/channels/](models/channels/), [models/channel-kinds/](models/channel-kinds/), and [models/plugin-setup/connection/](models/plugin-setup/connection/) (29 configs verified with TLC) |
| Evidence | [models/channels/](models/channels/), [models/channel-kinds/](models/channel-kinds/), [models/plugin-setup/connection/](models/plugin-setup/connection/), [kinds/connection.json](kinds/connection.json) |
| Encoded as schema | partly (`connection` contract in `kinds/connection.json`; other channel kinds unencoded) |
| Implemented | no |
| Sources | 14 3. Piece 2: the activity (decided); 14 4. Piece 3: the conversation (decided); 14 5. Piece 4: identity linking (decided); 14 6. Piece 5: channel policy per function (decided); 14 7. Frequent questions; 14 8. Piece 6: model check; 14 9. Runtime views; 14 10. Piece 7: connections and the marketplace; 14 11. Objects with no node kind yet; 14 12. Model check of the three new tables |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and function leads | Recording every inbound and outbound communication across email, Slack, SMS, and social channels without leaking raw contact details into the box, never treating harness relays as facts, and gating all outbound sends and connections on signed person acts. |
| Customer service and External relationships owners | Routing inbound messages by relationship or channel policy, surfacing asks and obligations with deadlines, and keeping frequent-questions loops owned in [C2.6](../C2-6-customer-service-apqc-6-0/README.md). |
| Builders of Naive | Implementing the connection port, Nango token vault, bridge, probe, and sweep on the Naive platform, plus graph kinds for `delivery`, `ask`, `obligation`, `handle-link`, `channel-policy`, and `consent`. |
| Auditors | Proving with [TLA+](ref:tla-plus) that relayed text never upgrades to original without a fetch, cross-party conversation joins require a person, consent is rechecked at delivery, and revoking a connection writes the box before deleting tokens. |

## Context

The entity of interest is the venture's communication, identity-linking, and external-connection substrate: immutable activities with provenance grades ([W3C PROV](ref:prov-o)), derived multi-channel conversations, HMAC handle links, per-function channel policies, outbound deliveries, asks, obligations, consent, and external connections. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| External providers (Gmail, Slack, SMS, social) and counterparts | Outside the box | Provider webhooks, sync cursors, fetched original message bytes, and outbound deliveries through Nango's token vault. |
| Harnesses (Claude, Cursor, etc.) | Outside the box | Pointer-then-fetch calls (`record_email(message_id)`) or relayed text graded `relayed` when no connection exists. |
| Naive platform (door, bridge, key service, token vault, probe, sweep) | Naive platform boundary | HMAC handle resolution and address stripping at the door, proxy fetches, scheduled connection probes, and crash-safe revoke sweeps. |
| Meetings, relationships, and functions ([C4](../C4-meetings-and-scheduling/README.md), [C2.6](../C2-6-customer-service-apqc-6-0/README.md), [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) | Inside the box | Target-bound deliveries (including pre-meeting sends), [B8](../B8-inputs-import-fail-request/README.md) requests spawned from asks, capability manifests in A3, and frequent questions in C2.6. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Give the venture one provenance-graded activity log, derived cross-channel conversations, privacy-preserving identity links, consent-gated outbound deliveries, and crash-safe external connections. |
| Function | Ingest immutable inbound activities (`original`, `relayed`, `stated`), derive conversations across legs, link handles via HMAC hashes, apply per-function channel policies, manage `delivery`, `ask`, `obligation`, `handle-link`, `consent`, and `connection` lifecycles. |
| Authority | Only a person approves outbound deliveries, joins conversations across different parties, confirms probabilistic handle links, moves obligation due dates, and declares, connects, or revokes a connection. Only the external party grants consent. |
| Behavior | Inbound activities are immutable; grade improves only via corroboration. Deliveries move `drafted -> approved -> sending -> sent|delivered|failed|withdrawn` (with `stale` on input change). Connections move `declared -> connected <-> failing -> revoked` (absorbing, box-first revoke). |
| Structure | One connection per business per system; HMAC link nodes keep zero raw addresses in the box; outbound delivery is one shared kind (including [C4](../C4-meetings-and-scheduling/README.md) pre-meeting sends); inbound requests are named `ask` to stay distinct from [B8](../B8-inputs-import-fail-request/README.md) requests. |
| Derivation | Conversations (`waiting on us`, `waiting on them`, `active`, `dormant`, `closed`) and question clusters are Computed ([B4](../B4-output-types-and-derivation/README.md)) on read and stored nowhere, so they carry no T8 owner conflict. |
| Effects | Inbound asks above the judge's yes line open immediately and trigger [B8](../B8-inputs-import-fail-request/README.md) requests to owning functions; overdue causes propagate from asks to conversations and relationships; revoked connections trigger Naive platform token deletion and sweep. |
| Observation | Verified by six [TLA+](ref:tla-plus) models across 29 configs (`Channels.tla`, `Connection.tla`, `Obligation.tla`, `HandleLink.tla`, `Consent.tla`, and `QuestionCluster.tla`), plus [kinds/connection.json](kinds/connection.json). |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized by [kinds/connection.json](kinds/connection.json) and formal models in [models/channels/](models/channels/), [models/channel-kinds/](models/channel-kinds/), and [models/plugin-setup/connection/](models/plugin-setup/connection/). |
| Function | Connection contract maps to `C5:connection`; outbound deliveries bind to targets including `C4:meeting`; asks trigger `B8:request`; public outbound sends pass `B9:publication`; Effect client and manifest bindings live in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md). |
| Authority | Person-only checks on connection declaration, connect, revoke, delivery approval, and cross-party joins bind to `B12:permission` and per-role scoping (EE-311); [kinds/connection.json](kinds/connection.json) tracks the remaining `by: anyone` gap on `declare`. |
| Behavior | Conversation merging, grade rules, and ask answering are specified in [models/channels/Channels.tla](models/channels/Channels.tla); connection revoke safety in [models/plugin-setup/connection/Connection.tla](models/plugin-setup/connection/Connection.tla); obligation, handle-link, consent, and question-cluster lifecycles in [models/channel-kinds/](models/channel-kinds/). |
| Structure | Graph coverage table (section 8) maps all 11 objects: immutable event (Activity), derived kinds (Conversation, Question cluster), shared-lifecycle kinds (Ask, Knowledge and Help articles), and new table kinds (Delivery, Obligation, Handle link, Channel policy, Consent); capability manifests sit in [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md). |
| Derivation | Conversation state and leg membership are pure read-time derivations under [B4](../B4-output-types-and-derivation/README.md); joining merges whole conversations (replies included) and splitting reverses whole merges. |
| Effects | Bridge proxy fetches via Nango, HMAC key service, scheduled probes, and revoke sweeps sit on the Naive platform ([D13](../D13-hosted-platform/README.md)); durable retries and timed deliveries bind in [D4](../D4-durability-cluster-and-workers/README.md). |
| Observation | All 29 TLC configs checked via `packages/daedalus/scripts/tla.ts` across [models/channels/Channels.cfg](models/channels/Channels.cfg), [models/plugin-setup/connection/Connection.cfg](models/plugin-setup/connection/Connection.cfg), and [models/channel-kinds/](models/channel-kinds/). |

### 1. The activity

| Field | Holds |
|---|---|
| `id`, `type` | message, event or act |
| `direction` | inbound or outbound |
| `channel`, `connection` | the last hop and the connection it came through |
| `via` | the harness, when relayed |
| `from`, `to` | a channel-scoped handle (resolved in section 3); a role or function |
| `conversation`, `reply_to` | section 2 |
| `source` | pointer to the original (Message-ID, Slack ts) |
| `grade` | original, relayed or stated |
| `body` | text; attachments by blob hash |
| `occurred_at`, `received_at` | source time and door time (bitemporal) |
| `signature` | when it is a person's act |

**Grades (decided, [W3C PROV](ref:prov-o)):** **original** means Naive fetched the bytes through its own connection and stored them by hash; **relayed** means a harness passed it on (a claim, like an agent's draft, never a fact); **stated** means a person signed it. **Pointer, then fetch:** a harness tool passes the source id and Naive fetches the original itself; with no connection, it keeps the text as relayed and raises a gap. **Inbound activities are immutable events:** a grade improves only by a newer activity that `corroborates` the older one.

**Outbound is a delivery node,** the one kind for everything we send, the pre-meeting send of [C4](../C4-meetings-and-scheduling/README.md) included. States: drafted, approved (person approves exact bytes, recipient, channel and time), stale (inputs changed), sending (intent logged), then sent and delivered, or failed, or withdrawn. It is bound to its target (a conversation, or the one meeting it was approved for) and rechecked against that target at delivery.

**Speech acts become nodes:** after the guardrail screen, the judge answers whether an inbound activity holds an ask, of what kind, from whom, and which words state the deadline; code turns those words into a date.
- **An ask node** (distinct from a [B8](../B8-inputs-import-fail-request/README.md) request) uses the shared `request` lifecycle: `open` (until our reply in the same conversation), `answered`, `fulfilled` (meeting booked or documents delivered), `declined` (person), `withdrawn` (their later message). Overdue is a cause on an open ask, not a state. Above the judge's yes line, the ask opens at once and a person may dismiss it; below the line it waits for a person.
- **Our own promise** ("I'll send it by Friday") becomes an obligation node, as in [C4](../C4-meetings-and-scheduling/README.md).

### 2. The conversation

A conversation is a **derived node** above channel threads (each thread is a **leg**), holding party or parties, role, legs, activities, asks, and obligations. Its state is Computed ([B4](../B4-output-types-and-derivation/README.md)), never stored, so it has no owner:

| State | When |
|---|---|
| waiting on us | an ask we owe is open |
| waiting on them | our last activity asked something, or an obligation they owe is open |
| active | recent activity, nothing owed |
| dormant | quiet longer than a business-set prior |
| closed | closed by a person, or everything settled and quiet |

**Join order:** (1) threading headers or thread id match a leg (code); (2) same party on another channel and the judge is sure (auto-join, person may split); (3) otherwise start a new conversation. A join across **different parties** is never automatic (person only). **A join merges whole conversations, replies included**, and a split reverses it whole.

### 3. Identity linking

**The door resolves, the box stores.** The door is the last place the raw address exists; it resolves the handle and strips it. The box keeps one **link node** per handle holding an HMAC keyed hash of the normalized handle, channel, party (organization for shared addresses), link strength, who made it, and when. The HMAC secret is a Naive platform key service (travels with an exported box; exporting is a person's act).

**Link lifecycle:** proposed, then verified, then rejected or revoked. Deterministic links (channel-authenticated or possession code) verify automatically; probabilistic links (judge) are proposed only and confirmed by a person. An unknown sender stays unresolved (agent may propose a prospect party). **A link is not a signature:** person acts inside the box still require signed identity.

### 4. Channel policy per function

One policy record per function lists ranked channels, who may start, and a response target per audience (role, internal team, community). A function's policy may tighten the business-wide policy, never loosen it.

| Function | External | Internal | Community |
|---|---|---|---|
| Strategy | email | Slack | none |
| Finance | email | Slack | none |
| Marketing and sales | email, site forms, social | Slack | social |
| Products | email | Slack | Discord or forum |
| Customer service | email, chat, SMS with consent | Slack | forum |
| External relationships (12) | email | Slack | none |

Inbound routes by conversation relationship (internal Slack mapped to functions; unmatched goes to function 12 intake). Outbound reply order (decided): same leg, then party's stated preference (never an address), then function default. Code rules: consent gates SMS, WhatsApp templates, and marketing email; public audiences pass publication policy and person approval. Frequent questions live in [C2.6](../C2-6-customer-service-apqc-6-0/README.md).

### 7. Connections and the marketplace

- Nango sits behind Naive's connection port; the token vault is a Naive platform service. The box keeps only connection records (provider, scopes, status) and Nango's connection id as a pointer. Effect modules live in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md).
- Not built (owner F-master): the connection port, Nango behind it, the token vault, the bridge, the probe and the sweep. Today a person writes a connection's status through the router, and that write makes no trace span.
- Hand work remaining: OAuth app per branded provider, and Google verification for Gmail restricted scopes. Capability manifests live in [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md).

**Connection lifecycle** (`declared`, `connected`, `failing`, `revoked` absorbing; one connection per business per system, role permissions narrow access per EE-311):

| Event | Source | Who fires it |
|---|---|---|
| declare | A person writes the connection record for a capability cluster | Person only, by design. An agent's declaration is to be held as a draft for a person to accept; today the code opens it to anyone (not built) |
| connect | Nango's hosted auth finishes, and its auth webhook reaches the Naive platform | The person who started the flow, signed by them, never by Nango |
| fail | Nango reports a failed token refresh, or the Naive platform's probe gets a refused call | The system (an observation) |
| recover | A successful refresh or probe | The system |
| revoke | The person, in the box | Person only |

- Revoke is written box-first; the Naive platform then deletes the Nango connection, and a sweep cleans up any stray connection left by a crash. A revoked connection never returns.
- The Naive platform probes each connection on a schedule, so a quiet failure (for example, a disabled API key) becomes `fail` before a real call meets it. The kind has no timer today: not built.
- **Inbound events:** provider push or Nango sync webhook reaches the bridge as a signal carrying message id; bridge fetches original bytes via Nango proxy (token stays in vault); message id is the activity idempotency key; fetch failures retry to bound then fire `fail`; backfill defaults to 30 days and opens asks only for unanswered threads.
- **Greenfield email:** now recommend connecting existing Workspace or M365; later agent-inbox addresses on the business's own domain only, while founder's own mail stays in their own tools (03:31Z decision).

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

## Relationships

Declared graph dependencies live in [interface.json](interface.json):

- **Uses (graph members):** `B8:request` (work requests spawned from inbound asks to owning functions), `B9:publication` (publication gate for public-audience channels), `B12:permission` (person-only door checks and per-role connection scoping under EE-311), `C2.6:support-case` (Customer service owns frequent-questions loops and help articles), and `C4:meeting` (target binding for pre-meeting deliveries and asks opening meeting proposals).
- **Off-graph rules:** [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) (capability manifests live on the Naive platform in A3) and [B4](../B4-output-types-and-derivation/README.md) (conversations are Computed with no stored owner).
- **Binding pointers:** [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md), [D5](../D5-other-effect-modules/README.md), and [D13](../D13-hosted-platform/README.md).

## Runtime views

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

Authority: only a person approves the outbound document; the agent drafts it. Credentials: Nango holds Gmail and Slack tokens on the Naive platform; the box holds only connection records.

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

Failure path (`BugGradeByRelay`): if the fetch fails, the activity stays `relayed` and nothing built on it can become a fact (`OriginalOnlyIfFetched`).

### 6.3 Failure scenarios from TLC: conversations, obligations, handle links, and consent

- **Conversation join (`BugMoveOneActivity`, `BugCrossPartyAuto`, `BugAnswerAnyReply`, `BugJoinByThreadOnly`):** a1 (P1, email) opens an ask in c2; we reply in c2 so the ask is answered; a person joins c2 into P2's c1. A one-activity move leaves our reply behind in c2 so the ask reads answered with no reply in its conversation. The design merges whole conversations (replies included) and reverses whole merges on split. Auto-joining across parties leaks context (`BugCrossPartyAuto`), replying to another party must not answer an ask (`BugAnswerAnyReply`), and thread-header-only joining can never unite a cross-channel switch (`BugJoinByThreadOnly`, witness `OneThreadReachable`).
- **Obligations, handle links, consent, and question clusters:** `ObligationBugKeepOnIntent` (marking kept at intent before delivery), `ObligationBugAgentRenegotiates` (agent moves due date), `ObligationBugTimerAfterKeep` (timer overwrites absorbing kept state); `HandleLinkBugAutoVerifyGuess` (guess auto-verified without person), `HandleLinkBugNoOneParty` (one handle verified to two parties), `HandleLinkBugRepropose` (re-proposing a rejected pair); `ConsentBugCheckAtIntentOnly` (consent withdrawn between intent and delivery), `ConsentBugAgentGrants` (agent grants consent), `ConsentBugRegrant` (re-granting a withdrawn node instead of creating a new node); `QuestionClusterBugAgentDecides`, `QuestionClusterBugAnswerBeforePublish`, `QuestionClusterBugRaiseAgain`, `QuestionClusterBugStaleAnswer`.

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

Failure paths from `Connection.tla`: `BugNangoFirst` deletes Nango before writing box revoked (breaks `DeletedOnlyAfterRevoked`); `BugCallUnchecked` calls Nango without checking box connected (breaks `UsedOnlyWhenConnected`); `BugNangoConnects` lets Nango webhook sign connect (breaks `ConnectOnlyByPerson`); `BugReconnect` reconnects a revoked connection while a stray token exists (breaks `RevokedStays`).

## Models

All 29 configs across 6 [TLA+](ref:tla-plus) models are verified with TLC via `node packages/daedalus/scripts/tla.ts`:

1. **[models/channels/Channels.tla](models/channels/Channels.tla):** `Channels.cfg` holds (257 distinct states: `NoAutoCrossParty`, `AnsweredInItsConversation`, `OriginalOnlyIfFetched`). Bug configs `BugCrossPartyAuto`, `BugAnswerAnyReply`, `BugGradeByRelay`, `BugMoveOneActivity`, and witness `OneThreadReachable` break as designed; `BugJoinByThreadOnly` holds `NeverOneThread` (proving thread-only joining cannot bridge a channel switch).
2. **[models/plugin-setup/connection/Connection.tla](models/plugin-setup/connection/Connection.tla):** `Connection.cfg` holds (11 distinct states: `UsedOnlyWhenConnected`, `ConnectOnlyByPerson`, `DeletedOnlyAfterRevoked`, `RevokedStays`). Bug configs `BugNangoFirst`, `BugCallUnchecked`, `BugNangoConnects`, and `BugReconnect` break their named invariants.
3. **[models/channel-kinds/](models/channel-kinds/):**
   - `Obligation.tla`: `Obligation.cfg` holds (120 states: `KeptNeedsDelivered`, `OnlyPersonMovesDue`, `Absorbing`); 3 bug configs (`ObligationBugKeepOnIntent`, `ObligationBugAgentRenegotiates`, `ObligationBugTimerAfterKeep`) break.
   - `HandleLink.tla`: `HandleLink.cfg` holds (55 states: `OneParty`, `GuessNeedsPerson`, `NoRepropose`); 3 bug configs (`HandleLinkBugAutoVerifyGuess`, `HandleLinkBugNoOneParty`, `HandleLinkBugRepropose`) break.
   - `Consent.tla`: `Consent.cfg` holds (8 states: `DeliveredOnlyWithConsent`, `GrantFromParty`, `WithdrawnAbsorbing`); 3 bug configs (`ConsentBugCheckAtIntentOnly`, `ConsentBugAgentGrants`, `ConsentBugRegrant`) break.
   - `QuestionCluster.tla`: `QuestionCluster.cfg` holds; 4 bug configs (`QuestionClusterBugAgentDecides`, `QuestionClusterBugAnswerBeforePublish`, `QuestionClusterBugRaiseAgain`, `QuestionClusterBugStaleAnswer`) break.

## Quality

| Property | Target | How enforced |
|---|---|---|
| Zero raw contact details in the box | Raw addresses never persist past the door | Door resolves handles against HMAC link nodes and strips raw addresses; token vault stays on the Naive platform. |
| Provenance integrity | Harness relays never count as facts | `grade` field ([W3C PROV](ref:prov-o)) and pointer-then-fetch (`OriginalOnlyIfFetched`). |
| Crash-safe revocation | Box never shows connected when token is gone, and bridge never uses a revoked token | Box-first revoke write, bridge box-status check, and background sweep (`Connection.tla`). |
| Consent and delivery safety | Outbound sends never fire without valid consent and target approval | Recheck consent and target binding at both intent and delivery (`Consent.tla`, [C4](../C4-meetings-and-scheduling/README.md)). |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) (architecture description viewpoint and stakeholder concerns).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) (system lifecycle stage: design definition).
- [arc42](ref:arc42) (context, black box, white box, runtime views, quality, decisions).
- [W3C PROV](ref:prov-o) (activity provenance grades: original, relayed, stated).
- [TLA+](ref:tla-plus) (formal model checking across 6 models and 29 configs).

## Decisions

- **2026-12-14 (Torian, section 14):** Immutable activities with provenance grades, pointer-then-fetch for harnesses, derived conversations, HMAC handle links at the door, per-function tighten-only channel policy, and Nango-backed connections with founder's own mail kept in their own tools.
- **2026-12-15 04:32Z & 14:51Z (Torian):** One shared outbound `delivery` kind (including C4 pre-meeting sends); inbound request renamed `ask` (keeping `request` for B8); overdue is a cause not a state; conversation is Computed with no owner; capability manifests live in A3; frequent questions live in C2.6; knowledge vs help articles split.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | not built (owner F-master): a channel policy that changes while a conversation is live |
| 2 | answered | [section 1](#1-the-activity): a delivery whose inputs change goes stale |
| 3 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): an inbound event at the door makes an ask node |
| 4 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): Finance gets a B8 request for what the ask needs |
| 5 | answered | [Models](#models): model Obligation (overdue is a cause, not a state) |
| 6 | open | not built (owner F-master): the same inbound event delivered twice by a connection |
| 7 | answered | [6.2](#62-a-harness-relays-an-email): a harness relay is graded relayed, never fact; [6.3](#63-failure-scenarios-from-tlc-conversations-obligations-handle-links-and-consent): the TLC failure paths |
| 8 | open | not built (owner F-master): a bound on sends per channel and on connection cost |
| 9 | answered | [section 1](#1-the-activity): a delivery is sent only after approval; [Models](#models): model Consent |
| 10 | answered | [6.3](#63-failure-scenarios-from-tlc-conversations-obligations-handle-links-and-consent): a person joins two conversations (the TLC failure scenario) |
| 11 | answered | [section 1](#1-the-activity): the withdrawn state; [Models](#models): consent withdrawn |
| 12 | answered | [section 4](#4-channel-policy-per-function): channel policy per function; [section 3](#3-identity-linking): probabilistic handle link waits for a person, deterministic link verifies by channel or code |

## Open work

- **Owner F-master:** Narrow `declare` on `connection` from `anyone` to `person` (EE-348) so agent declarations are held as drafts.
- **Owner F-master:** Build the Naive platform connection port, Nango adapter, token vault, inbound bridge, scheduled connection probe, and crash-safe revoke sweep with trace spans.
- **Owner F-master:** Encode and implement the remaining channel kinds (`delivery`, `ask`, `obligation`, `handle-link`, `channel-policy`, `consent`, derived `conversation`, and immutable `activity` events).
- **Owner F-master:** Close Gap 1 (channel policy changed during a live conversation), Gap 6 (deduplicating duplicate inbound provider deliveries), and Gap 8 (rate and cost bounds per channel and connection).
