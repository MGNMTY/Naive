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
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z; 13-section pass 2026-12-21 |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | What exists outside my business's box, where my data lives today, and whether moving a kind of record into Naive is worth it and loses nothing. |
| A person with an account | Signing in is one thing and what I may do is another: which business facts are in the box, and what happens to my workers when my account is suspended. |
| Harness and connector builders | What a capability manifest must declare, what makes a capability verified, and when a person's act through a harness counts. |
| Naive platform builders | Which arrows cross the boundary, that each one goes through the door, and which outside systems the box may write to. |
| Counsel and auditors | Money, payroll, tax and executed contracts stay with the regulated rail that holds them; who moved a record type and when. |

## Context

Say what exists outside the box, how each outside thing touches it, and how Naive decides which information it should hold as the system of record. A founder running Naive through a harness (the plugin go-to-market) should be told by code, not prose, what Naive can hold, where their data lives today, and when moving it into Naive is worth it.

This view does not define the door's rules ([the authority and threat model view](../B12-authority-and-threat-model/README.md)), connections and channels ([the channels view](../C5-channels-activities-conversations-identity-and-con/README.md)), roles, holdings and person pointers ([the operators view](../B14-operators/README.md)), how a decision is framed and decided ([the decisions view](../B6-decisions/README.md)), or which model services act at each boundary ([D3](../D3-models-and-ai/README.md)).

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Tell a founder, by code, what exists outside the box, how each outside thing touches it, and which information Naive should hold as the system of record. |
| Function | Classify every outside thing by the role it plays (source, authority, mechanism, party); publish capability manifests; run four tests per record type and recommend where it should live; move a record type between systems of record through five stages. |
| Authority | Every arrow crosses at the door. Only a person moves a record type's stage, with no delegation, and retiring the old tool needs an override and a reason. A person's act through a third-party harness counts only when signed with that person's own key. The Naive platform authenticates accounts; authorization comes from the box's role records. |
| Behavior | A record type's system of record moves through external, synced, cutover, naive and retired. Cutover freezes the old tool first and completes only when nothing is pending. Retired is absorbing. |
| Structure | Outside things are held inside as citations and signals (sources), obligation and control records (authorities), roles, worker definitions and connections (mechanisms), and parties with one relationship per role. Manifests are Naive platform data. An account on the Naive platform maps to a person pointer in a box. |
| Derivation | The record-type manifest and each record type's four-test result are generated from the Naive platform's own model, never written. A business sees manifests narrowed by its connections and permission records, and nothing is copied into the box. |
| Effects | Reading an outside tool through a connection; revoking its write access at cutover (the freeze); pulling until drained. Outbound sync exists only toward a declared external system of record. |
| Observation | Every stage move is an act on the timeline. A capability is declared, verified or broken by a probe on the pinned version. The source-of-truth matrix row always says what the kind's state says. |

### The four boundary roles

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

### Capability manifests

When the plugin asks a new founder "how do you manage investors today?", the answer must come from code. Manifests are Naive platform data, shipped and versioned with the Naive platform and never written by a business (confirmed by Torian 04:43Z). There is a generated record-type manifest, one manifest per harness and one per system, and roles are manifests too ([EE-346](../../decisions/EE-346.json)). Each capability is declared, verified or broken. The full text is in [capability-manifests.md](capability-manifests.md).

### Accounts, doors and where facts live

The web app, the CLI and MCP are doors onto the same box. A fact about the business is in the box. The Naive platform holds accounts: it authenticates, and the box's role records authorize. An account on the Naive platform maps to a person pointer in a box. The rules, the guest role and the conditions (AC-1 to AC-6) are in [accounts-and-doors.md](accounts-and-doors.md).

## White box

| Aspect | Realization and binding |
|---|---|
| Purpose | The four-test rule below and the shipped default answer per record type. Binding: `none: not built`. |
| Function | The source-of-truth matrix that reads and writes resolve through, in [resolve.ts](../../../packages/naive/src/store/connectors/resolve.ts), and the ties check in [check-sources.ts](../../../packages/naive/src/platform/check-sources.ts). The system-of-record kind changes a row of that matrix. |
| Authority | The door admits each stage move as a person's act under [the permission kind](../B12-authority-and-threat-model/kinds/permission.json), and a third-party harness act only with the person's [signing key](../B12-authority-and-threat-model/kinds/signing-key.json). |
| Behavior | The lifecycle below, model-checked in [SystemOfRecord.tla](./models/system-of-record/SystemOfRecord.tla) with [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg). |
| Structure | A mechanism is held as a [connection](../C5-channels-activities-conversations-identity-and-con/kinds/connection.json) or a [role](../B14-operators/kinds/role.json); the seed harness manifest is `packages/naive/src/interfaces/adapters/claude-code.json`. |
| Derivation | Role instructions are rendered from `role.json` by `packages/naive/src/roles/render.ts`. The record-type manifest generator has no code yet. |
| Effects | Reads, the freeze and the pull all go through a [connection](../C5-channels-activities-conversations-identity-and-con/kinds/connection.json), which holds a pointer and never contents. |
| Observation | Stage moves append to the one timeline of [the graph machine](../../../packages/naive/src/platform/graph/README.md). |

