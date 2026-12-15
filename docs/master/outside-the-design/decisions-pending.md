# Decisions and alternatives, to become EE records in the repo

Not part of the master design. Word for word from the old sections.

<!-- from section 1: 2. Two shapes considered (pstack architect) (MASTER_DESIGN_1_THE_BOX_2026-12-14.md) -->
## 2. Two shapes considered (pstack architect)

Systems this touches: the element graph (`engine/element-graph.ts`), APQC's tree (`functions/pcf.json`), the workflow schema (`process`, step `activity`), the graph machine and the one timeline (`platform/graph/`), the router, people and parties, signed identity, the hidden layout.

| | Shape A: everything through the root | Shape B: tunnel to the lowest common ancestor |
|---|---|---|
| Rule | Every arrow between two boxes goes up to level 0 and back down | An arrow rises only to the lowest box that holds both ends, then descends (IDEF0 tunnelling, IEEE 1320.1) |
| A task talking to its sibling task | Goes through the venture | Stays inside its activity |
| Who owns routing | The venture, for every message | Each parent, for its own diagram |
| Whole venture learns | Yes | Yes, because every write already lands on the one timeline at the root |
| Cost | The venture is a bottleneck; noise at the top | No extra hops |

Picked: **B**. Each piece of state has one owner (the box whose diagram holds the arrow), there is one way to cross a boundary, and a box needs to know only its parent's boundary.

<!-- from section 2: 2. Decisions this section rests on (MASTER_DESIGN_2_RELATIONSHIPS_2026-12-14.md) -->
## 2. Decisions this section rests on

- One relationship node kind with a `role` field, not one kind per role (Torian, 2026-12-14 00:27Z).
- Strategy defines profiles of who we need; port functions find people who match (Torian, 01:41Z).
- Alignment is a state, set from evidence, never a verb we perform (01:41Z).
- A SAFE holder is not a lender; ownership instruments live in `governance/ownership.json` (01:20Z).
- People are outside the box (02:07Z).

<!-- from section 2: 3. Two shapes considered (pstack architect) (MASTER_DESIGN_2_RELATIONSHIPS_2026-12-14.md) -->
## 3. Two shapes considered (pstack architect)

| | Shape A: a status on each role's own record (account, investor, candidate) | Shape B: one relationship kind over party x role |
|---|---|---|
| Owners of lifecycle logic | One per record type, so 6 or more copies | One table on the graph machine |
| "Who do we have in each role?" | A different query per record type | One query |
| Today's code | `account.schema.json#status` has `prospect`, not on the machine; `investors/[id]` has no lifecycle | Nothing yet |
| Role-specific facts (check size, salary band, contract value) | Live with the status | Live on the role's own record, which points at the relationship |

Picked: **B**. One owner for the lifecycle, one way to ask, and the role records keep only what differs.

<!-- from section 2: 9. Questions answered by Torian (MASTER_DESIGN_2_RELATIONSHIPS_2026-12-14.md) -->
## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): `icp-profile` merges into the stakeholder profile. The customer profile becomes `foundation/stakeholders/customer`, one shape for every role, with the ICP's extra fields as role-specific fields; `icp-profile` migrates and its route redirects.
2. Decided 2026-12-14 (Torian): yes. One party may hold several roles at once, one relationship per role (`relationship/<party>/investor` and `relationship/<party>/board`), each with its own lifecycle.
3. Decided 2026-12-14 (Torian): only in the founder's own tools. Naive keeps a pointer to the founder's CRM or inbox entry (through a connection), and contact details never enter the box.

<!-- from section 3: 2. Decisions this section rests on (MASTER_DESIGN_3_THE_OUTSIDE_2026-12-14.md) -->
## 2. Decisions this section rests on

- People, the legal company, models, calendars, inboxes, banks and compute are outside (section 1, 3.1).
- Contact details live only in the founder's own tools; Naive keeps a pointer through a connection (section 2, Q3).
- One party may hold several roles (section 2, Q2).
- Go-to-market now: Naive's code hosted, records on the person's file system, run through the CLI and MCP inside a harness the person already uses, which brings its own connections. Our own harness is designed now and released when it serves the strategy (Torian, 2026-12-14 04:10Z and 04:20Z). This narrows the 12-07 "own harness" decision to a release-timing question.
- Integrate regulated rails, never rebuild them (11-30, 12-06).

