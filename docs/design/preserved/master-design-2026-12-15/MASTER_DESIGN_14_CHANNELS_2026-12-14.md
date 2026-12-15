# Master design 14: People and events through channels (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [A4](views/A4-how-people-reach-the-box-channels-and-harnesses.md), [C2.6](views/C2-6-customer-service-apqc-6-0.md), [C5](views/C5-channels-activities-conversations-identity-and-con.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design. Decided with Torian between 10:33Z and 11:50Z, one piece at a time. Builds on section 1 amendment 3.2 (box, platform, harnesses), section 2 (relationships), section 3 (the outside) and section 4 (meetings). Nothing here is built.

## 1. Goal

Naive never touches a person or an event directly. Every contact is a **party**, reached on a **channel**, carried by a **system**. Context lives in the box, never in a harness, so a person can move between Claude, Grokbot, Slack, email and SMS and nothing is lost.

Standards used:
- Microsoft Bot Framework Activity schema (`channelId`, `conversation`, `from`, `recipient`);
- W3C Activity Streams 2.0 (actor, object, context);
- W3C PROV (attribution and derivation, for grades);
- RFC 5322 threading (`In-Reply-To`, `References`);
- Matrix bridges (one shared room model behind many networks);
- contact-center omnichannel routing;
- speech act theory as applied to email (Cohen, Carvalho and Mitchell, 2004);
- identity resolution (deterministic versus probabilistic matching);
- Knowledge-Centered Service (KCS).

```mermaid
flowchart LR
  subgraph OUT[Outside]
    PA[Parties: people, organizations]
    SY[Systems: Gmail, Slack, Twilio, harnesses]
  end
  subgraph PLAT[Platform]
    BR[Channel bridges via Nango connections]
    D{Door: resolve handle, strip address, grade}
  end
  subgraph BOX[Box]
    ACT[(Activities: immutable events)]
    CONV[Conversation: derived node]
    REQ[Request and obligation nodes]
    LINK[Handle links: keyed hashes]
    POL[Channel policy per function]
  end
  PA --> SY --> BR --> D
  SY -- harness relays --> D
  D --> ACT --> CONV
  ACT --> REQ
  D -. reads .-> LINK
  POL -. routes outbound .-> BR
```

## 2. Piece 1: the channel (decided)

A channel is a communication network with its own addressing scheme and delivery rules, run by an operator.

Its defining properties are:
- address scheme;
- who may start a conversation;
- threading;
- audience (one-to-one, group or public);
- identity strength;
- content types;
- retention and law (CAN-SPAM, TCPA, GDPR);
- operator.

Three things are not channels:
- a **harness** runs agents and can be reached over channels;
- a **client or device** is below the channel;
- a **connection** is the box's pointer to a channel operator.

**Rule (decided):** the channel of an act is the **last hop that delivered it to the door**. This separates channels Naive merely receives through (a harness over MCP) from channels Naive operates (its own email or Slack bridge). Only operated channels carry policy, consent and threading rules.

## 3. Piece 2: the activity (decided)

| Field | Holds |
|---|---|
| `id`, `type` | message, event or act |
| `direction` | inbound or outbound |
| `channel`, `connection` | the last hop and the connection it came through |
| `via` | the harness, when relayed |
| `from`, `to` | a channel-scoped handle (resolved in piece 4); a role or function |
| `conversation`, `reply_to` | piece 3 |
| `source` | pointer to the original (Message-ID, Slack ts) |
| `grade` | original, relayed or stated |
| `body` | text; attachments by blob hash |
| `occurred_at`, `received_at` | source time and door time (bitemporal) |
| `signature` | when it is a person's act |

**Grades (decided, W3C PROV):**
- **original** means Naive fetched the bytes through its own connection and stored them by hash;
- **relayed** means a harness passed it on, which counts as that harness's claim, like an agent's draft;
- **stated** means a person signed it.

Relayed content never counts as a fact.

**Pointer, then fetch (decided):** a harness tool asks for the source id, not its content. Naive fetches the original itself. With no connection, it keeps the text as relayed and raises a gap asking to connect the source. Harness connectors are for finding; Naive's connections are for recording.

