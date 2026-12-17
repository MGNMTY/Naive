# A3 The outside: boundary roles, system of record, capability manifest

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis |
| Evidence | models/system-of-record |
| Encoded as schema | no |
| Implemented | no |
| Sources | C5 7.4 Capability manifests (moved, confirmed 04:32Z); 3 1. Goal; 3 4. The four boundary roles; 3 5. Naive knows itself: the capability manifest; 3 6. When Naive should be the system of record; 3 7. Runtime view: a founder moves customers from a CRM into N |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

## 1. Goal

Say what exists outside the box, how each outside thing touches it, and how Naive decides which information it should hold as the system of record. A founder running Naive through a harness (the plugin go-to-market) should be told by code, not prose, what Naive can hold, where their data lives today, and when moving it into Naive is worth it.

## 2. The four boundary roles

| Role | Arrow | What it is | Examples | Held inside as |
|---|---|---|---|---|
| Source | input, left | something we only read | public records, filings, market data, a counterpart's reply, the clock | a citation or a signal, with provenance |
| Authority | control, top | something whose rules bind us | law and regulators, signed contracts, standards (APQC, GAAP, ISO), the legal company's charter, the founder authoring a rule | an obligation or control record citing the outside text |
| Mechanism | mechanism, bottom | something that acts for us | people acting, models, SaaS tools, rails (bank, payments, email), compute, the harness | a role, a worker definition or a connection (pointer, never contents) |
| Party | output, right (often also input) | someone we deal with | customers, investors, lenders, candidates, suppliers, government | a party plus one relationship per role |

Rules:

1. An outside entity is drawn once per role it plays. Google is a mechanism (calendar), a party (a vendor we pay) and a source (search). The founder is a mechanism (acts), an authority (authors controls) and may be a party (shareholder).
2. The legal company is outside. The box is the model of the business; the registered entity is the thing whose name we act under, so anything done under its name is an output a person carries out.
3. The clock is outside. Files cannot tell time; whatever runs the code (OS, harness, host) provides it, and the Naive platform's clock is the one door it comes through, so a test or simulation can pin it (`NAIVE_NOW`; code path in [D5](../D5-other-effect-modules/README.md)).
4. Every arrow that crosses the boundary goes through the door, the Naive platform's router (T7 in [B3](../B3-theorems-t1-to-t8/README.md)). A model's output at any boundary is a proposal: it passes its schema, then code or a person settles it. Which model services act at each boundary is in [D3](../D3-models-and-ai/README.md).

```mermaid
flowchart LR
  subgraph AUTH[Authorities: controls]
    law[Law, regulators]
    contracts[Signed contracts]
    standards[Standards: APQC, GAAP, ISO]
    founderRule[Founder authoring rules]
  end
  subgraph SRC[Sources: inputs]
    records[Public records, filings]
    market[Market data]
    replies[Counterpart replies]
    clock[Clock, from the runtime]
  end
  subgraph BOX[The venture: records, rules, roles, timeline]
    router((Door: router, Naive platform))
  end
  subgraph PARTY[Parties: outputs and inputs]
    customers[Customers]
    investors[Investors, lenders]
    candidates[Candidates, staff]
    government[Government]
  end
  subgraph MECH[Mechanisms]
    people[People acting]
    harness[Harness: Claude Code, Cursor, Codex]
    models[Models]
    saas[SaaS: CRM, calendar, inbox]
    rails[Rails: bank, payments, payroll]
  end
  AUTH -->|controls| router
  SRC -->|inputs| router
  router -->|outputs, person-sent| PARTY
  PARTY -->|replies, signals| router
  MECH -->|perform, via connections and MCP| router
```

## 3. Naive knows itself: capability manifests

When the plugin asks a new founder "how do you manage investors today?", the answer it gives ("Naive can hold these, sync from these, and should not replace these") must come from code.

- Manifests are Naive platform data: shipped and versioned with the Naive platform, never written by a business (confirmed by Torian 04:43Z). A capability is a fact about the tool, not about the business.
- The record-type manifest is generated, never written: for each record type, its schema, its node kind and statechart, the routes that write it, the workflows that produce it, the connectors that can sync it, and its system-of-record test result (part 4).
- There is one manifest per harness and one per system. Each capability is in one of three states: declared (the vendor says so), verified (our probe passed on the pinned version) or broken (a probe or a real call failed). Today's seed is `packages/naive/src/interfaces/adapters/claude-code.json` with `mentura adapters verify`.
- A harness manifest says whether the harness calls MCP tools, runs hooks, keeps a session, renders which formats, and on which surfaces (CLI, IDE, web, mobile, chat app).
- A system manifest lists its actions, each tagged read, send, pay or sign, and every action other than read carries its approval class. It is generated from Nango's catalog, and for MCP servers from their own tool lists.
- Skills shown to a harness are generated from the same manifests and checked back against them, so a SKILL.md cannot claim what the code does not do. Each manifest is rendered into the text agents read and served to the harness through the MCP door (how: [D3](../D3-models-and-ai/README.md)), so an agent can ask where something lives instead of guessing.
- A business sees the Naive platform's manifests narrowed by its connections and permission records. Nothing is copied into the box.
- First party (our web app, CLI and MCP server) and third party (Claude Code, Cursor, Codex, Grok and others) differ in trust, not in features.
- A person's act (decide, approve, connect) through a third-party harness counts only when it is signed with the person's own key on their device (the `naive` key store). Otherwise the harness only drafts, and the person confirms in a first-party surface. A harness's claim that a person approved never counts.