### The system-of-record rule (code decides)

For one record type, Naive should be the system of record when all four hold:

1. Institutional: the data is about the business itself (decisions, goals, rules, parties and relationships, documents, plans, meetings).
2. No custody: no regulated rail or legal custody holds it (money movement, payroll, tax, bank balances, executed contracts stay with Stripe, Gusto, the bank, DocuSign; Naive mirrors and points).
3. Modelled: Naive covers it end to end (a schema, a node kind, and at least one workflow that writes it), read from the manifest.
4. Not a mechanism: the outside tool's value is not the act itself (Gmail delivers mail, a calendar holds slots). Naive owns the message and the meeting record, not the delivery.

All four true: recommend Naive. Test 2 or 4 false: recommend external with a pointer and, where useful, a mirror. Test 3 false: recommend external for now and record a gap with an owner. The recommendation is a proposal on a decision; only a person moves a record type.

Naive ships a default answer per record type (the four tests run on the Naive platform's own model); a business overrides it with a decision (decided 2026-12-14 04:26Z to 04:28Z).

Worked case: a founder keeps customers in HubSpot. Parties and relationships pass all four, so Naive recommends moving them; HubSpot sequences (sending email) fail test 4 and stay. Stripe customer balances fail test 2 and stay.

### The lifecycle (a node kind per record type)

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

### Greenfield and brownfield (Torian, 2026-12-14 04:29Z)

Onboarding first asks whether the business already runs on other systems.

- Brownfield (an existing business, the second door of EE-271): each record type it already keeps elsewhere starts at external, and the move in [the lifecycle](#the-lifecycle-a-node-kind-per-record-type) applies.
- Greenfield (a new business, no systems yet): there is nothing to move. A record type that passes the four tests starts at naive, born in Naive, with no sync and no cutover. A type that fails test 2 or 4 (money, payroll, delivery of mail) gets a recommendation of which outside tool to adopt (`naive tools recommend`), and starts at external once a person connects it.
- The same rule answers both; only the starting state differs. A greenfield business that later adopts an outside tool for a type Naive already holds is refused a second system of record for it (`check-sources` ties), unless a person moves the type back to synced.

## Relationships

- **[The authority and threat model view](../B12-authority-and-threat-model/README.md):** owns the door every boundary arrow crosses, the permission kind that admits a stage move, and the signing key behind a person's act through a harness.
- **[The channels view](../C5-channels-activities-conversations-identity-and-con/README.md):** owns the connection kind through which a mechanism is reached, frozen and pulled.
- **[The operators view](../B14-operators/README.md):** owns roles, holdings and the person pointer an account on the Naive platform maps to.
- **[The decisions view](../B6-decisions/README.md):** a recommendation to move a record type is a proposal on a decision, and a synced conflict is filed as one.
- **[B3](../B3-theorems-t1-to-t8/README.md):** theorem T7, every boundary crossing goes through the door.
- **[D3](../D3-models-and-ai/README.md), [D5](../D5-other-effect-modules/README.md), [D7](../D7-what-ships-per-harness/README.md), [D13](../D13-hosted-platform/README.md):** the bindings for models at the boundary, the clock, what ships per harness and the hosted Naive platform.

## Runtime view: a founder moves customers from a CRM into Naive

Trigger: during plugin onboarding, the founder says "we use HubSpot for customers". Where: the harness on the founder's laptop (Claude Code), a client of the naive MCP server (the Naive platform's door) on the hosted Naive platform ([D13](../D13-hosted-platform/README.md)), HubSpot outside, reached through the harness's own HubSpot connection.

1. The harness agent calls the naive MCP tool for the capability manifest. It reads that `party` and `relationship` pass all four tests. Node: system-of-record kind for `party`, state external.
2. Naive proposes the move as an open decision (`sor-party`), with the test results and what stays in HubSpot (sequences). Route `decisions/[id]`: open.
3. The founder decides "move". `naive sor link party --by <person>` (not built): external to synced. An agent's attempt is refused (`OnlyPersonMoves`).
4. The harness reads HubSpot companies and contacts through its connection and hands them to Naive's import route. A model conforms each to the `party` schema and an embedding model proposes duplicates (how: [D3](../D3-models-and-ai/README.md)); code merges exact matches, and a person settles the rest as decisions. Writes: `parties/[id]` (held drafts for agent writes, accepted by the person), `relationship/<party>/customer`. No contact detail enters a record (EE-563); each party keeps a pointer to its HubSpot record.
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

## Models

Model: [SystemOfRecord.tla](./models/system-of-record/SystemOfRecord.tla), TLC 2.19. Invariants: no write made in the old tool is lost to Naive (`NoLostWrite`), only a person moves a stage (`OnlyPersonMoves`), once Naive holds it the old tool is frozen (`OneWriterInNaive`). Property: retired stays retired.

| Config | Change | Result |
|---|---|---|
| [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg) | the design | no error, 11 distinct states |
| [SorNoFreezeLoss.cfg](./models/system-of-record/SorNoFreezeLoss.cfg) | cutover does not freeze the old tool | `NoLostWrite` breaks: Link, BeginCutover, Complete, ExtWrite |
| [SorNoFreeze.cfg](./models/system-of-record/SorNoFreeze.cfg) | same, checking one writer | `OneWriterInNaive` breaks: Link, BeginCutover, Complete |
| [SorNoDrain.cfg](./models/system-of-record/SorNoDrain.cfg) | complete without draining | `NoLostWrite` breaks: ExtWrite, Link, BeginCutover, Complete |
| [SorAgentMoves.cfg](./models/system-of-record/SorAgentMoves.cfg) | an agent may move a stage | `OnlyPersonMoves` breaks: Link |

Failure scenarios from the bug paths: a sales rep updates a deal in HubSpot after the cutover and the update never reaches Naive (no freeze); a deal edited the hour before cutover is dropped (no drain); an agent links or cuts over a CRM on its own (agent moves). The design refuses all three: the cutover freezes first, completes only at zero pending, and every move is a person's.

## Quality

- **No lost write:** a write made in the old tool is never lost to Naive (`NoLostWrite`).
- **One writer:** once Naive holds a record type, the old tool is frozen (`OneWriterInNaive`).
- **A person moves it:** no agent moves a stage (`OnlyPersonMoves`), and retired stays retired (`RetiredStays`).
- **Told by code:** what Naive can hold, sync or should leave alone is read from a manifest, never from prose.

### Conditions

Each condition this view states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). Rows with no binding wait on the open work below.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| OB-1 | If an arrow crosses the boundary, then it goes through the door. | code predicate | `none: not built` |
| OB-2 | If a record type passes all four tests, then Naive recommends itself; if test 2 or 4 fails, then external with a pointer; if test 3 fails, then external for now and a gap with an owner. | code predicate | `none: not built` |
| OB-3 | If a record type's stage moves, then a person made the act. | model invariant | [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg) `OnlyPersonMoves` |
| OB-4 | If Naive holds a record type, then the old tool is frozen. | model invariant | [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg) `OneWriterInNaive` |
| OB-5 | If a cutover completes, then nothing was pending, so no write made in the old tool is lost. | model invariant | [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg) `NoLostWrite` |
| OB-6 | If the old tool is retired, then an override and a reason are recorded, and the type never leaves retired. | model invariant | [SystemOfRecord.cfg](./models/system-of-record/SystemOfRecord.cfg) `RetiredStays` |
| OB-7 | If a person's act arrives through a third-party harness, then it counts only when signed with that person's own key. | code predicate | `none: not built` |
| OB-8 | If a capability is shown as verified, then our probe passed on the pinned version. | code predicate | `none: not built` |
| OB-9 | If a business adopts an outside tool for a record type Naive already holds, then a second system of record is refused unless a person moves the type back to synced. | code predicate | `none: not built` |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): the context viewpoint.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): the architecture definition stage.
- ICOM arrows of function modeling: the four boundary roles are the four arrows of a box (input, control, mechanism, output).

