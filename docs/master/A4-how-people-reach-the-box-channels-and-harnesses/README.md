# A4 How people reach the box: channels and harnesses

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | [TLA+](ref:tla-plus) model checking on referenced channel, setup, and harness-retirement models; per-harness probes (What ships per harness) |
| Evidence | `docs/master/A4-how-people-reach-the-box-channels-and-harnesses/models/asking-a-person/AskingAPerson.tla`, `docs/master/C5-channels-activities-conversations-identity-and-con/models/channels/Channels.tla`, `docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/setup/Setup.tla`, `docs/master/B15-programs/models/retire/Retire.tla` |
| Encoded as schema | no |
| Implemented | no (channel bridges, MCP plugin packaging, `naive agent setup`, and per-harness probes are open work) |
| Sources | 14 1. Goal; 14 2. Piece 1: the channel (decided); 15 2. The pattern every serious `platform` uses |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z; rewritten to the 13 sections of a complete view (EE-406), awaiting review |
| Serves | FD3, FD7 (signed acts through one door; outside parties and models reached through channels, connections, and harnesses) |

Naive never touches a person or an event directly. Every contact is a **party**, reached on a **channel**, carried by a **system**. Context lives in the box, never in a harness, so a person can move between Claude, Grokbot, Slack, email, and SMS and nothing is lost. Go-to-market is a plugin inside harnesses people already use, not Naive's own harness first (decided 2026-12-14 04:10Z).

## 2. Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Business people (founders, operators, customers) | Switch freely across Claude, Codex, Cursor, Slack, email, and SMS without losing conversation context or re-authenticating inside every tool. |
| Security and compliance owners | No raw email addresses, phone numbers, or provider credentials enter a record; only operated channels carry consent, retention, and legal rules (CAN-SPAM, TCPA, GDPR). |
| Harness and plugin builders | One thin MCP server, one plugin bundle format (`.claude-plugin` / Agent Plugins 1.0), and one `naive agent setup` command so integrations stay current across vendors. |
| Naive platform operators | Safety lives on the server at the door, never in an uncontrolled harness; every supported harness and version would get a probe (What ships per harness). |

## 3. Context

This view defines the outermost interaction boundary between external parties/systems and the box's door.

| Neighbour | Direction | What passes |
|---|---|---|
| Outside parties (people, organizations) | Bidirectional | Human messages, replies, and signed acts, always mediated by an outside system. |
| Outside systems (Gmail, Slack, Twilio, coding-agent harnesses) | Bidirectional | Transport delivery, provider webhooks, and MCP tool calls; credentials stay in Nango or the harness, never in the box. |
| Naive platform channel bridges | Bidirectional | Translate provider-specific payloads into normalized activities and route outbound sends per function channel policy. |
| The box's door ([Authority and threat model](../B12-authority-and-threat-model/README.md)) | Inbound | Resolves handle via keyed hash, strips raw address, records the last hop as the channel, assigns an origin grade, and admits activities or signed acts. |
| [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md) | Outbound | Detailed M2/M1 record model for activities, conversations, handle links, consent, obligations, and connections. |
| Models and AI and What ships per harness | Outbound | Server-side move gating for uncontrolled models/harnesses and per-harness probe and retirement contracts. |

## 4. Black box

What this view provides and what it requires, one row per aspect. Required members are declared in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Context-level boundary separating parties, channels, systems, connections, and harnesses, plus the six-part harness distribution pattern. | Box boundary ([Hosted Naive platform](../D13-hosted-platform/README.md), `D13:box`), door policy ([Authority and threat model](../B12-authority-and-threat-model/README.md), `B12:permission`), and channel/connection records (`C5:connection`). |
| Function | (1) Last-hop channel attribution rule separating operated channels from pass-through harness relays. (2) Six-part harness distribution contract (MCP server, skills, plugin bundle, `naive agent setup`, agent docs, directory listings). | Channel normalization and identity resolution in [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md), server-side move gating in Models and AI, and per-harness probes in What ships per harness. |
| Authority | Safety lives on the server at the door, never in the harness; only operated channels carry consent, retention, and legal policy (CAN-SPAM, TCPA, GDPR). | Permission checks at the door (`B12:permission`). |
| Behavior | Inbound messages enter via bridge or harness relay, pass through the door (resolve handle, strip address, grade by last hop), and become immutable activities feeding derived conversations and obligations. | `Channels.tla` invariants (a grade of original requires a fetch, no cross-party auto-merge) and `Retire.tla` harness retirement guard. |
| Structure | Context diagram (section 5.1), 8-attribute channel definition (section 5.2), 3 non-channel exclusions, and 6-part distribution architecture (section 5.3). | Connection pointers (`C5:connection`) and request/obligation routing ([Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md), `B8:request`). |
| Derivation | Derived `Conversation` nodes and origin grades computed from immutable `Activity` events and last-hop attribution inside the box. | Activity and handle-link records in [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md). |
| Effects | Outbound messages routed through Naive platform channel bridges per function channel policy; plugin installation and auto-update on developer machines via `naive agent setup`. | Nango connection pointers (`C5:connection`) and door-approved outbound sends. |
| Observation | Per-harness version probes (What ships per harness), door admission/rejection logs, and TLC verification of `Channels.tla`, `Setup.tla`, and `Retire.tla`. | Harness probe telemetry and door audit trail. |

