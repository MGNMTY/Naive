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