<!-- from section 3: 3. Two shapes considered (pstack architect) (MASTER_DESIGN_3_THE_OUTSIDE_2026-12-14.md) -->
## 3. Two shapes considered (pstack architect)

- Shape A, an entity list (C4 system context): the system in the middle and each outside person or system around it. Familiar, but it has no place to say whether an outside thing feeds us facts, binds us, acts for us or receives from us, and one entity (Google) appears once while playing three parts.
- Shape B, boundary roles (IDEF0 A-0, IEEE 1320.1): sort the outside by how it touches the box, the four ICOM arrows. An entity appears once per role it plays.

Picked B. It is the same notation as section 1, it keeps controls apart from mechanisms (the distinction the whole design rests on), and it gives each role one kind of inside record.

<!-- from section 3: 9. Questions answered by Torian (MASTER_DESIGN_3_THE_OUTSIDE_2026-12-14.md) -->
## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): retiring the old tool is a one-way door. Naive to retired needs a person's override and a written reason, kept on the record.
2. Decided 2026-12-14 (Torian): Naive ships the four-test answer per record type as a default (an unvalidated prior, generated from the manifest), and a business's own facts (custody, the tools it uses) override it.
3. Decided 2026-12-14 (Torian): every move stays a person's, for every record type. Agents only propose.

<!-- from section 4: 2. Decisions this section rests on (MASTER_DESIGN_4_MEETINGS_2026-12-14.md) -->
## 2. Decisions this section rests on

- Code decides, models only answer: a model reads "sometime next month" into a window; a person confirms it; code solves times.
- Only a person contacts a counterpart. A person's single approval of a timed send (exact message, documents, recipient, channel, time) counts as that person contacting them; any change puts the send back to waiting for approval (Torian, card, 2026-12-14 04:29Z).
- Don't build a calendar or a booking page. Calendars (Google, CalDAV), booking tools (Cal.com, Calendly) and mail are mechanisms reached through connections (section 3). Naive reads free/busy only, never event contents.
- Contact details live only in the founder's tools (section 2, Q3).

