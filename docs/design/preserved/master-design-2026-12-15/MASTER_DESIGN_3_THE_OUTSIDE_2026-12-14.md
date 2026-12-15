# Master design, section 3: the outside and the system of record

> MOVED 2026-12-15: this section's pieces now live in [A3](views/A3-the-outside-boundary-roles-system-of-record-capabi.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build (Torian, 2026-12-14 00:39Z: designs sealed before code). Builds on section 1 (the box, amendment 3.1: mechanisms are outside, the box is knowledge, institution, procedure and mechanism contracts) and section 2 (relationships, the engagement program).

## 1. Goal

Say what exists outside the box, how each outside thing touches it, and how Naive decides which information it should hold as the system of record. A founder running Naive through a harness (the plugin go-to-market) should be told by code, not prose, what Naive can hold, where their data lives today, and when moving it into Naive is worth it.

## 2. Decisions this section rests on

- People, the legal company, models, calendars, inboxes, banks and compute are outside (section 1, 3.1).
- Contact details live only in the founder's own tools; Naive keeps a pointer through a connection (section 2, Q3).
- One party may hold several roles (section 2, Q2).
- Go-to-market now: Naive's code hosted, records on the person's file system, run through the CLI and MCP inside a harness the person already uses, which brings its own connections. Our own harness is designed now and released when it serves the strategy (Torian, 2026-12-14 04:10Z and 04:20Z). This narrows the 12-07 "own harness" decision to a release-timing question.
- Integrate regulated rails, never rebuild them (11-30, 12-06).

## 3. Two shapes considered (pstack architect)

- Shape A, an entity list (C4 system context): the system in the middle and each outside person or system around it. Familiar, but it has no place to say whether an outside thing feeds us facts, binds us, acts for us or receives from us, and one entity (Google) appears once while playing three parts.
- Shape B, boundary roles (IDEF0 A-0, IEEE 1320.1): sort the outside by how it touches the box, the four ICOM arrows. An entity appears once per role it plays.

Picked B. It is the same notation as section 1, it keeps controls apart from mechanisms (the distinction the whole design rests on), and it gives each role one kind of inside record.

## 4. The four boundary roles

| Role | Arrow | What it is | Examples | Held inside as | effect/ai at this boundary |
|---|---|---|---|---|---|
| Source | input, left | something we only read | public records, filings, market data, a counterpart's reply, the clock | a citation or a signal, with provenance | `LanguageModel.generateObject` with a Schema to conform it, `Decision` to classify it, `EmbeddingModel` to match it, `TranscriptionModel` for recordings |
| Authority | control, top | something whose rules bind us | law and regulators, signed contracts, standards (APQC, GAAP, ISO), the legal company's charter, the founder authoring a rule | an obligation or control record citing the outside text | `Decision` for "does this clause create a duty", code for dates and counts |
| Mechanism | mechanism, bottom | something that acts for us | people acting, models, SaaS tools, rails (bank, payments, email), compute, the harness | a role, a worker definition or a connection (pointer, never contents) | `McpServer` and `Skill` (how a harness reaches us), `Tool`/`Toolkit`, `Model` and the provider packages, `Telemetry` |
| Party | output, right (often also input) | someone we deal with | customers, investors, lenders, candidates, suppliers, government | a party plus one relationship per role | `EmbeddingModel` for entity resolution, `Decision` for fit against a stakeholder profile |

Rules:

1. An outside entity is drawn once per role it plays. Google is a mechanism (calendar), a party (a vendor we pay) and a source (search). The founder is a mechanism (acts), an authority (authors controls) and may be a party (shareholder).
2. The legal company is outside. The box is the model of the business; the registered entity is the thing whose name we act under, so anything done under its name is an output a person carries out.
3. The clock is outside. Files cannot tell time; whatever runs the code (OS, harness, host) provides it, and `platform/clock.ts` is the one door it comes through, so a test or simulation can pin it (`NAIVE_NOW`).
4. Every arrow that crosses the boundary goes through the router (section 1, T7). A model's output at any boundary is a proposal: it passes a Schema, then code or a person settles it.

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
  subgraph BOX[The venture: knowledge, institution, procedure, mechanism contracts]
    router((Router))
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