**Inbound activities are immutable events (decided).** A grade improves only by a newer activity that `corroborates` the older one. A fact's grade is the best grade among the activities supporting it.

**Outbound is a delivery node:** intended, then sent, then delivered or failed. It is logged as intended before sending and re-checked at delivery, the fix for the send-before-log bug found in the fold design.

**Speech acts become nodes (decided).** The judge reads an inbound activity, after the guardrail screen, and answers whether it holds a request, of what kind, from whom, and which words state the deadline. Code turns those words into a date.

- **A request node** uses the shared `request` lifecycle. Its states:
  - open, until our reply in the same conversation (code decides);
  - answered;
  - fulfilled, when a meeting is booked or documents are delivered;
  - overdue, a cause raised at the deadline that propagates to the conversation and the relationship;
  - declined, a person's act;
  - withdrawn, by their later message.
- **Above the judge's yes line, the request is created open at once**, and a person may dismiss it. Below the line it waits for a person. Nothing is sent without a person.
- **Our own promise** ("I'll send it by Friday") becomes an obligation node, as in section 4.

## 4. Piece 3: the conversation (decided)

A conversation is a **derived node** above channel threads. Each channel thread it spans is a **leg**. It holds:
- the party or parties and the role;
- its legs and activities;
- the requests and obligations born inside it.

Its state is computed, never stored:

| State | When |
|---|---|
| waiting on us | a request we owe is open |
| waiting on them | our last activity asked something, or an obligation they owe is open |
| active | recent activity, nothing owed |
| dormant | quiet longer than a business-set prior |
| closed | closed by a person, or everything settled and quiet |

**How a new activity joins a conversation, in order:**
1. Threading headers or the thread id match a leg (code, certain).
2. Same party on another channel and the judge is sure: it joins automatically, and a person may split it.
3. Otherwise it starts a new conversation.

A join across **different parties** is never automatic. It is a person's act.

**A join merges whole conversations, replies included** (found by TLC, section 8). A split reverses it whole.

The relationship's function owns its conversations (T8).

## 5. Piece 4: identity linking (decided)

**The door resolves, the box stores.**
- The door must know who sent an act before it can judge authority.
- The door is the last place the raw address exists. It resolves the handle and strips it.
- The box keeps one **link node** per handle. Each holds:
  - an HMAC keyed hash of the normalized handle;
  - the channel and the party (an organization for shared addresses);
  - the link strength, who made it and when.

This satisfies "no contact details in the box": the box can recognize an address but never produce one. The HMAC secret is a platform key service. It travels with an exported box, and exporting is a person's act.

**Link lifecycle:** proposed, then verified, then revoked.
- **Deterministic** links are verified automatically: the channel authenticates (a signed-in Slack workspace member) or the party proves possession (a code sent and returned).
- **Probabilistic** links (the judge) are only proposed, and a person confirms them.

An **unknown sender** stays unresolved. An agent may propose a prospect party.

**A link is not a signature.** A linked handle makes an activity stated and attested by the channel. A person's act inside the box still needs signed identity.

## 6. Piece 5: channel policy per function (decided)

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

**Inbound routing:** by the conversation's relationship. Internal Slack channels are mapped to functions. Anything unmatched goes to function 12's intake, which routes it to its owner.

**Outbound reply order (decided):** same leg, then the party's stated preference (stored as a preference, never an address), then the function default.

**Code rules:**
- consent (a record with source and grade) gates SMS, WhatsApp templates and marketing email;
- public audiences go through the publication policy and a person's approval.

## 7. Frequent questions (decided; lives in Customer service contracts)

KCS solve and evolve loops:
1. Each request gets a question cluster. The judge matches it, and code counts.
2. Frequency is a derived record (section 13), per channel, product and window.
3. **"Frequent" is a share of requests in a window plus an absolute floor.** Naive proposes a default from industry and volume (like EE-157), and a person sets the line.
4. Crossing the line raises a decision to the owning function. Its candidates are:
   - an FAQ or help article (Customer service);
   - a docs page;
   - a bug or capability (Products);
   - a blog post (Marketing).
   Public output goes through the publication policy.