<!-- from section 4: 9. Questions answered by Torian (MASTER_DESIGN_4_MEETINGS_2026-12-14.md) -->
## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): a meeting obligation belongs to the function that holds the relationship (Finance for investors, Human Capital for one-on-ones, Governance for the board), citing the agreement it comes from as its control.
2. Decided 2026-12-14 (Torian): both, picked per role by the founder. The default is the person's message with the solver's top times and an iCalendar invite (iTIP) for the chosen one; a founder may set a booking link (Cal.com, limited to the solver's slots) for a role, such as customers.
3. Decided 2026-12-14 (Torian): opt-in per send and disclosed in the message. A tracked link's opens come back as a source signal on the relationship, never a state change.

<!-- from section 5: 9. Questions answered by Torian (MASTER_DESIGN_5_OUR_HARNESS_2026-12-14.md) -->
## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): stage 1's web app is a new app inside the Naive monorepo (Next.js and shadcn, on the router and AG-UI); Mentura's useful screens move in over time.
2. Decided 2026-12-14 (Torian): no measure. Stage 1 is released on his judgment of the drawbacks of prompt-driven engagement; the web app is object-first (6.1).

<!-- from section 7: 7. Questions for Torian (one at a time) (MASTER_DESIGN_7_STRATEGY_CONTRACTS_2026-12-14.md) -->
## 7. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): a person's step declares the records it writes, like any other step.
2. Decided 2026-12-14 (Torian): add "define values and what the business will not do" as an activity under 1.2.1, writing the values record (E4), subject to the membership test.
3. Decided 2026-12-14 (Torian): the six processes in the last row of section 4 stay record-less in Strategy; their outputs are handoffs and decisions, and the receiving function owns and writes the records they cause.

<!-- from section 8: 5. Questions for Torian (one at a time) (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
## 5. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): `requirement` moves to Products; 2.2.3 writes it, and requirements still derive from Strategy's goals (a boundary input).
2. Decided 2026-12-14 (Torian): bind all 14 to the producing processes of section 1.3; none is deleted (a business switches off processes it does not run).
3. Decided 2026-12-14 (Torian): `money-summary` is a derived view, computed on read from the ledger, payments and budget, and never written; its 10 writing steps stop writing it.

<!-- from section 9: 4. Questions for Torian (one at a time) (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 4. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): keep `opportunity`, retire `deal`; its 41 reads point at opportunity, and its schema and route go with a migration.
2. Decided 2026-12-14 (Torian): bind all of them: the 11 unused types and the 6 read-only ones each get the producing process in section 2.

<!-- from section 10: 4. Question for Torian (MASTER_DESIGN_10_ALL_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 4. Question for Torian

1. Apply R1 to R9 to the remaining nine functions directly, and bring you only the cases the rules do not settle?

Decided 2026-12-14 (Torian): yes, apply the rules and bring only the unsettled cases. The result is section 11.

<!-- from section 16: 1. Why this section (MASTER_DESIGN_16_FUNCTIONS_AS_MODULES_2026-12-14.md) -->
## 1. Why this section

Today the PCF is data (`packages/naive/src/functions/pcf.json`). There are 400 workflow TypeScript modules with step builders, but their code steps have no bodies, and no APQC element is a module. Sections 1, 12 and 13 say what an element is (IDEF0 ICOM, sandboxed levels, placement by T8, derive-not-read). This section is the method that writes all 13 functions that way, top down.

<!-- from section 19: 10. Questions (one at a time, on cards) (MASTER_DESIGN_19_STRATEGY_PILOT_MODULES_2026-12-14.md) -->
## 10. Questions (one at a time, on cards)

1. Decided 15:11Z: retire the top goal; 1.1.4 writes the vision, 1.2.6 writes objectives (goals), owned by 1.2.
2. Decided 15:12Z: delete first, own what survives (section 11: 22 deleted, 6 kept).
3. Decided 15:15Z (Torian): records move to their owner's folder, and the folder is NAMED, never numbered: strategy/business-strategy/mission, not strategy/1.2/mission. The name is the same head-noun title as the master document (section 6): business-concept-and-long-term-vision, business-strategy, strategic-initiatives, business-models. APQC ids stay inside the modules. Names must be unique within a function, which a check enforces (not built).

<!-- from section 20: 5. Decided (MASTER_DESIGN_20_MASTER_RECORDS_2026-12-14.md) -->
## 5. Decided

- 15:18Z to 15:22Z (Torian): one folder per function, process groups as views, one master record per process group; sections carry state; repeating transactional records stay one file each (recommendations accepted).
- 15:23Z (Torian): the 1.1 group is named "concept and vision".

<!-- from section 25: 4. Decided (MASTER_DESIGN_25_HOW_NAIVE_USES_EFFECT_2026-12-15.md) -->
## 4. Decided
03:30Z: HttpApi is the HTTP contract (reverses 12-14 audit); signing and hashing move to `effect/crypto` (reverses "keep signing"); keep Next.js + shadcn over Effect UI; every Effect module behind our own port with the version pinned (all are `@stability unstable` at 4.2.1); `LayerMap` per business; `ExecutionPlan` provider fallback; `eventlog` later only for local and hosted sync, never the timeline.

03:21Z:
1. One Entity per business for the door: yes.
2. Conformance line per harness x model pair: Torian sets it, as a bet line.

<!-- from D10, moved by the 2026-12-15 review of group D. Point 1 confirmed 05:49Z; points 2 and 3 open. -->
## D10: points for Torian

1. Routes come from node kinds (one object page per kind), not hand-written pages (recommend yes).
2. The person's key signs in the browser and never reaches the server; whether it is a passkey-backed signer is open (recommend passkey-backed, so no raw key sits in the browser). Decided 2026-12-15 13:45Z: passkey with ES256 WebAuthn assertions (EE-338, [D10](../D10-the-web-app/README.md)).
3. Every act carries the seq it was built on, and the door refuses a stale one with the current state (recommend yes; this is what makes generated buttons safe).

## B12: points for Torian

1. Identity acts (adding a passkey, changing the recovery person, starting or cancelling a recovery) always need a fresh passkey assertion with user verification. Decided 2026-12-15 21:10Z (EE-342, [B12](../B12-authority-and-threat-model/README.md) section 8).

## D13: points for Torian

1. The compute vendor for the runners, which must keep long-running processes: Fly.io, Render or Railway. Box databases are Neon in every option ([D13](../D13-hosted-platform/README.md)). Decided 2026-12-15 21:37Z: Cloudflare, one Durable Object per box, with Fly.io plus Neon as the fallback (EE-344, superseding EE-343).