## 5. Naive knows itself: the capability manifest

When the plugin asks a new founder "how do you manage investors today?", the answer it gives ("Naive can hold these, sync from these, and should not replace these") must come from code.

- The manifest is generated, never written: for each record type, its schema, its node kind and statechart, the routes that write it, the workflows that produce it, the connectors that can sync it, and its system-of-record test result (section 6).
- Skills shown to a harness are generated from the same manifest with `effect/ai` `Skill.toFiles`, and checked back with `Skill.fromFiles`, so a SKILL.md cannot claim what the code does not do.
- Served to the harness through `McpServer` with the Agent Skills extension. Rebuilding `naive mcp` on `McpServer` is its own design item (the Effect audit thread).

## 6. When Naive should be the system of record

### 6.1 The rule (code decides)

For one record type, Naive should be the system of record when all four hold:

1. Institutional: the data is about the business itself (decisions, goals, rules, parties and relationships, documents, plans, meetings).
2. No custody: no regulated rail or legal custody holds it (money movement, payroll, tax, bank balances, executed contracts stay with Stripe, Gusto, the bank, DocuSign; Naive mirrors and points).
3. Modelled: Naive covers it end to end (a schema, a node kind, and at least one workflow that writes it), read from the manifest.
4. Not a mechanism: the outside tool's value is not the act itself (Gmail delivers mail, a calendar holds slots). Naive owns the message and the meeting record, not the delivery.

All four true: recommend Naive. Test 2 or 4 false: recommend external with a pointer and, where useful, a mirror. Test 3 false: recommend external for now and record a gap with an owner. The recommendation is a proposal on a decision; only a person moves a record type.

Worked case: a founder keeps customers in HubSpot. Parties and relationships pass all four, so Naive recommends moving them; HubSpot sequences (sending email) fail test 4 and stay. Stripe customer balances fail test 2 and stay.

### 6.2 The lifecycle (a node kind per record type)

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
- synced: both write; the existing sync merge (EE-178) files same-field conflicts as decisions.
- cutover: the old tool is frozen (read-only or its write access revoked through its connection), and Naive pulls until nothing is pending.
- naive: Naive is the system of record; the old tool is a downstream copy at most.
- retired: the old tool is gone; absorbing, so no revert.

Every move is a person's act. The source-of-truth matrix (`store/connectors/resolve.ts`, `knowledge/sources.json` rules) stays the table reads and writes resolve through; this kind is what changes a row of it, so the row always says what the kind's state says.

### 6.3 Model check (TLC 2.19)

Model: `models/system-of-record/SystemOfRecord.tla`. Invariants: no write made in the old tool is lost to Naive (`NoLostWrite`), only a person moves a stage (`OnlyPersonMoves`), once Naive holds it the old tool is frozen (`OneWriterInNaive`). Property: retired stays retired.

| Config | Change | Result |
|---|---|---|
| `SystemOfRecord.cfg` | the design | no error, 11 distinct states |
| `SorNoFreezeLoss.cfg` | cutover does not freeze the old tool | `NoLostWrite` breaks: Link, BeginCutover, Complete, ExtWrite |
| `SorNoFreeze.cfg` | same, checking one writer | `OneWriterInNaive` breaks: Link, BeginCutover, Complete |
| `SorNoDrain.cfg` | complete without draining | `NoLostWrite` breaks: ExtWrite, Link, BeginCutover, Complete |
| `SorAgentMoves.cfg` | an agent may move a stage | `OnlyPersonMoves` breaks: Link |

Failure scenarios from the bug paths: a sales rep updates a deal in HubSpot after the cutover and the update never reaches Naive (no freeze); a deal edited the hour before cutover is dropped (no drain); an agent links or cuts over a CRM on its own (agent moves). The design refuses all three: the cutover freezes first, completes only at zero pending, and every move is a person's.