- Roles are manifests too (EE-346). A role's `role.json` (what it answers for, what it reads and makes, who verifies it, its tier, level and decision classes) is the only source of its instructions. The text an agent reads is rendered from it and served in the brief, so no role keeps a hand-written SKILL.md, and a role's "never" rules are its decision classes at the door, the reviewer rule of a handoff, and the deny rules the harness entry ships ([D7](../D7-what-ships-per-harness/README.md)). Built: `packages/naive/src/roles/render.ts` renders it and `roleInstructions` in `packages/naive/src/roles/roles.ts` serves it (`node packages/naive/src/roles/roles.ts show <id>`); the 109 hand-written role SKILL.md files are deleted.

## 4. When Naive should be the system of record

### 4.1 The rule (code decides)

For one record type, Naive should be the system of record when all four hold:

1. Institutional: the data is about the business itself (decisions, goals, rules, parties and relationships, documents, plans, meetings).
2. No custody: no regulated rail or legal custody holds it (money movement, payroll, tax, bank balances, executed contracts stay with Stripe, Gusto, the bank, DocuSign; Naive mirrors and points).
3. Modelled: Naive covers it end to end (a schema, a node kind, and at least one workflow that writes it), read from the manifest.
4. Not a mechanism: the outside tool's value is not the act itself (Gmail delivers mail, a calendar holds slots). Naive owns the message and the meeting record, not the delivery.

All four true: recommend Naive. Test 2 or 4 false: recommend external with a pointer and, where useful, a mirror. Test 3 false: recommend external for now and record a gap with an owner. The recommendation is a proposal on a decision; only a person moves a record type.

Naive ships a default answer per record type (the four tests run on the Naive platform's own model); a business overrides it with a decision (decided 2026-12-14 04:26Z to 04:28Z).

Worked case: a founder keeps customers in HubSpot. Parties and relationships pass all four, so Naive recommends moving them; HubSpot sequences (sending email) fail test 4 and stay. Stripe customer balances fail test 2 and stay.

### 4.2 The lifecycle (a node kind per record type)

```mermaid
stateDiagram-v2
  [*] --> external
  external --> synced: link (person)
  synced --> cutover: begin cutover (person), freeze the old tool
  cutover --> naive: complete (person), only once drained
  cutover --> synced: revert (person)
  naive --> synced: revert (person), unfreeze
  naive --> retired: retire old tool (person, override and reason)
  retired --> [*]
```

- external: the outside tool is the system of record; Naive reads (a source).
- synced: both write; a same-field conflict is filed as a decision for a person (not built: the offline sync merge that did this was deleted with the laptop working copy, EE-350).
- cutover: the old tool is frozen (read-only or its write access revoked through its connection), and Naive pulls until nothing is pending.
- naive: Naive is the system of record; the old tool is a downstream copy at most.
- retired: the old tool is gone; absorbing, so no revert.

Every move is a person's act, with no delegation. Retiring the old tool is a one-way door: it needs an override and a reason. The source-of-truth matrix (`store/connectors/resolve.ts`, `knowledge/sources.json` rules) stays the table reads and writes resolve through; this kind is what changes a row of it, so the row always says what the kind's state says.

### 4.3 Model check (TLC 2.19)

Model: `models/system-of-record/SystemOfRecord.tla`. Invariants: no write made in the old tool is lost to Naive (`NoLostWrite`), only a person moves a stage (`OnlyPersonMoves`), once Naive holds it the old tool is frozen (`OneWriterInNaive`). Property: retired stays retired.

| Config | Change | Result |
|---|---|---|
| `SystemOfRecord.cfg` | the design | no error, 11 distinct states |
| `SorNoFreezeLoss.cfg` | cutover does not freeze the old tool | `NoLostWrite` breaks: Link, BeginCutover, Complete, ExtWrite |
| `SorNoFreeze.cfg` | same, checking one writer | `OneWriterInNaive` breaks: Link, BeginCutover, Complete |
| `SorNoDrain.cfg` | complete without draining | `NoLostWrite` breaks: ExtWrite, Link, BeginCutover, Complete |
| `SorAgentMoves.cfg` | an agent may move a stage | `OnlyPersonMoves` breaks: Link |

Failure scenarios from the bug paths: a sales rep updates a deal in HubSpot after the cutover and the update never reaches Naive (no freeze); a deal edited the hour before cutover is dropped (no drain); an agent links or cuts over a CRM on its own (agent moves). The design refuses all three: the cutover freezes first, completes only at zero pending, and every move is a person's.

### 4.4 Greenfield and brownfield (Torian, 2026-12-14 04:29Z)

Onboarding first asks whether the business already runs on other systems.

- Brownfield (an existing business, the second door of EE-271): each record type it already keeps elsewhere starts at external, and the move in 4.2 applies.
- Greenfield (a new business, no systems yet): there is nothing to move. A record type that passes the four tests starts at naive, born in Naive, with no sync and no cutover. A type that fails test 2 or 4 (money, payroll, delivery of mail) gets a recommendation of which outside tool to adopt (`naive tools recommend`), and starts at external once a person connects it.
- The same rule answers both; only the starting state differs. A greenfield business that later adopts an outside tool for a type Naive already holds is refused a second system of record for it (`check-sources` ties), unless a person moves the type back to synced.

## 5. Runtime view: a founder moves customers from a CRM into Naive

Trigger: during plugin onboarding, the founder says "we use HubSpot for customers". Where: the harness on the founder's laptop (Claude Code), a client of the naive MCP server (the Naive platform's door) on the hosted Naive platform ([D13](../D13-hosted-platform/README.md)), HubSpot outside, reached through the harness's own HubSpot connection.