## Decisions

| When (UTC) | Decision | By |
|---|---|---|
| 2026-12-14 04:26Z to 04:28Z | Naive ships a default system-of-record answer per record type, and a business overrides it with a decision. Every move is a person's, with no delegation. Retiring the old tool is a one-way door. | Torian |
| 2026-12-14 04:29Z | Greenfield and brownfield follow one rule and differ only in the starting state. | Torian |
| 2026-12-15 04:43Z | Capability manifests are Naive platform data, shipped and versioned with the Naive platform. | Torian |
| [EE-346](../../decisions/EE-346.json) | Roles are manifests: `role.json` is the only source of a role's instructions. | in force |
| [EE-350](../../decisions/EE-350.json) | The laptop working copy and its offline sync merge are deleted. | in force |
| 2026-12-15 07:20Z to 07:24Z | The web app, the CLI and MCP are doors onto one box. The Naive platform holds accounts and authenticates; the box's role records authorize. An account on the Naive platform maps to a person pointer. | Torian |
| 2026-12-15 07:33Z | The box lives only on the Naive platform. | Torian (card) |
| 2026-12-15 07:41Z | One account across several businesses, the guest role, and digital workers in the org chart ([accounts-and-doors.md](accounts-and-doors.md)). | Torian |

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table). The subject is the system-of-record kind.