5. Articles follow the KCS lifecycle: draft, validated, published, archived. The FAQ and docs pages are rendered from them.
6. Each citation of an article in a reply counts as a reuse. A cluster that stays frequent after its article is published signals that the article needs improving.

## 8. Piece 6: model check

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

## 9. Runtime views

### 9.1 An investor emails a request, then follows up on Slack

```mermaid
sequenceDiagram
  box Outside
    participant I as Investor
    participant G as Gmail
    participant S as Slack
  end
  box Platform
    participant B as Bridge (Nango)
    participant D as Door
    participant J as Judge
  end
  box Box
    participant A as Activities
    participant C as Conversation
    participant R as Request
  end
  I->>G: "Send the cap table by Friday"
  G->>B: new message (webhook)
  B->>D: activity, channel email, grade original
  D->>D: HMAC handle, link verified, party = investor
  D->>A: append a1 (address stripped)
  Note over C: new conversation c1, leg email, waiting on us
  D->>J: request? kind? deadline words?
  J-->>D: request, documents, "by Friday" (yes line met)
  D->>R: create request (code parses Friday)
  Note over R: open, deadline Fri, owner Finance (relationship)
  I->>S: "also, can we meet next week?"
  S->>B: message
  B->>D: activity a2, channel slack
  D->>J: same as c1? (same party)
  J-->>D: same, sure
  D->>C: join leg slack to c1
  Note over C: c1, legs email + slack
  D->>R: second request, meeting, to section 4 booking
  alt Friday passes, no reply
    Note over R: overdue cause raised, propagates to c1 and relationship
  else Founder approves send of the cap table
    D->>B: delivery logged intended, then sent on the email leg
    Note over R: answered, then fulfilled
  end
```

- **Authority:** only a person approves the outbound document. The agent drafts it.
- **Credentials:** Nango holds the Gmail and Slack tokens in the platform. The box holds only connection records.
- **Built:** none of this is built. It reuses the judge seam, the timeline, the gate and the publication policy, which are built.

### 9.2 A harness relays an email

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

### 9.3 Failure scenario from TLC: a person joins two conversations

1. a1 (P1, email) opens a request in c2.
2. We reply in c2, so the request is answered.
3. A person joins a1's conversation into P2's conversation c1.
4. With a one-activity move, a1 lands in c1 while our reply stays in c2. The request reads answered with no reply in its conversation.

**The design refuses this by merging conversations whole:** every activity and delivery of c2 moves to c1, and a split reverses it.

## 10. Piece 7: connections and the marketplace (decided 12:05-12:12Z)

- Nango sits behind Naive's connection port.
- The token vault is a platform service. The box keeps only connection records (provider, scopes, status) and Nango's connection id as a pointer.
- Effect supplies `McpClient`, `HttpClient`, `Layer`, `Config`, `Redacted` and `Skill`. It has no marketplace.
- Hand work that remains: an OAuth app per branded provider, and Google's verification for Gmail's restricted scopes.

### 10.1 The connection (7a)

The connection keeps the existing node kind (`packages/naive/src/engine/kinds/connection.ts`): declared, connected, failing and revoked, with revoked absorbing.

| Event | Source | Who fires it |
|---|---|---|
| connect | Nango's hosted auth finishes, and its auth webhook reaches the platform | The person who started the flow, signed by them, never by Nango |
| fail | Nango reports a failed token refresh, or the platform's probe gets a refused call | The system (an observation) |
| recover | A successful refresh or probe | The system |
| revoke | The person, in the box | Person only |

- Revoke is written box-first. The platform then deletes the Nango connection, and a sweep deletes any stray connection a crash left behind. A crash can therefore leave a stray Nango connection, but never a live token the box thinks is gone.
- A revoked connection never returns. The person declares a new one.
- The platform probes each connection on a schedule, so a quiet failure (for example, a disabled API key) becomes `fail` before a real call meets it. The kind has no timer today: not built.
- There is one connection per business per system. Functions share it, and each role's permission record narrows what it may reach (EE-311).

### 10.2 Inbound events (7b)