1. The harness agent calls the naive MCP tool for the capability manifest. It reads that `party` and `relationship` pass all four tests. Node: system-of-record kind for `party`, state external.
2. Naive proposes the move as an open decision (`sor-party`), with the test results and what stays in HubSpot (sequences). Route `decisions/[id]`: open.
3. The founder decides "move". `naive sor link party --by <person>` (not built): external to synced. An agent's attempt is refused (`OnlyPersonMoves`).
4. The harness reads HubSpot companies and contacts through its connection and hands them to Naive's import route. A model conforms each to the `party` schema and an embedding model proposes duplicates (how: [D3](../D3-models-and-ai/README.md)); code merges exact matches, and a person settles the rest as decisions. Writes: `parties/[id]` (held drafts for agent writes, accepted by the person), `relationship/<party>/customer`. Contact details are not imported; each party keeps a pointer to its HubSpot record.
5. The founder begins cutover: synced to cutover. The HubSpot connection's write access for those objects is revoked through the connection (the freeze). Naive pulls until nothing is pending.
6. Complete: cutover to naive, refused while anything is pending. `knowledge/sources.json` gains the rule `party -> naive`.
7. Later, the founder retires HubSpot for parties: naive to retired.

Failure path: step 6 with a pending HubSpot edit is refused and names the pull to run. A conflict during step 4 is a decision, never a silent overwrite.

Built today: the source-of-truth matrix and `check-sources` (resolve.ts), `naive migrate` (agent rewrites a project as records). Not built: synced conflict decisions, the manifest, the four-test rule, the system-of-record kind, the import route, the freeze, entity resolution by embeddings.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant H as HubSpot
  end
  box Founder's laptop
    participant A as Harness agent
  end
  box Hosted Naive platform
    participant N as naive MCP (router, Naive platform)
  end
  A->>N: capability manifest
  N-->>A: party passes 4 tests
  N->>N: open decision sor-party
  F->>N: decide move, link (person)
  Note over N: party SoR external to synced
  A->>H: read contacts (harness connection)
  A->>N: import, conform to schema (model), dedupe (embeddings)
  Note over N: parties/[id] held drafts, person accepts
  F->>N: begin cutover (person)
  N->>H: revoke write via connection (freeze)
  Note over N: synced to cutover
  loop until nothing pending
    N->>H: pull
  end
  alt pending > 0
    N-->>F: complete refused, run pull
  else drained
    F->>N: complete (person)
    Note over N: cutover to naive, sources.json rule party -> naive
  end
  Note over N,A: not built: manifest, rule, kind, import, freeze
```

## Folded out of this view
- The "effect/ai at this boundary" column of the boundary roles table is removed, so this context view stays independent of the Effect platform; those bindings are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md). The runtime view's `LanguageModel.generateObject` and `EmbeddingModel` are written in plain terms with a link to D3.
- `platform/clock.ts` is written as the Naive platform's clock, with the code path in D5. "The router (section 1, T7)" now links T7 in B3 and names the router as the Naive platform's door; the diagram's box now holds the venture's records, rules, roles and timeline, with the router labelled as the Naive platform (per A1 and B1, confirmed 04:18Z).
- The two manifest texts (section 3 part 5 and C5 part 7.4, moved 04:32Z) are merged into part 3. The `Skill.toFiles`/`Skill.fromFiles` and `McpServer` wording moves to D3. Manifests are written as shipped Naive platform data, versioned with the Naive platform (confirmed by Torian 04:43Z).
- Part 4.1 gains the decided default: Naive ships a default answer per record type, and a business overrides it (12-14 04:26Z to 04:28Z). Part 4.2 gains the decided rules: every move is a person's with no delegation, and retiring the old tool is a one-way door with an override and a reason.
- Headings are renumbered 1 to 5; internal references (section 6, 6.2) now point to parts 4 and 4.2.
- "Rebuilding `naive mcp` on `McpServer` is its own design item" is dropped here; it is a plan, covered by D3 and D5.
