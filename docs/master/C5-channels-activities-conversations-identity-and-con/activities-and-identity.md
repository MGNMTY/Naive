# Activities, conversations, identity linking, and channel policy

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

Moved word for word from section White box (subsections 1 to 4) of [C5 Channels, activities, conversations, identity and connections](README.md) to keep the view README under 32 KB.

### 1. The activity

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

### 2. The conversation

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

### 3. Identity linking

**The door resolves, the box stores.**
- The door must know who sent an act before it can judge authority.
- The door is the last place the raw address exists. It resolves the handle and strips it.
- The box keeps one **link node** per handle. Each holds:
  - an HMAC keyed hash of the normalized handle;
  - the channel and the party (an organization for shared addresses);
  - the link strength, who made it and when.

So an act that comes in brings no address into a record. The addresses a business writes to are in one table of their own (EE-563, [where a guest's address is kept](email-for-a-founder.md#3-where-a-guests-address-is-kept)). The HMAC secret is a Naive platform key service. It travels with an exported box, and exporting is a person's act.

**Link lifecycle:** proposed, then verified, then revoked.
- **Deterministic** links are verified automatically: the channel authenticates (a signed-in Slack workspace member) or the party proves possession (a code sent and returned).
- **Probabilistic** links (the judge) are only proposed, and a person confirms them.

An **unknown sender** stays unresolved. An agent may propose a prospect party.

**A link is not a signature.** A linked handle makes an activity stated and attested by the channel. A person's act inside the box still needs signed identity.

### 4. Channel policy per function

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