1. A provider event (a Gmail push, a Slack event, or a Nango sync webhook) reaches the platform's bridge for that system. The bridge treats it as a signal that carries the provider's message id, not as content.
2. The bridge fetches the original through the connection (Nango's proxy, so the token stays in the vault). The activity enters the door graded original, as in piece 2.
3. The provider message id is the activity's idempotency key, so a duplicate webhook, or a webhook plus a poll, writes one activity. Timeline order is arrival order. The provider's timestamp is kept as a field.
4. A system with no push is polled by Nango's scheduled sync into the same bridge.
5. If a fetch fails, nothing is recorded as fact. The bridge retries on a schedule and, past the bound, fires the connection's `fail`. The next sync cursor catches missed events.
6. Backfill: the person picks the window at connect, with a default of 30 days. Backfilled messages become activities, but open request nodes only for threads that are still unanswered.

### 10.3 Platform email for greenfield businesses

- Now: onboarding recommends connecting an existing business email, or creating a Google Workspace or Microsoft 365 account. Naive links to the signup and does not resell. Workspace reselling (the Reseller API plus the Directory API) needs a partner agreement.
- Later: platform addresses come through an agent inbox provider (AgentMail, or Nylas Agent Accounts; still to be checked against their docs). An address is always on the business's own domain, never on Naive's, so the business can leave with its email identity. It is only the address the business's agents send from. The founder's own mail stays in tools they own (03:31Z decision).
- Either way, the mailbox is a connection, and its system of record is external.

### 10.4 Capability manifests (7c)

- There is one manifest per harness and one per system. It is a platform record: a capability is a fact about the tool, not about the business.
- Each capability is in one of three states: declared (the vendor says so), verified (our probe passed on the pinned version) or broken (a probe or a real call failed). Today's seed is `packages/naive/src/interfaces/adapters/claude-code.json` with `mentura adapters verify`.
- A harness manifest says whether the harness calls MCP tools, runs hooks, keeps a session, renders which formats, and on which surfaces (CLI, IDE, web, mobile, chat app).
- A system manifest lists its actions, each tagged read, send, pay or sign, and every action other than read carries its approval class. It is generated from Nango's catalog, and for MCP servers from `McpClient` listing tools. Effect's `Skill` renders each manifest into the text agents read, so an agent can ask where something lives instead of guessing.
- A business sees the platform manifest narrowed by its connections and permission records. Nothing is copied into the box.
- First party (our web app, CLI and MCP server) and third party (Claude Code, Cursor, Codex, Grok and others) differ in trust, not in features.
- A person's act (decide, approve, connect) through a third-party harness counts only when it is signed with the person's own key on their device (the `naive` key store). Otherwise the harness only drafts, and the person confirms in a first-party surface. A harness's claim that a person approved never counts.

```mermaid
sequenceDiagram
  box Outside
    participant Prov as Provider (Gmail)
  end
  box Platform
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
  Note over T: activity: new; request node opened if the judge is sure
  alt fetch fails past retry bound
    Br->>D: connection fail (system)
    Note over T: connection: connected to failing
  end
```

## 11. Objects with no node kind yet (graph coverage, proposed 12:12Z)

| Object | On the graph as |
|---|---|
| Activity | An event, immutable (a coverage exception of class event) |
| Delivery | A kind: intended, sent, delivered, failed |
| Conversation | A derived kind over its legs |
| Request | A kind from the shared request lifecycle (transitions block, generated) |
| Obligation | A kind: open, kept, broken, released (new table) |
| Handle link | A kind: proposed, verified, rejected (new table) |
| Channel policy | A kind shaped like the permission: drafted, active, superseded, tighten only |
| Question cluster | A derived kind: below the line, frequent, raised, answered |
| Knowledge article (internal, capabilities) and help article (customer-facing, Customer service) | Kinds from the shared document lifecycle (split decided 12:49Z) |
| Consent | A kind: granted, withdrawn (absorbing); a new grant is a new node (new table) |
| Capability (manifest entry) | A kind in Naive's own box: declared, verified, broken (amendment 3.3) |

## 12. Model check of the three new tables (12:20Z)

Models are in `models/channel-kinds/`. Each was run with TLC with `-deadlock`, and the `.out` files are kept.

| Model | Design config | Bug configs (each breaks the rule named) |
|---|---|---|
| Obligation.tla: open, kept, broken, released | No error, 120 states. KeptNeedsDelivered, OnlyPersonMovesDue, Absorbing | KeepOnIntent breaks KeptNeedsDelivered. AgentRenegotiates breaks OnlyPersonMovesDue. TimerAfterKeep breaks Absorbing |
| HandleLink.tla: proposed, verified, rejected | No error, 55 states. OneParty, GuessNeedsPerson, NoRepropose | AutoVerifyGuess breaks GuessNeedsPerson. NoOneParty breaks OneParty. ReproposeRejected breaks NoRepropose |
| Consent.tla: granted, withdrawn | No error, 8 states. DeliveredOnlyWithConsent, GrantFromParty, WithdrawnAbsorbing | CheckAtIntentOnly breaks DeliveredOnlyWithConsent. AgentGrants breaks GrantFromParty. RegrantSameNode breaks WithdrawnAbsorbing |

Rules the tables carry:
- An obligation is kept only when its delivery is delivered, not merely intended. It is the piece 2 delivery node, logged before it is sent. Only a person moves a due date. Kept, broken and released are absorbing. A late delivery after broken is a field on the obligation, not a move.
- A handle verifies to at most one party. A shared address (such as info@) links to the organization party, never to two people. Guess evidence becomes verified only by a person. A rejected pair is never proposed again by the matcher.
- Consent is checked at intent and again at delivery, the same fix as the meetings send in section 4, so a withdrawal between the two cancels the send. Only the party grants consent. An agent can record a pointer to the party's grant, but cannot be the grant. Withdrawn is absorbing, and a new grant is a new node.

The bug configs are guards that were left out on purpose, so each rule is shown to be load-bearing. Unlike piece 6, TLC found no new design bug here.

## 13. Customer service contracts: the frequent-questions loop (decided 12:49Z)

The loop uses APQC elements that already exist, so no new process is added (rule of 01:08Z).

| Step | APQC element | Engine | Writes |
|---|---|---|---|
| Request arrives and is matched to a cluster | 6.2.2.1 Receive, 6.2.2.2 Analyze | Judge (same, related or different) over the nearest clusters, which code short-lists | Request node; the cluster's member edge |
| Share in the window | 6.5.1.2 Analyze customer service data and identify improvement opportunities | Code: share plus an absolute floor against the person's line | Question cluster: below to frequent |
| Raise the decision | 6.5.1.2 | Code files it, and only a person decides | Decision whose candidates are help article, docs page, bug or capability, and blog post |
| Route the choice | 6.5.1.3 Provide customer feedback to product management, or a handoff to marketing | Code | Handoff to the owning function |
| Answer the open requests | 6.2.2.4 Respond | Generate, with a citation check | Deliveries; the cluster moves to answered |
| Common complaints | 6.5.2.3 Identify common customer complaints | Same loop | Same |

**Placement (T8).** Customer service is the only writer of customer-facing answers, and capabilities is the only writer of internal ones. The instances separate by function, so there are two types with the same KCS shape (issue, environment, cause, resolution):
- the **help article**, owned by Customer service and published through the publication policy;
- the internal **knowledge article**, which stays with capabilities.

**Model check.** `models/channel-kinds/QuestionCluster.tla` has the states below, frequent, raised and answered, and returns to frequent when the cluster crosses the line again.
- The first run found a **real design bug**, kept in `QuestionCluster-before-fix.out` and as `QuestionClusterBugStaleAnswer.cfg`. A cluster answered once can cross the line again, because the article did not stop the questions. The old approved article then marked it answered again while the new decision was still open, and the next crossing raised a second decision.
- Fix: each round needs its own article. Raising resets the round's article, the new decision's candidates include revising the existing one, and a cluster is answered only once its decision is closed and that round's article is approved.
- The design config has no error (26 states). RaiseAgain, AgentDecides, AnswerBeforePublish and StaleAnswer each break their rule.

```mermaid
stateDiagram-v2
  [*] --> below
  below --> frequent: share and floor cross the line (code)
  frequent --> below: window rolls over
  frequent --> raised: decision filed (code, once)
  raised --> answered: person decided AND this round's article approved
  answered --> frequent: crosses the line again (the article did not stop it)
```
