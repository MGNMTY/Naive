# A4 How people reach the box: channels and harnesses

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | architecture definition |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 14 1. Goal; 14 2. Piece 1: the channel (decided); 15 2. The pattern every serious platform uses |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

## 1. Goal

Naive never touches a person or an event directly. Every contact is a **party**, reached on a **channel**, carried by a **system**. Context lives in the box, never in a harness, so a person can move between Claude, Grokbot, Slack, email and SMS and nothing is lost.

Standards used:
- Microsoft Bot Framework Activity schema (`channelId`, `conversation`, `from`, `recipient`);
- W3C Activity Streams 2.0 (actor, object, context);
- [W3C PROV](ref:prov-o) (attribution and derivation, for grades);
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

How each piece of this is modelled (activities, conversations, identity links, channel policy, connections, origin grades) is in [C5](../C5-channels-activities-conversations-identity-and-con/README.md).

## 2. The channel

A channel is a communication network with its own addressing scheme and delivery rules, run by a channel provider.

Its defining properties are:
- address scheme;
- who may start a conversation;
- threading;
- audience (one-to-one, group or public);
- identity strength;
- content types;
- retention and law (CAN-SPAM, TCPA, GDPR);
- provider.

Three things are not channels:
- a **harness** runs agents and can be reached over channels;
- a **client or device** is below the channel;
- a **connection** is the box's pointer to a channel provider.

**Rule (decided):** the channel of an act is the **last hop that delivered it to the door**. This separates channels Naive merely receives through (a harness over MCP) from channels Naive operates (its own email or Slack bridge). Only operated channels carry policy, consent and threading rules.

## 3. How Naive reaches harnesses: the pattern serious tool vendors use

Go-to-market is a plugin inside harnesses people already use, not Naive's own harness first (decided 2026-12-14 04:10Z); this pattern is how.

Stripe has the most complete version, then Cloudflare, Context7 and Supabase.

1. **One remote MCP server** over Streamable HTTP, with OAuth 2.1 (CIMD and DCR) and a bearer token for CI. This is the one thing every harness below accepts. Read-only tools carry `readOnlyHint`, because ChatGPT treats any other tool as a write and asks first. Fixed API keys and custom headers are avoided, because ChatGPT public listings and Perplexity reject them.
2. **Skills in the Agent Skills format** (SKILL.md), published at `/.well-known/agent-skills/index.json` with a sha256 digest per entry (Cloudflare's draft RFC). The older `/.well-known/skills/` path, which Stripe uses, is served too. `.agents/skills/` is the most portable install path: Codex, Grok Build, Gemini, OpenCode, Devin and VS Code all read it.
3. **One plugin per marketplace**, bundling the MCP server, skills, agents and hooks so they update together. Claude's `.claude-plugin` format is a de facto common format: Codex, Devin and VS Code read it. Agent Plugins 1.0 (agent-plugins.org) is accepted by Grok Build, VS Code and Devin.
4. **One setup command**, `naive agent setup` (like `stripe agent setup` and `ollama launch`). It detects installed harnesses, installs the plugin where one exists, and otherwise falls back to MCP plus skills.
5. **Docs for agents.** Each docs page has a `.md` copy, and there is an llms.txt.
6. **Listing.** The MCP Registry, plus each vendor directory: Anthropic's, OpenAI's (which needs test cases, a demo video and a test account), Cursor and Grok's, and ClawHub.

Keeping it working: plugins auto-update; marketplace entries pin a git ref or sha (`claude plugin validate`); and safety lives on the server, not in the harness (how models are kept to the allowed moves: [D3](../D3-models-and-ai/README.md)). No vendor found publishes tests of its integrations. Naive would: a probe per harness and version ([D7](../D7-what-ships-per-harness/README.md)).

## Folded out of this view
- Headings renumbered; "Piece 1 ... (decided)" labels dropped, since everything here is decided.
- The diagram's "Platform" box is the Naive platform.
- Section 15's heading "The pattern every serious platform uses" now says tool vendors (Stripe, Cloudflare, Context7, Supabase), so "platform" is not used bare; "No platform found" now reads "No vendor found".
- The go-to-market decision (plugin first, 12-14 04:10Z) is stated as the reason for section 3.
- "(section 6)" now links D7, where the per-harness probes live; safety on the server links D3.
- (confirmed by Torian 04:43Z) `naive agent setup` (item 4) is written as decided design; whether it is built is not stated in the source. Recommend marking it not built until the status check says otherwise.