| # | State | Answer |
|---|---|---|
| 1 | open | A change to the four tests or to a manifest while a record type is in synced or cutover has no rule: not built. |
| 2 | answered | [The system-of-record rule](#the-system-of-record-rule-code-decides): a changed test result is a new recommendation on a decision, and the stage moves only by a person's act. |
| 3 | answered | [Models](#models), `OnlyPersonMoves`: every move starts with a person's act, and the kind never starts itself. |
| 4 | answered | [The system-of-record rule](#the-system-of-record-rule-code-decides): a record type Naive does not model fails test 3, stays external, and a gap is recorded with an owner. |
| 5 | open | A cutover that no person completes or reverts leaves the old tool frozen with no reminder or deadline: not built. |
| 6 | answered | [The lifecycle](#the-lifecycle-a-node-kind-per-record-type): a stage has no transition for a repeated event, and the import merges exact duplicates in code. |
| 7 | answered | [The lifecycle](#the-lifecycle-a-node-kind-per-record-type): a wrong move is reverted by a person from cutover or naive to synced, and a business overrides a wrong default with a decision. |
| 8 | open | The pull loop at cutover has no bound on time or cost: not built. |
| 9 | answered | [The lifecycle](#the-lifecycle-a-node-kind-per-record-type): the freeze is undone by a revert; retiring the old tool is the one-way door and needs an override and a reason. |
| 10 | answered | [Models](#models), `OneWriterInNaive`, and [Greenfield and brownfield](#greenfield-and-brownfield-torian-2026-12-14-0429z): a second system of record for one type is refused. |
| 11 | answered | [The lifecycle](#the-lifecycle-a-node-kind-per-record-type): cutover reverts to synced, naive reverts to synced, and retired is absorbing. |
| 12 | answered | [Black box](#black-box), Authority: only a person, with no delegation. |

## Open work

Open builds this view makes possible, all owned by F-master:

1. **The system-of-record kind and its stage acts:** the node kind, the person-only acts (link, begin cutover, complete, revert, retire), the freeze through the connection and the drain, tested against the five model configs.
2. **The four-test rule and the record-type manifest:** generate the manifest, run the four tests on the Naive platform's own model, ship the default answers, and bind OB-2.
3. **The import route and conflict decisions:** conform outside records to their schema, propose duplicates, and file a synced same-field conflict as a decision.
4. **Harness and system manifests with probes:** the three capability states, and bind OB-7 and OB-8.
5. **Accounts and person pointers:** map an account on the Naive platform to a person pointer and revoke workers' outside credentials in the same act (AC-1 to AC-6 in [accounts-and-doors.md](accounts-and-doors.md)).

Gap rows 1, 5 and 8 need a design answer before their builds.

## Folded out of this view

- 2026-12-21: brought to the 13 sections. The old parts map as follows: Goal to Context; the four boundary roles to Black box; capability manifests to [capability-manifests.md](capability-manifests.md), word for word; the system-of-record rule, lifecycle, and greenfield and brownfield to White box; the model check to Models. No text was dropped.
- 2026-12-21: folded in the accounts, doors and guests draft (agreed by Torian 2026-12-15 07:20Z to 07:41Z) as [accounts-and-doors.md](accounts-and-doors.md).
- The "effect/ai at this boundary" column of the boundary roles table is removed, so this context view stays independent of the Effect platform; those bindings are in [D3](../D3-models-and-ai/README.md) and [D5](../D5-other-effect-modules/README.md). The runtime view's `LanguageModel.generateObject` and `EmbeddingModel` are written in plain terms with a link to D3.
- `platform/clock.ts` is written as the Naive platform's clock, with the code path in D5. "The router (section 1, T7)" now links T7 in B3 and names the router as the Naive platform's door; the diagram's box now holds the venture's records, rules, roles and timeline, with the router labelled as the Naive platform (per A1 and B1, confirmed 04:18Z).
- The two manifest texts (section 3 part 5 and C5 part 7.4, moved 04:32Z) are merged into part 3. The `Skill.toFiles`/`Skill.fromFiles` and `McpServer` wording moves to D3. Manifests are written as shipped Naive platform data, versioned with the Naive platform (confirmed by Torian 04:43Z).
- Part 4.1 gains the decided default: Naive ships a default answer per record type, and a business overrides it (12-14 04:26Z to 04:28Z). Part 4.2 gains the decided rules: every move is a person's with no delegation, and retiring the old tool is a one-way door with an override and a reason.
- Headings are renumbered 1 to 5; internal references (section 6, 6.2) now point to parts 4 and 4.2.
- "Rebuilding `naive mcp` on `McpServer` is its own design item" is dropped here; it is a plan, covered by D3 and D5.