## 5. White box

How each of the eight aspects above is met inside this view.

| Aspect | How this view meets it |
|---|---|
| Purpose | Section 5.1 draws the end-to-end context boundary from outside parties and systems through Naive platform bridges and the door into box records, bound to `D13:box` and `C5:connection`. |
| Function | Section 5.2 defines the 8 attributes of a channel, the 3 exclusions, and the last-hop rule; section 5.3 defines the 6-part serious-vendor distribution pattern; bound to `C5:connection`. |
| Authority | The door resolves handles via keyed hashes, strips raw addresses, enforces server-side allowed moves, and applies consent/retention policy strictly on operated channels, bound to `B12:permission`. |
| Behavior | Section 7 walks operated-channel inbound delivery, mid-conversation harness switching, and `naive agent setup`, bound to `B8:request` and `docs/master/C5-channels-activities-conversations-identity-and-con/models/channels/Channels.tla`. |
| Structure | Separates Outside (parties, systems), Naive platform (channel bridges, door), and Box (activities, conversations, requests, handle links, channel policy), bound to `D13:box` and `C5:connection`. |
| Derivation | Conversations derive from immutable activities; a grade of original requires a fetch, so a relay never upgrades a paraphrase to fact, bound to `docs/master/C5-channels-activities-conversations-identity-and-con/models/channels/Channels.tla`. |
| Effects | Function channel policy routes outbound sends back through Nango bridges (`C5:connection`); `naive agent setup` writes harness plugin/MCP configuration locally (`docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/setup/Setup.tla`). |
| Observation | Section 8 records all 11 verified TLC configs across `docs/master/C5-channels-activities-conversations-identity-and-con/models/channels/Channels.tla`, `docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/setup/Setup.tla`, and `docs/master/B15-programs/models/retire/Retire.tla`. |

### 5.1 Context flow: parties, systems, bridges, and the door