### 6.4 Greenfield and brownfield (Torian, 2026-12-14 04:29Z)

Onboarding first asks whether the business already runs on other systems.

- Brownfield (an existing business, the second door of EE-271): each record type it already keeps elsewhere starts at external, and the move in 6.2 applies.
- Greenfield (a new business, no systems yet): there is nothing to move. A record type that passes the four tests starts at naive, born in Naive, with no sync and no cutover. A type that fails test 2 or 4 (money, payroll, delivery of mail) gets a recommendation of which outside tool to adopt (`naive tools recommend`), and starts at external once a person connects it.
- The same rule answers both; only the starting state differs. A greenfield business that later adopts an outside tool for a type Naive already holds is refused a second system of record for it (`check-sources` ties), unless a person moves the type back to synced.

## 7. Runtime view: a founder moves customers from a CRM into Naive

Trigger: during plugin onboarding, the founder says "we use HubSpot for customers". Where: the harness on the founder's laptop (Claude Code), the naive MCP server on the same laptop, HubSpot outside, reached through the harness's own HubSpot connection.

1. The harness agent calls the naive MCP tool for the capability manifest. It reads that `party` and `relationship` pass all four tests. Node: system-of-record kind for `party`, state external.
2. Naive proposes the move as an open decision (`sor-party`), with the test results and what stays in HubSpot (sequences). Route `decisions/[id]`: open.
3. The founder decides "move". `naive sor link party --by <person>`: external to synced. An agent's attempt is refused (`OnlyPersonMoves`).
4. The harness reads HubSpot companies and contacts through its connection and hands them to Naive's import route. `LanguageModel.generateObject` conforms each to the `party` schema; `EmbeddingModel` proposes duplicates; code merges exact matches, and a person settles the rest as decisions. Writes: `parties/[id]` (held drafts for agent writes, accepted by the person), `relationship/<party>/customer`. Contact details are not imported; each party keeps a pointer to its HubSpot record.
5. The founder begins cutover: synced to cutover. The HubSpot connection's write access for those objects is revoked through the connection (the freeze). Naive pulls until nothing is pending.
6. Complete: cutover to naive, refused while anything is pending. `knowledge/sources.json` gains the rule `party -> naive`.
7. Later, the founder retires HubSpot for parties: naive to retired.

Failure path: step 6 with a pending HubSpot edit is refused and names the pull to run. A conflict during step 4 is a decision, never a silent overwrite.

Built today: the source-of-truth matrix and `check-sources` (resolve.ts), sync merge and conflict decisions (EE-178), `naive migrate` (agent rewrites a project as records). Not built: the manifest, the four-test rule, the system-of-record kind, the import route, the freeze, entity resolution by embeddings.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant H as HubSpot
  end
  box Laptop
    participant A as Harness agent
    participant N as naive MCP (router)
  end
  A->>N: capability manifest
  N-->>A: party passes 4 tests
  N->>N: open decision sor-party
  F->>N: decide move, link (person)
  Note over N: party SoR external to synced
  A->>H: read contacts (harness connection)
  A->>N: import, conform (generateObject), dedupe (embeddings)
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

## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| The source-of-truth matrix is a static table; nothing records how a row changed or who moved it | `store/connectors/resolve.ts`, `knowledge/sources.json` |
| No capability manifest; SKILL.md files are hand-written | `packages/naive/src/interfaces/skills/` |
| The MCP server is hand-written, with no Agent Skills extension | `interfaces/mcp/server.ts` (Effect audit thread) |
| The model port is our own | `core/effect/model.ts` (Effect audit thread) |
| Obligations from contracts and law have no record type | not built (section 4, meetings, needs it too) |

## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): retiring the old tool is a one-way door. Naive to retired needs a person's override and a written reason, kept on the record.
2. Decided 2026-12-14 (Torian): Naive ships the four-test answer per record type as a default (an unvalidated prior, generated from the manifest), and a business's own facts (custody, the tools it uses) override it.
3. Decided 2026-12-14 (Torian): every move stays a person's, for every record type. Agents only propose.
