# C5 Channels, activities, conversations, identity and connections

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one channel, activity, conversation, identity, and connection graph across all external tools), FD3 (person-only approval for outbound deliveries, cross-party joins, probabilistic handle links, and connection declarations, connects, and revokes) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) models in [models/channels/](models/channels/), [models/channel-kinds/](models/channel-kinds/), [models/plugin-setup/connection/](models/plugin-setup/connection/), [models/plugin-setup/running-sandbox/](models/plugin-setup/running-sandbox/), [models/outside-tool/](models/outside-tool/) and [models/founder-email/](models/founder-email/) (43 configs verified with TLC) |
| Evidence | [models/channels/](models/channels/), [models/channel-kinds/](models/channel-kinds/), [models/plugin-setup/connection/](models/plugin-setup/connection/), [kinds/connection.json](kinds/connection.json) |
| Encoded as schema | partly (`connection` contract in [kinds/connection.json](kinds/connection.json); other channel kinds unencoded) |
| Implemented | no |
| Sources | 14 3. Piece 2: the activity (decided); 14 4. Piece 3: the conversation (decided); 14 5. Piece 4: identity linking (decided); 14 6. Piece 5: channel policy per function (decided); 14 7. Frequent questions (decided; lives in Customer service co; 14 8. Piece 6: model check; 14 9. Runtime views; 14 10. Piece 7: connections and the marketplace (decided 12:05-; 14 11. Objects with no node kind yet (graph coverage, proposed ; 14 12. Model check of the three new tables (12:20Z) |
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
| Authority | Only a person approves outbound deliveries, joins conversations across different parties, confirms probabilistic handle links, moves obligation due dates, and declares, connects, or revokes a connection. Only the external party grants consent. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). Connecting a tool stays a person's ([reaching an outside tool](reaching-an-outside-tool.md)). |
| Behavior | Inbound activities are immutable; grade improves only via corroboration. Deliveries move `drafted -> approved -> sending -> sent|delivered|failed|withdrawn` (with `stale` on input change). Connections move `declared -> connected <-> failing -> revoked` (absorbing, box-first revoke). |
| Structure | One connection per business per system; HMAC link nodes keep zero raw addresses in the box; outbound delivery is one shared kind (including [C4](../C4-meetings-and-scheduling/README.md) pre-meeting sends); inbound requests are named `ask` to stay distinct from [B8](../B8-inputs-import-fail-request/README.md) requests. |
| Derivation | Conversations (`waiting on us`, `waiting on them`, `active`, `dormant`, `closed`) and question clusters are Computed ([B4](../B4-output-types-and-derivation/README.md)) on read and stored nowhere, so they carry no T8 owner conflict. |
| Effects | Inbound asks above the judge's yes line open immediately and trigger [B8](../B8-inputs-import-fail-request/README.md) requests to owning functions; overdue causes propagate from asks to conversations and relationships; revoked connections trigger Naive platform token deletion and sweep. |
| Observation | Verified by nine [TLA+](ref:tla-plus) models across 43 configs (`OutsideTool.tla`, `FounderEmail.tla`, `Channels.tla`, `Connection.tla`, `Cut.tla`, `Obligation.tla`, `HandleLink.tla`, `Consent.tla`, and `QuestionCluster.tla`), plus [kinds/connection.json](kinds/connection.json). |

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
| Observation | All 43 TLC configs checked via the Daedalus TLC runner across [models/channels/Channels.cfg](models/channels/Channels.cfg), [models/plugin-setup/connection/Connection.cfg](models/plugin-setup/connection/Connection.cfg), [models/outside-tool/](models/outside-tool/), [models/founder-email/](models/founder-email/), and [models/channel-kinds/](models/channel-kinds/). |

### 1 to 4. Activities, conversations, identity linking, and channel policy

Moved word for word to [activities-and-identity.md](activities-and-identity.md) to keep this view README under 32 KB: 1. The activity, 2. The conversation, 3. Identity linking, 4. Channel policy per function.

### Frequent questions

The frequent-questions loop is a Customer service contract and lives in [C2.6](../C2-6-customer-service-apqc-6-0/README.md).

### 7. Connections and the marketplace

- Nango sits behind Naive's connection port: [reaching a tool](reaching-an-outside-tool.md).
- The token vault is a Naive platform service. The box keeps only connection records (provider, scopes, status) and Nango's connection id as a pointer.
- The Effect modules that realize connections are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md).
- Not built (owner F-master): the connection port, Nango behind it, the token vault, the bridge, the probe and the sweep. Today a person writes a connection's status through the router, and that write makes no trace span.
- Hand work that remains: an OAuth app per branded provider, and Google's verification for Gmail's restricted scopes.

#### 7.1 The connection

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

#### 7.2 to 7.4. Inbound events, email for greenfield businesses, capability manifests

Moved word for word to [inbound-email-and-manifests.md](inbound-email-and-manifests.md) to keep this view README under 32 KB.

### 8. Objects with no node kind yet (graph coverage)

Moved word for word to [graph-coverage.md](graph-coverage.md) to keep this view README under 32 KB.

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

- **Authority:** a person approves the outbound document, or a limit the business set allows it (EE-542). The agent drafts it.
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

The other bug configs walk these paths:

- **Conversation join (`BugMoveOneActivity`, `BugCrossPartyAuto`, `BugAnswerAnyReply`, `BugJoinByThreadOnly`):** Auto-joining across parties leaks context (`BugCrossPartyAuto`), replying to another party must not answer an ask (`BugAnswerAnyReply`), and thread-header-only joining can never unite a cross-channel switch (`BugJoinByThreadOnly`, witness `OneThreadReachable`).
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

The four bug configs of the connection model each drop one guard (section 7.5). Their shortest paths:

1. BugNangoFirst breaks DeletedOnlyAfterRevoked. A person declares the connection, Nango's hosted auth finishes, and the person connects it. Naive then deletes the Nango connection before the box write, and the process stops there. The box still shows the connection connected, with no token behind it.
2. BugCallUnchecked breaks UsedOnlyWhenConnected. A person declares the connection and Nango's hosted auth finishes. The bridge calls the system because Nango holds a token, without reading the box, before the person connects it. The same missing guard lets a call use the stray token after a revoke.
3. BugNangoConnects breaks ConnectOnlyByPerson. Nango's hosted auth finishes and its auth webhook fires connect itself, so no person signed the connect.
4. BugReconnect breaks RevokedStays. A person connects and then revokes the connection while the stray token is still in Nango, and the connection is connected again.

### 6.5 A step reaches an outside tool, and the answer is lost

[A guest is invited, and the answer is lost](reaching-an-outside-tool.md#8-runtime-view-a-guest-is-invited-and-the-answer-is-lost). The bug paths `ot-again.cfg`, `ot-early.cfg`, `ot-told-only.cfg`, `ot-twice.cfg` and `ot-unconnected.cfg` break their rules, and `ot-design.cfg` holds ([the model](reaching-an-outside-tool.md#9-model)).

### 6.6 An invitation is changed after the yes

[The founder changes the words after saying yes](email-for-a-founder.md#9-runtime-view-the-founder-changes-the-words-after-saying-yes). `em-edited.cfg`, `em-blind.cfg` and `em-switched.cfg` break their rules, and `em-design.cfg` holds ([the model](email-for-a-founder.md#10-model)).

### 6.7 A person revokes a connection while a worker's sandbox is running

```mermaid
sequenceDiagram
  actor P as Maya
  participant C as Connection record
  participant B as Sandbox bridge
  participant O as OpenShell
  P->>C: revoke the bank
  Note over C: connection: connected to revoked
  B->>C: sync: read which connections are connected
  B->>B: work the worker's policy out again, without the bank
  B->>B: log that a policy is on its way
  B->>O: give the running sandbox the new policy
  alt OpenShell takes it
    B->>B: log the policy's hash and its tools
  else it is refused
    B->>O: delete the sandbox, which still reaches the bank
    Note over B: the next sync that can makes a new one
  end
```

- **Where each step runs:** the record and the bridge on the Naive platform; Maya and OpenShell outside.
- **Reads and writes:** each log line of a sandbox carries the hash of its policy and the connections it may reach, in the bridge's own log. A sync whose hash is the same does nothing.
- **Person decisions:** the revoke. A network rule a person allowed on that sandbox is allowed again after the new policy, unless its host is the revoked tool's.
- **Failure paths:** `CutNoRecheck.cfg`, `CutStaysOpen.cfg` and `CutLateLog.cfg` ([the model](models/plugin-setup/running-sandbox/README.md)). [`connection-revoked-test.ts`](../../../packages/naive/src/interfaces/tests/connection-revoked-test.ts) walks them over a stand-in for OpenShell, and [`openshell-real.ts`](../../../packages/naive/src/interfaces/tests/openshell-real.ts) walks the revoke over a real one, by hand.
- **End state:** the worker still runs, or waits for a new sandbox, and nothing it runs in reaches the bank.
- **Not built:** a revoke that starts the sync itself. Until someone runs `naive workers sandbox sync`, a running sandbox still reaches the tool.

## Models

All 43 configs across 9 [TLA+](ref:tla-plus) models are verified with TLC via the Daedalus TLC runner:

### 5. Model check: conversations, requests and grades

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

### 7.6 Model check: a sandbox that already runs

Model: models/plugin-setup/running-sandbox/Cut.tla. Its rule is UsedOnlyWhenConnected for a sandbox, which reads the policy it was given and not the connection.

Cut.cfg holds in 66 distinct states. CutNoRecheck.cfg, CutStaysOpen.cfg and CutLateLog.cfg each break it. [6.7](#67-a-person-revokes-a-connection-while-a-workers-sandbox-is-running) walks each path.

### 9. Model check: obligations, handle links and consent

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

### Question clusters

`QuestionCluster.tla`: `QuestionCluster.cfg` holds; 4 bug configs (`QuestionClusterBugAgentDecides`, `QuestionClusterBugAnswerBeforePublish`, `QuestionClusterBugRaiseAgain`, `QuestionClusterBugStaleAnswer`) break.

## Quality

| Property | Target | How enforced |
|---|---|---|
| Zero raw contact details in the box | Raw addresses never persist past the door | Door resolves handles against HMAC link nodes and strips raw addresses; token vault stays on the Naive platform. |
| Provenance integrity | Harness relays never count as facts | `grade` field ([W3C PROV](ref:prov-o)) and pointer-then-fetch (`OriginalOnlyIfFetched`). |
| Crash-safe revocation | Box never shows connected when token is gone, and bridge never uses a revoked token | Box-first revoke write, bridge box-status check, and background sweep (`Connection.tla`). |
| Consent and delivery safety | Outbound sends never fire without valid consent and target approval | Recheck consent and target binding at both intent and delivery (`Consent.tla`, [C4](../C4-meetings-and-scheduling/README.md)). |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C5-1 | Only a person may grant or revoke consent, verify a handle link, or renegotiate an obligation. | model invariant | `Consent.cfg`, `HandleLink.cfg`, `Obligation.cfg` |
| C5-2 | If an outbound delivery is queued, then consent is rechecked at delivery time, not only at intent time, and no revoked consent may be silently re-granted by an agent. | model invariant | `Consent.cfg` |
| C5-3 | If a handle link maps an external handle to a party, then each handle maps to at most one party and no guessed link is auto-verified without a person's act. | model invariant | `HandleLink.cfg` |
| C5-4 | If an inbound activity enters the box, then raw email addresses, phone numbers, and provider credentials are stripped at the door and only keyed hashes and connection pointers enter the box. | code predicate | contact-details check (D5) |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) (architecture description viewpoint and stakeholder concerns).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) (system lifecycle stage: design definition).
- [arc42](ref:arc42) (context, black box, white box, runtime views, quality, decisions).
- [W3C PROV](ref:prov-o) (activity provenance grades: original, relayed, stated).
- [TLA+](ref:tla-plus) (formal model checking across 9 models and 43 configs).

## Decisions

- **Section 14 (10:33Z to 12:20Z; the founder's own mail, 03:31Z):** Immutable activities with provenance grades, pointer-then-fetch for harnesses, derived conversations, HMAC handle links at the door, per-function tighten-only channel policy, and Nango-backed connections with founder's own mail kept in their own tools.
- **2026-12-15 (fold pass verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z):** One shared outbound `delivery` kind (including C4 pre-meeting sends); inbound request renamed `ask` (keeping `request` for B8); overdue is a cause not a state; conversation is Computed with no owner; capability manifests live in A3; frequent questions live in C2.6; knowledge vs help articles split (decided 12:49Z).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | not built (owner F-master): a channel policy that changes while a conversation is live |
| 2 | answered | [section 1](activities-and-identity.md#1-the-activity): a delivery whose inputs change goes stale |
| 3 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): an inbound event at the door makes an ask node |
| 4 | answered | [6.1](#61-an-investor-emails-an-ask-then-follows-up-on-slack): Finance gets a B8 request for what the ask needs |
| 5 | answered | [section 9](#9-model-check-obligations-handle-links-and-consent): model Obligation (overdue is a cause, not a state) |
| 6 | open | not built (owner F-master): the same inbound event delivered twice by a connection |
| 7 | answered | [6.2](#62-a-harness-relays-an-email): a harness relay is graded relayed, never fact; 6.3: the TLC failure path |
| 8 | open | not built (owner F-master): a bound on sends per channel and on connection cost |
| 9 | answered | [section 1](activities-and-identity.md#1-the-activity): a delivery is sent only after approval; section 9: model Consent |
| 10 | answered | [6.3](#63-failure-scenario-from-tlc-a-person-joins-two-conversations): a person joins two conversations (the TLC failure scenario) |
| 11 | answered | [section 1](activities-and-identity.md#1-the-activity): the withdrawn state; section 9: consent withdrawn |
| 12 | answered | [section 4](activities-and-identity.md#4-channel-policy-per-function): channel policy per function; section 3: a probabilistic handle link waits for a person, a deterministic one is verified by the channel or a code |

## Open work

- **Owner F-master:** Narrow `declare` on `connection` from `anyone` to `person` so agent declarations are held as drafts.
- **Owner F-master:** Build the Naive platform connection port, Nango adapter, token vault, inbound bridge, scheduled connection probe, and crash-safe revoke sweep with trace spans.
- **Owner F-master:** Encode and implement the remaining channel kinds (`delivery`, `ask`, `obligation`, `handle-link`, `channel-policy`, `consent`, derived `conversation`, and immutable `activity` events).
- **Owner F-master:** Close Gap 1 (channel policy changed during a live conversation), Gap 6 (deduplicating duplicate inbound provider deliveries), and Gap 8 (rate and cost bounds per channel and connection).

## Folded out of this view
- The first seven lines of this list are in [graph coverage](graph-coverage.md#folded-out-of-this-view-first-fold-pass), moved word for word to keep this view README under 32 KB.
- [Activities, conversations, identity linking, and channel policy](activities-and-identity.md): subsections 1 to 4 (1. The activity, 2. The conversation, 3. Identity linking, 4. Channel policy per function), moved word for word from White box to keep this view README under 32 KB.
- [Inbound events, email for greenfield businesses, and capability manifests](inbound-email-and-manifests.md): subsections 7.2 to 7.4 of section 7, moved word for word from White box to keep this view README under 32 KB.
- [Objects with no node kind yet (graph coverage)](graph-coverage.md): subsection 8, moved word for word from White box to keep this view README under 32 KB.
- [What the review of group C folded out](graph-coverage.md#folded-out-of-this-view-pstack-review-of-group-c-2026-12-15-to-verify): moved word for word to keep this view README under 32 KB.