```mermaid
flowchart LR
  subgraph OUT[Outside]
    PA[Parties: people, organizations]
    SY[Systems: Gmail, Slack, Twilio, harnesses]
  end
  subgraph PLAT[Naive platform]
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

How each piece of this is modelled (activities, conversations, identity links, channel policy, connections, origin grades) is in [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md).

### 5.2 The channel

A channel is a communication network with its own addressing scheme and delivery rules, run by a channel provider.

Its defining properties are:
- address scheme;
- who may start a conversation;
- threading;
- audience (one-to-one, group, or public);
- identity strength;
- content types;
- retention and law (CAN-SPAM, TCPA, GDPR);
- provider.

Three things are not channels:
- a **harness** runs agents and can be reached over channels;
- a **client or device** is below the channel;
- a **connection** is the box's pointer to a channel provider.

**Rule (decided):** the channel of an act is the **last hop that delivered it to the door**. This separates channels Naive merely receives through (a harness over MCP) from channels Naive operates (its own email or Slack bridge). Only operated channels carry policy, consent, and threading rules.

### 5.3 How Naive reaches harnesses: the pattern serious tool vendors use

Go-to-market is a plugin inside harnesses people already use, not Naive's own harness first (decided 2026-12-14 04:10Z); this pattern is how.

Stripe has the most complete version, then Cloudflare, Context7 and Supabase.

1. **One remote MCP server** over Streamable HTTP, with OAuth 2.1 (CIMD and DCR) and a bearer token for CI. This is the one thing every harness below accepts. Read-only tools carry `readOnlyHint`, because ChatGPT treats any other tool as a write and asks first. Fixed API keys and custom headers are avoided, because ChatGPT public listings and Perplexity reject them.
2. **Skills in the Agent Skills format** (SKILL.md), published at `/.well-known/agent-skills/index.json` with a sha256 digest per entry (Cloudflare's draft RFC). The older `/.well-known/skills/` path, which Stripe uses, is served too. `.agents/skills/` is the most portable install path: Codex, Grok Build, Gemini, OpenCode, Devin and VS Code all read it.
3. **One plugin per marketplace**, bundling the MCP server, skills, agents, and hooks so they update together. Claude's `.claude-plugin` format is a de facto common format: Codex, Devin, and VS Code read it. Agent Plugins 1.0 (`agent-plugins.org`) is accepted by Grok Build, VS Code, and Devin.
4. **One setup command**, `naive agent setup` (like `stripe agent setup` and `ollama launch`). It detects installed harnesses, installs the plugin where one exists, and otherwise falls back to MCP plus skills.
5. **Docs for agents.** Each docs page has a `.md` copy, and there is an `llms.txt`.
6. **Listing.** The MCP Registry, plus each vendor directory: Anthropic's, OpenAI's (which needs test cases, a demo video, and a test account), Cursor and Grok's, and ClawHub.

Keeping it working: plugins auto-update; marketplace entries pin a git ref or sha (`claude plugin validate`); and safety lives on the server, not in the harness (how models are kept to the allowed moves: [D3](../D3-models-and-ai/README.md)). No vendor found publishes tests of its integrations. Naive would: a probe per harness and version ([D7](../D7-what-ships-per-harness/README.md)).

## 6. Relationships

| Related view | Relationship |
|---|---|
| The box and its zones | Establishes that harnesses and outside systems sit in zone 3 outside the box and Naive platform. |
| The outside boundary | Defines roles, capabilities, and system-of-record boundaries for external connections. |
| [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md) | Realizes every box-side node shown in section 5.1 (`Activities`, `Conversation`, `Handle links`, `Channel policy`, `Connections`). |
| Models and AI | Realizes server-side move gating so an uncontrolled harness or model cannot execute illegal transitions. |
| Our harness and What ships per harness | Realize Naive's own later harness stages, per-harness packaging, version pinning, probes, and harness retirement. |

## 7. Runtime view

### 7.1 Inbound message on an operated channel (email or Slack)

1. A party sends a message through an outside system (Gmail or Slack).
2. The Naive platform's channel bridge receives the webhook via the business's Nango connection pointer.
3. The bridge delivers the payload to the box's door.
4. The door hashes the sender handle with the box's key, resolves or creates the handle link, strips the raw email/phone address, and records the last hop as the operated channel (applying channel policy, consent, and threading rules).
5. The door appends an immutable `Activity` event, updates the derived `Conversation` node, and creates any resulting `Request` or `Obligation` node.

### 7.2 Person switches from Claude Code to Slack mid-conversation

1. A person signs an act through Claude Code over the remote MCP server; the door records the last hop as the harness relay (no operated-channel consent/retention rules applied) and appends the act to the box's timeline.
2. Later, the same person replies on Slack; the Slack bridge delivers the reply to the door, which resolves the same party via keyed handle link and appends the activity to the box.
3. Because all state and conversation context live in the box rather than in either harness, the next move in either Claude Code or Slack sees the exact same live state.

### 7.3 Developer installs Naive into existing harnesses (`naive agent setup`)

1. The developer runs `naive agent setup`.
2. The command detects installed harnesses on the machine (Claude Code, Codex, Cursor, VS Code, Devin, Grok Build).
3. For each harness with a supported plugin format (`.claude-plugin` or Agent Plugins 1.0), it installs the pinned plugin bundle; for harnesses without plugin support, it falls back to registering the remote MCP server plus skills.

### 7.4 A step needs the founder, and the window closes

[The founder closes the window](talking-with-a-harness.md#9-runtime-view-the-founder-closes-the-window), with how a harness and Naive talk in both directions. `ap-window-only.cfg`, `ap-accept.cfg`, `ap-stranger.cfg`, `ap-no-mail.cfg` and `ap-twice.cfg` break their rules, and `ap-design.cfg` holds ([the model](talking-with-a-harness.md#10-model)).

## 8. Models

This context view has one model of its own, [asking a person](models/asking-a-person/README.md) (6 configs), and relies on three referenced [TLA+](ref:tla-plus) model suites verified with `node packages/daedalus/scripts/tla.ts` (11 configs total):

| Model folder | Configs verified | Result | What it proves for A4 |
|---|---|---|---|
| `docs/master/C5-channels-activities-conversations-identity-and-con/models/channels` | `Channels.cfg`, `BugJoinByThreadOnly.cfg`, `BugAnswerAnyReply.cfg`, `BugCrossPartyAuto.cfg`, `BugGradeByRelay.cfg`, `BugMoveOneActivity.cfg`, `OneThreadReachable.cfg` (7 configs) | `Channels.cfg` and `BugJoinByThreadOnly.cfg` hold; the 5 bug/reachability configs break | A grade of original requires a fetch (`BugGradeByRelay`), a conversation mixes parties only through a person's join (`BugCrossPartyAuto`), and a request is answered only by our reply in its own conversation (`BugAnswerAnyReply`, `BugMoveOneActivity`). |
| `docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/setup` | `Setup.cfg` (1 config) | `Setup.cfg` holds | An existing project's files become records only after a person decides the import (`ImportNeedsPerson`). |
| `docs/master/B15-programs/models/retire` | `design.cfg`, `nofreeze.cfg`, `noguard.cfg` (3 configs) | `design.cfg` holds; `nofreeze.cfg` and `noguard.cfg` break | One retire act, for anything that ends (a program version included), freezes new references and guards the retirement. |

## 9. Quality

Against [ISO/IEC 25010](ref:iso-iec-25010):

| Characteristic | Promise | How it is shown |
|---|---|---|
| Compatibility: interoperability | Uncontrolled harnesses and models receive only typed allowed moves and cannot bypass server-side invariants. | Remote MCP server gating (Models and AI) and per-harness probes (What ships per harness). |
| Security: confidentiality | Provider OAuth credentials never enter the box, and raw email addresses and phone numbers never enter a record (EE-563). | Door address stripping, keyed handle hashes, and Nango connection pointers (section 5.1, [Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md)). |
| Portability: installability | One setup command and common plugin bundles (`.claude-plugin`, Agent Plugins 1.0) install cleanly across harnesses with MCP+skills fallback. | `Setup.tla` (`Setup.cfg` holds) and `claude plugin validate`. |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| A4-1 | The channel of an act is the last hop that delivered it to the door; only operated channels carry policy, consent, and threading rules. | person's act | `B6:decision` (decided rule in section 5.2) |
| A4-2 | If an inbound message enters through a channel bridge or harness relay, then the door resolves handles to keyed hashes and strips raw addresses before writing a record. | code predicate | `packages/daedalus/src/checks/check-contact-details.ts` |
| A4-3 | If `naive agent setup` detects installed harnesses, then it installs the marketplace plugin where one exists and falls back to remote MCP plus skills without losing setup invariants. | model invariant | `docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/setup/Setup.cfg` |
| A4-4 | If a tool on the remote MCP server is read-only, then it carries `readOnlyHint` and uses OAuth 2.1 (CIMD/DCR) or CI bearer auth rather than fixed API keys or custom headers. | code predicate | `packages/naive/src/interfaces/mcp/server.ts` |

## 10. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): context viewpoint and stakeholder concerns.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): architecture definition stage.
- [ISO/IEC 25010](ref:iso-iec-25010): interoperability, confidentiality, and installability quality attributes.
- [MDA](ref:mda): relative independence from the Naive platform and the Effect platform.
- [W3C PROV](ref:prov-o): attribution and derivation for origin grades.
- [TLA+](ref:tla-plus): formal verification of channel last-hop grading, plugin setup, and retirement.
- Microsoft Bot Framework Activity schema (`channelId`, `conversation`, `from`, `recipient`), W3C Activity Streams 2.0 (actor, object, context), RFC 5322 threading (`In-Reply-To`, `References`), Matrix bridges (one shared room model behind many networks), contact-center omnichannel routing, speech act theory as applied to email (Cohen, Carvalho and Mitchell, 2004), identity resolution (deterministic versus probabilistic matching), and Knowledge-Centered Service (KCS).

## 11. Decisions

- 2026-12-14 04:10Z (Torian): go-to-market is a plugin inside harnesses people already use, not Naive's own harness first.
- 2026-12-14 10:21Z, 10:43Z (Torian): box versus Naive platform versus harness boundary; pointers only inside the box, never credentials or contact details.
- 2026-12-25 21:03Z (Torian, EE-563): contact details are kept in one table of the business's own database and in no record. This replaces their part of the line above.
- 2026-12-15 04:43Z (Torian): verified the fold pass; confirmed that `naive agent setup` is written as decided design, with its build status not stated in the source.
- [EE-406](../../decisions/EE-406.json): 13-section complete view standard applied to this rewrite.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | Marketplace entries pin a git ref or sha (`claude plugin validate`), and plugins auto-update ([section 5.3](#53-how-naive-reaches-harnesses-the-pattern-serious-tool-vendors-use)). |
| 2 | answered | Context lives in the box, never in a harness; switching harnesses mid-conversation reads the box's live state through the door ([section 7.2](#72-person-switches-from-claude-code-to-slack-mid-conversation)). |
| 3 | answered | Channel connections start via Nango connection pointers ([Channels, activities, conversations, identity and connections](../C5-channels-activities-conversations-identity-and-con/README.md)) and harnesses attach via `naive agent setup` ([section 7.3](#73-developer-installs-naive-into-existing-harnesses-naive-agent-setup)); implementation is tracked in [section 13](#13-open-work). |
| 4 | answered | Inbound messages on operated channels that require work create `Request` and `Obligation` nodes routed by the door ([Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | Uncontrolled harnesses only see allowed moves; draft actions wait at the door's gate until a person signs them ([Authority and threat model](../B12-authority-and-threat-model/README.md)). |
| 6 | answered | Inbound acts are attributed by last hop at the door ([section 5.2](#52-the-channel), [section 8](#8-models)) and deduplicated by act id; raw addresses are stripped before a record is written. |
| 7 | answered | A wrong grade is caught at the door: a grade of original requires a fetch, so a second relay cannot upgrade a paraphrase to fact ([section 8](#8-models), `BugGradeByRelay`). |
| 8 | open | not built (owner F-master): a bound on the cost and time of a bridge delivery or a harness call. |
| 9 | answered | Outbound sends leave only through Naive platform channel bridges governed by per-function channel policy, consent, and legal rules ([section 5.2](#52-the-channel)). |
| 10 | answered | Concurrent acts from multiple harnesses and operated channels serialize through the box's single door ([section 7.1](#71-inbound-message-on-an-operated-channel-email-or-slack)). |
| 11 | answered | Retiring a harness or plugin version follows `Retire.tla` ([section 8](#8-models): freeze new runs and guard in-flight work). |
| 12 | answered | Safety lives on the server at the door ([Authority and threat model](../B12-authority-and-threat-model/README.md)), never in the harness; no credentials enter the box and no raw contact details enter a record (EE-563). |

## 13. Open work

1. **`a4-remote-mcp-and-plugin-bundle`**: build the hosted remote MCP server exposing typed allowed moves and package the `.claude-plugin` and Agent Plugins 1.0 bundles with `claude plugin validate` in CI.
2. **`a4-naive-agent-setup-cli`**: implement `naive agent setup` to detect installed harnesses, install the pinned plugin bundle where supported, fall back to MCP plus skills, and run a live connectivity probe.
3. **`a4-agent-docs-and-directory-listings`**: publish `.md` copies for every docs page plus `llms.txt`, and prepare listing artifacts (test cases, demo video, test account) for the MCP Registry, Anthropic, OpenAI, Cursor/Grok, and ClawHub directories.
4. **`a4-rfc5322-and-speech-act-refs`**: catalogue RFC 5322 and Cohen, Carvalho and Mitchell, 2004 in `packages/naive/src/records/layers/knowledge/references/references.json` so every citation in section 10 resolves via `ref:`.

## Folded out of this view
- Headings renumbered; "Piece 1 ... (decided)" labels dropped, since everything here is decided.
- The diagram's "Platform" box is the Naive platform.
- Section 15's heading "The pattern every serious `platform` uses" now says tool vendors (Stripe, Cloudflare, Context7, Supabase), so `platform` is not used bare; "No `platform` found" now reads "No vendor found".
- The go-to-market decision (plugin first, 12-14 04:10Z) is stated as the reason for section 3.
- "(section 6)" now links D7, where the per-harness probes live; safety on the server links D3.
- (confirmed by Torian 04:43Z) `naive agent setup` (item 4) is written as decided design; whether it is built is not stated in the source. Recommend marking it not built until the status check says otherwise.
