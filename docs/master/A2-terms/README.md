# A2 Terms

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | inspection (Torian, 2026-12-15 02:06Z card); EE-095 term engine tests and `Noun.tla` |
| Evidence | [engine.ts](../../../packages/naive/src/terms/engine.ts), [admit.ts](../../../packages/naive/src/terms/admit.ts), [bypass-guard-test.ts](../../../packages/naive/src/terms/bypass-guard-test.ts), `docs/master/B17-nouns-definitions-and-metrics/models/noun/Noun.tla` |
| Encoded as schema | partial (admitted terms and ontology live in `packages/naive/src/terms/admitted.json` and `ontology.json`; the 24 architectural context terms below are still markdown prose) |
| Implemented | partial (EE-095 term engine and ontology gate are built in `packages/naive/src/terms/`; verdict-per-text-hash for `R-N1` is open work) |
| Sources | 24 Terms (decided 2026-12-15 02:06Z); EE-095 term engine; EE-383 box definition |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z; rewritten to the 13 sections of a complete view (EE-406), awaiting review |
| Serves | FD1, FD3, FD4 (shared vocabulary and admission discipline for every view and noun) |

This view defines the 24 architectural terms that every view of the master design uses with one fixed meaning, and specifies the black-box boundary of the EE-095 term engine that admits formal terms and nouns without assertion or bypass.

## 2. Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder and product owner (Torian) | Core words (`box`, `Naive platform`, `harness`, `door`, `operator`, `holding`) never drift in meaning across views, code, or user-facing copy. |
| View authors and spec writers | One authoritative glossary so no view invents a private synonym or writes the word `platform` bare. |
| Nouns, definitions and metrics | Needs the term engine to publish a machine-checkable verdict per text hash (`R-N1`) so noun admission verifies that the admitted text is the exact text that passed. |
| Builders and automated checks | `packages/naive/src/terms/` enforces term admission, Lean theorem references, and bypass guards so no symbolic term enters unverified. |

## 3. Context

Terms sit at the conceptual boundary of the master design and connect directly to the EE-095 term engine in `packages/naive/src/terms/`.

| Neighbour | Direction | What passes |
|---|---|---|
| The box and its zones and [Hosted Naive platform](../D13-hosted-platform/README.md) | Bidirectional | Define the spatial and tenancy boundary of `box`, `Naive platform`, `harness`, and `door` (EE-383). |
| [Levels 0 to 6](../B1-levels-0-to-6/README.md) | Outbound | Uses `venture` (level 0) and `element` (levels 1 to 6) with fixed meanings. |
| [Authority and threat model](../B12-authority-and-threat-model/README.md) and [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) | Outbound | Realize `door`, `router`, and `gate` as the single admission and routing boundary. |
| [Operators](../B14-operators/README.md) | Outbound | Realizes `operator`, `operators`, and `holding` (never deployment on-call staff). |
| Output types and derivation and [Documents and snapshots](../B9-documents-and-snapshots/README.md) | Outbound | Realize `snapshot` (frozen, leaves the box) versus `working copy` (editable, inside). |
| The business folder | Outbound | Realizes `business folder` (records at rest outside any box; claims until replayed). |
| Nouns, definitions and metrics | Bidirectional | Consumes the EE-095 term engine verdict (`R-N1`) to gate noun admission. |
| Daedalus docs checks (`check-design-docs.ts`, `citations.ts`) | Outbound | Enforce the non-bare `platform` rule, and that every standard cited here links to its catalog record. |

## 4. Black box

What this view provides and what it requires, one row per aspect. Required members are declared in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | One unambiguous architectural vocabulary (24 decided terms) and one deterministic term-admission pipeline (EE-095). | Person-recorded decisions (`B6:decision`) for every term addition, rename, or retirement. |
| Function | (1) Canonical glossary lookup for all master design views. (2) Deterministic evaluation of proposed terms against properties, cross-relations, fixtures, and Lean theorems (`engine.ts`, `admit.ts`). (3) Requested by `R-N1`, proposed, not decided: derived verdict per text hash. | Element hierarchy (`B1:element`), box boundary (`D13:box`), door/permission model (`B12:permission`), operators (`B14:role`), documents (`B9:document`), and requests (`B8:request`). |
| Authority | Only a person admits, redefines, or retires a term; agents may only propose terms and run the engine. | Decision authority in [Decisions](../B6-decisions/README.md) (`B6:decision`) and `OnlyPersonAdmits` in `Noun.tla`. |
| Behavior | Terms enter as `proposed`, are evaluated by `engine.ts` (properties, valid tests, cross-term relations, fixtures, Lean theorem existence), and are admitted only after passing all checks. | Door admission checks (`B12:permission`) and request routing (`B8:request`). |
| Structure | Two artifacts: the 24-row architectural glossary table (section 5.1) and the EE-095 term engine plus catalog in `packages/naive/src/terms/` (section 5.2). | Standards catalog (`packages/naive/src/terms/standards/`) and Lean proof files (`packages/naive/lean/Naive`). |
| Derivation | Deterministic content hash `freeze(t)` and evaluation report per term; a derived `TermVerdict` keyed by `textHash` to answer `R-N1` is proposed, not decided. | Pure property predicates and fixture tables in `packages/naive/src/terms/`. |
| Effects | `admit.ts` writes `admitted.json` locally in the repository; `check-design-docs.ts` fails CI on bare `platform` usage. | Not applicable for external runtime sends, because term evaluation is pure and local to the repository or box door. |
| Observation | `engine.ts` reports per-term pass counts, failed predicates, relation predictions, fixture confirmations, and Lean theorem checks; `bypass-guard-test.ts` proves zero bypasses. | `engine-test.ts`, `lean-agreement-test.ts`, `bypass-guard-test.ts`, and `Noun.tla`. |

## 5. White box

How each of the eight aspects above is met inside this view.

| Aspect | How this view meets it |
|---|---|
| Purpose | Section 5.1 holds all 24 decided architectural context terms with sources; section 5.2 binds the built EE-095 term engine in `packages/naive/src/terms/engine.ts` and `B6:decision`. |
| Function | `packages/naive/src/terms/engine.ts` evaluates properties, form, cross-relations, fixtures, and Lean theorems; `packages/naive/src/terms/admit.ts` admits passing terms into `packages/naive/src/terms/admitted.json`; `packages/naive/src/terms/ontology-gate.ts` guards canonical nouns. |
| Authority | `OnlyPersonAdmits` and `AdmittedPassedEngine` in `docs/master/B17-nouns-definitions-and-metrics/models/noun/Noun.tla` govern admission, bound to `B6:decision` and `B12:permission`. |
| Behavior | Section 7.1 walks term proposal, engine evaluation, Lean check, and person admission via `packages/naive/src/terms/admit.ts`; section 7.2 walks the `platform-word` gate in `packages/daedalus/src/checks/check-design-docs.ts`. |
| Structure | Section 5.1 table (M1 context glossary, referencing `D13:box`, `B1:element`, `B14:role`, `B9:document`, `B8:request`) paired with `packages/naive/src/terms/`. |
| Derivation | `freeze(t)` in `packages/naive/src/terms/engine.ts` hashes each term definition deterministically; a `verdictByHash(textHash)` member deriving `{ textHash, passed, problems, engineVersion, leanTheorems }` is proposed, not decided. |
| Effects | `packages/naive/src/terms/admit.ts` updates `packages/naive/src/terms/admitted.json` locally; none: no external network or messaging effects exist. |
| Observation | Section 8 records all 7 verified `docs/master/B17-nouns-definitions-and-metrics/models/noun/Noun.tla` configs; `packages/naive/src/terms/engine-test.ts`, `packages/naive/src/terms/bypass-guard-test.ts`, and `packages/naive/src/terms/lean-agreement-test.ts` verify the built code. |

### 5.1 The 24 decided architectural terms

| Term | Meaning | Source |
|---|---|---|
| organization | the people and their roles; outside the box, inside only as roles and pointers | ISO 9000:2015 3.2.1 |
| enterprise | the whole undertaking being modelled, possibly several legal entities | ISO 15704 |
| company | a legal entity; outside, pointed to | law |
| firm | not used as a name; cited for why functions exist | Coase 1937 |
| business | the word users see | decided earlier |
| venture | level 0, the versioned model of one enterprise | decided 2026-12-15 02:06Z |
| element | any of levels 1 to 6 ([Levels 0 to 6](../B1-levels-0-to-6/README.md)) | decided 2026-12-14 |
| box | a proper name, not a class term: Naive's name for its own digital twin of an organization, which also serves as its system of record, kept by [event sourcing](ref:fowler-2005-event-sourcing). On the hosted Naive platform Naive's box is a tenant (The box and its zones). Outside Naive, and for the class, write digital twin of an organization. A box on an IDEF0 diagram is always written "IDEF0 box"; a business's A-0 IDEF0 box is its venture | decided by Torian 2026-12-17 08:54Z (EE-383); a proper name since 2026-12-22 06:45Z ([EE-506](../../decisions/EE-506.json)) |
| digital twin of an organization | a live software model of an organization, kept in step with it, used to see and change how it runs | Gartner, "digital twin of an organization" (DTO) |
| system of record | the authoritative source for a set of facts; other copies defer to it | common usage in enterprise architecture |
| event sourcing | every change to state is stored as an event in an append-only log, and current state is derived by replaying that log | [Martin Fowler, "Event Sourcing" (2005)](ref:fowler-2005-event-sourcing) |
| tenant | one isolated customer of a multi-tenant service; its data, keys and limits are kept apart from every other tenant's | NIST SP 800-145, resource pooling in a multi-tenant model |
| `platform` | what something is realized on, always named: the Naive platform (interprets every business's box), the Effect platform (Effect, Node, SQL), a harness platform. Never bare | [OMG MDA Guide](ref:mda) rev 2.0; decided 2026-12-15 03:46Z (option B) |
| harness | an adapter at the box's boundary that carries a person's signed acts in and runs agent work; outside the box and the Naive platform | decided 2026-12-14 10:21Z |
| mechanism | whatever performs the work (IDEF0); outside the box | [IEEE 1320.1](ref:idef0); decided 2026-12-14 |
| operator | whoever performs the business's operations: a person or a digital worker, acting through a role ([Operators](../B14-operators/README.md)). Never a deployment's on-call staff or a channel provider | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288); decided 2026-12-15 14:49Z |
| operators | the cross-cutting category of actors: roles, holdings, person pointers, digital workers; not a function | decided 2026-12-15 11:50Z |
| holding | one person or worker holds one role in one business, with limits, a sponsor when delegated, and a pinned template version ([Operators](../B14-operators/README.md)) | [ArchiMate](ref:archimate) 3.2 assignment; decided 2026-12-15 14:49Z |
| door | the one admission point of a box on the Naive platform: every act and write enters through it, and it runs the checks in order ([Authority and threat model](../B12-authority-and-threat-model/README.md)). It also resolves the owner of a requested record type ([Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md)) | decided 2026-12-15 13:45Z |
| router | the part of the door that sends an admitted act to the node it moves | decided 2026-12-15 13:45Z |
| gate | the part of the door that holds a draft until a person or a rule accepts it | decided 2026-12-15 13:45Z |
| snapshot | a frozen copy that leaves the box (an export, a sent document), kept as evidence (Output types and derivation) | decided 2026-12-15 13:45Z |
| working copy | an editable copy of a rendered document kept inside the box, whose bound passages track their records ([Documents and snapshots](../B9-documents-and-snapshots/README.md)) | decided 2026-12-15 13:45Z |
| business folder | a business's records at rest, outside any box, in the layout and schemas the conventions set; its states are claims until a replay into a box (The business folder) | decided 2026-12-16 17:26Z |

A word of the state rules is described in [their Vocabulary view](../kernel/vocabulary/README.md). A **node** is a stateful thing's position in the graph: one id over time, at least two conditions, and a reader of which one it is in ([what a node is](../kernel/vocabulary/what-a-node-is.md), [EE-519](../../decisions/EE-519.json)).

### 5.2 Built term engine versus open `R-N1` verdict surface

Built today in `packages/naive/src/terms/`:
- `engine.ts`: evaluates every term against its property predicates, cross-level relations, fixture cases, word/phrase form checks, and Lean theorem existence in `packages/naive/lean/Naive`, producing a deterministic content hash (`freeze(t)`) and evaluation report with `status: "proposed"`.
- `admit.ts` and `admitted.json`: admit every term through one pipeline with a valid test, cross-runs, and named Lean theorems.
- `ontology-gate.ts`, `ontology.json`, and `standards/`: enforce canonical nouns, BFO top categories, and adopted standards.
- `bypass-guard-test.ts` and `lean-agreement-test.ts`: verify that no symbolic term bypasses the pipeline and that Lean theorems match the engine.

Open design for `R-N1` (requested by Nouns, definitions and metrics):
- Proposed, not decided: publish a derived verdict record keyed by `textHash` (`{ textHash, passed, problems, engineVersion, leanTheorems }`) so that when a person admits a noun at the door, the door can check mechanically that the exact text hash being admitted is the text hash that passed the term engine.

### 5.3 Terms with teeth

A load-bearing word means the same thing wherever it is used ([EE-503](../../decisions/EE-503.json)). A term with teeth is an EE-095 term plus three things: the words that claim it, the words that declare a narrower thing, and a reader that computes the term's facts from the thing a claim names. A label is never a fact, so the check reads the thing, never the text about it.

Every claim finds its subject in this order: a structured field is its own subject (`"status": "adopted"` in a standard record, `Implemented` in a view header); a comment in code is about the kind or record type its file exports; a line in a doc is about the code path, kind id or record type named in the same table row or paragraph. A claim with no subject fails until it names one or declares a narrowing. A claim fails when its subject fails a property of the term and the text does not declare the narrowing. The words `not built` in the sentence are the declaration.

The claims that fail today go on a list keyed per claim (term, file and subject), never a count. A head merges only when every failing claim is on main's list and the head's list is a subset of main's ([models/baseline](./models/baseline/README.md)). A term's definition is frozen by hash: a change to what a term means is a person's act through admission, so a word cannot be weakened until the code passes.

The first three terms are statechart, adopted and shrink-only.

A name is either a class term or a proper name, the two designations the term engine's labels already keep apart ([EE-506](../../decisions/EE-506.json)). Every noun and every system node carries a class term and may carry a proper name, which has one referent and names its class. A proper name used generically or outside the thing it names is a failing claim, and the fix is its class term. Box is a proper name of a digital twin of an organization. Designations on the ontology's nouns are not built.

| Term | Facts, computed from the thing | Today |
|---|---|---|
| statechart | the conformance cases of the state rules run on the machine: a compound state entered, two parallel regions active, history restored, entry and exit actions in order, a done event when every region is final, a child transition winning | the machine passes a case for each ([`conformance-features-test.ts`](../../../packages/statechart/src/conformance-features-test.ts)) |
| adopted (a standard) | something uses its terms (a noun, a record type or a view's standards shard names it) and `checked` is set, so someone opened the standard and confirmed the record | 18 of 19 adopted records have `checked: null` |
| shrink-only | the list at the head is a subset of the list on main, per key | `preflight-baselines.ts` compares total counts |

The register of terms with teeth, its claim check and its list are not built.

## 6. Relationships

### 6.1 Inbound requests from other views

R-N1 from the Nouns view (`docs/master/B17-nouns-definitions-and-metrics/README.md#6b-the-noun-kind-ee-382-ee-398`), waiting on this view's person: publish the term engine's verdict per text hash, so a noun's admission can check that the text a person admits is the text that passed.

### 6.2 Cross-view term ownership

| Term group | Owning view(s) that realize the term |
|---|---|
| `box`, `tenant`, `digital twin of an organization`, `system of record`, `event sourcing` | The box and its zones, [Hosted Naive platform](../D13-hosted-platform/README.md) |
| `venture`, `element` | [Levels 0 to 6](../B1-levels-0-to-6/README.md) |
| `door`, `router`, `gate` | [Authority and threat model](../B12-authority-and-threat-model/README.md), [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) |
| `operator`, `operators`, `holding` | [Operators](../B14-operators/README.md) |
| `snapshot`, `working copy` | Output types and derivation, [Documents and snapshots](../B9-documents-and-snapshots/README.md) |
| `business folder` | The business folder |
| `platform` (always named), `harness`, `mechanism` | How people reach the box: channels and harnesses, The element contract |

## 7. Runtime view

### 7.1 A term is proposed, evaluated by the EE-095 engine, and admitted

The person's admission act and the text hash check below are not built: today the term engine writes every term as proposed (`R-N1`).

```mermaid
sequenceDiagram
  participant Author as Author (person or agent)
  participant Engine as EE-095 Term Engine (engine.ts)
  participant Lean as Lean 4 Theorems
  participant Gate as Admission Gate (admit.ts / Door)
  participant Person as Person (Torian)

  Author->>Engine: submit term definition + properties + fixtures
  Engine->>Lean: verify named theorem declarations exist
  Lean-->>Engine: theorem check result
  Engine-->>Gate: report { hash: freeze(t), valid, problems, status: "proposed" }
  alt valid == false
    Gate-->>Author: refuse admission with exact failing properties or missing theorems
  else valid == true
    Person->>Gate: signed admission act referencing textHash
    Gate->>Gate: verify textHash matches passed engine verdict (R-N1)
    Gate-->>Author: term admitted
  end
```

### 7.2 A view uses the word `platform` bare in a pull request

1. A spec writer edits a view under `docs/master/` and writes `platform` without qualifying it as "Naive platform", "Effect platform", or a named tool's runtime.
2. `node packages/daedalus/src/checks/check-design-docs.ts` runs the `platform-word` gate.
3. The gate flags the occurrence and fails the pull request until the author qualifies which runtime is meant.

### 7.3 A head swaps a new narrowing in for a fixed one

This walks the bug path of [models/baseline](./models/baseline/README.md), `countrule.cfg`, as it runs today.

```mermaid
sequenceDiagram
  autonumber
  actor B as Builder (agent or person)
  participant PF as preflight (CI, on the pull request)
  participant BL as a shrink-only list on main
  B->>PF: push a head that fixes listed claim c1
  B->>PF: the same head adds claim c3, a new narrowing
  PF->>BL: read main's list (c1, c2), count 2
  PF->>PF: count the head's list (c2, c3), count 2
  PF-->>B: pass, because the count did not grow
  Note over BL: main now lists c2 and c3: c3 landed unseen
```

1. The builder's head fixes c1, so c1's subject now passes its term. The list node on main is in state `listed {c1, c2}`.
2. The same head adds c3, a claim whose subject fails its term, and lists it.
3. The preflight runs in CI on the pull request. It reads main's list and the head's list, and compares counts (2 and 2).
4. It passes, and the pull request merges. The list node moves to `listed {c2, c3}`. No person decided this, and no check saw c3.
5. End state under the subset rule (`design.cfg`): step 3 compares entries, finds c3 missing from main's list, and fails the head, naming c3 and its subject.

## 8. Models

The noun admission rules that rely on `A2`'s term engine are model checked in `docs/master/B17-nouns-definitions-and-metrics/models/noun/Noun.tla` (7 configs verified with `node packages/daedalus/scripts/tla.ts`). No config models the text hash that `R-N1` asks for.

| Config | Result | Property verified |
|---|---|---|
| `design.cfg` | holds | `OnlyPersonAdmits`, `AdmittedPassedEngine`, `CodeUsesAdmitted`, `DesignUsesLive`, `ReplacementLive` hold over the full state space. |
| `agentadmits.cfg` | breaks | Proves the gate catches an agent attempting to admit a noun without a person's act. |
| `noengine.cfg` | breaks | Proves the gate catches admission when the EE-095 term engine verdict is bypassed (`AdmittedPassedEngine`). |
| `norepoint.cfg` | breaks | Proves retiring a noun without repointing live callers violates `ReplacementLive`. |
| `reopencited.cfg` | breaks | Proves reopening a cited decision without guarding live references breaks integrity. |
| `retirekeepsuses.cfg` | breaks | Proves retiring a noun while still referenced violates `DesignUsesLive`. |
| `todaygate.cfg` | breaks | `CodeUsesAdmitted`: today the term engine writes every term as proposed, so code may cite a proposed noun. |

The list a claim check keeps is model checked in [models/baseline](./models/baseline/README.md).

| Config | Result | Property verified |
|---|---|---|
| `design.cfg` | holds | `NoNewNarrowing` and `ShrinkOnly` under the subset rule, 32 distinct states. |
| `countrule.cfg` | breaks | Under today's count rule a head that fixes one listed claim and adds a new one merges, in 3 steps. |

## 9. Quality

Against [ISO/IEC 25010](ref:iso-iec-25010):

| Characteristic | Promise | How it is shown |
|---|---|---|
| Functional suitability: correctness | No term is admitted unless its properties, fixtures, form check, and named Lean theorems all pass, and the admitted text hash matches the passed verdict. | `engine-test.ts`, `lean-agreement-test.ts`, `bypass-guard-test.ts`, and `Noun.tla` (`noengine.cfg`). |
| Maintainability: analysability | Every architectural term has one canonical definition and source; bare `platform` usage is caught mechanically. | Section 5.1 table; `check-design-docs.ts` `platform-word` gate. |
| Reliability: integrity | Content-addressed hashing (`freeze(t)`) ensures an edit after evaluation invalidates the prior verdict. | `engine.ts` `freeze()`; the `R-N1` hash check is proposed, not decided. |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| A2-1 | If a master design document uses the word `platform`, then it names which one is meant (the Naive platform, the Effect platform, or a harness platform) rather than using the word bare. | code predicate | `packages/daedalus/src/checks/check-design-docs.ts` |
| A2-2 | If a term is admitted by the term engine, then its properties, fixtures, form check, and named Lean theorems all pass and the admitted text hash matches the passed verdict. | model invariant | `docs/master/B17-nouns-definitions-and-metrics/models/noun/design.cfg` (`AdmittedPassedEngine`; the text hash match is not modelled) |
| A2-3 | Only a person may add, rename, or retire a canonical architectural term in section 5.1. | person's act | `B6:decision` (person records decision) |
| A2-5 | If code or a doc uses a term with teeth about a thing, then the thing passes the term's properties, or the sentence declares the narrowing, or the claim is on main's list. | code predicate | `none: not built` |
| A2-6 | If a claim list merges, then its entries at the head are a subset of its entries on main. | model invariant | `docs/master/A2-terms/models/baseline/design.cfg` (`ShrinkOnly`) |
| A2-4 | If a box on an IDEF0 diagram is referenced, then it is written "IDEF0 box" so "box" keeps its EE-383 meaning (digital twin and system of record, tenant on the hosted Naive platform). | code predicate | `none: not built` |

## 10. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description vocabulary and viewpoint framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): life cycle stage and `operator` definition.
- [ISO/IEC 25010](ref:iso-iec-25010): quality characteristics for the term engine and glossary.
- [MDA](ref:mda): relative definition of `platform` (always named, never bare).
- [IEEE 1320.1](ref:idef0): IDEF0 `mechanism` and `IDEF0 box` definitions.
- [ArchiMate](ref:archimate): `holding` mapped to ArchiMate 3.2 assignment.
- [Event sourcing](ref:fowler-2005-event-sourcing): event-sourced `box` definition (EE-383).
- [TLA+](ref:tla-plus): formal verification of admission invariants in `Noun.tla`.
- ISO 9000:2015 (3.2.1 `organization`) and ISO 15704 (`enterprise`): referenced in section 5.1; standard catalog records are open work.

## 11. Decisions

- 2026-12-14, 2026-12-15 02:06Z, 03:46Z, 11:50Z, 13:45Z, 14:49Z, 2026-12-16 17:26Z (Torian): decided the 24 architectural terms, option B for `platform`, pstack review renames (`door`, `router`, `gate`, `snapshot`, `working copy`), `operator`/`operators`/`holding`, and `business folder`.
- [EE-095](../../decisions/EE-095.json): the term engine admission pipeline (valid test, cross-runs, Lean theorems, no bypass).
- [EE-382](../../decisions/EE-382.json) and [EE-404](../../decisions/EE-404.json): the `noun` kind, whose admission needs the term engine to pass on the noun's current text (the reason for `R-N1`).
- [EE-383](../../decisions/EE-383.json): `box` defined as a digital twin of one organization, system of record kept by event sourcing, and hosted tenant; IDEF0 diagrams always write "IDEF0 box".
- [EE-503](../../decisions/EE-503.json): terms with teeth; the first three terms; `not built` as the declaration of a narrower thing, taken on the thread's recommendation while Torian was away, for his review.
- [EE-406](../../decisions/EE-406.json): 13-section complete view standard applied to this rewrite.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | Formal terms are content-hashed via `freeze(t)` in [engine.ts](../../../packages/naive/src/terms/engine.ts); context term redefinitions record superseded meanings in [Folded out of this view](#folded-out-of-this-view). |
| 2 | answered | [engine.ts](../../../packages/naive/src/terms/engine.ts) evaluates the current definition; publishing a derived `TermVerdict` per `textHash` (`R-N1`) is tracked in [section 13](#13-open-work). |
| 3 | answered | A term enters only as `proposed` and passes [admit.ts](../../../packages/naive/src/terms/admit.ts) with valid tests, cross-runs, and Lean theorems; nothing symbolic bypasses the pipeline ([bypass-guard-test.ts](../../../packages/naive/src/terms/bypass-guard-test.ts)). |
| 4 | answered | Missing properties, failed fixtures, or missing Lean theorems fail [engine.ts](../../../packages/naive/src/terms/engine.ts) and block admission with explicit problem lines ([section 7.1](#71-a-term-is-proposed-evaluated-by-the-ee-095-engine-and-admitted)). |
| 5 | answered | Proposed terms remain `status: "proposed"` until a person admits them; agents cannot self-admit ([section 8](#8-models), `OnlyPersonAdmits`). |
| 6 | answered | Term IDs are unique in `packages/naive/src/terms/admitted.json` and `freeze(t)` in [engine.ts](../../../packages/naive/src/terms/engine.ts) deduplicates identical definitions. |
| 7 | answered | `todaygate.cfg` in [section 8](#8-models) shows that today code may cite a proposed noun; the text hash check that would catch an edited text (`a2-term-verdict-by-hash`) is tracked in [section 13](#13-open-work). |
| 8 | answered | Term evaluation is pure and local in [engine.ts](../../../packages/naive/src/terms/engine.ts); no external cost or rate limits apply. |
| 9 | answered | This view emits no external sends; its outputs are `admitted.json`, and derived `TermVerdict` records are proposed, not decided ([section 5.2](#52-built-term-engine-versus-open-r-n1-verdict-surface)). |
| 10 | answered | Single-writer git review serializes glossary changes today; runtime noun admission serializes at the box door ([Authority and threat model](../B12-authority-and-threat-model/README.md)). |
| 11 | answered | Retiring a term requires repointing live callers ([section 8](#8-models), `ReplacementLive` and `DesignUsesLive`); automated context-term usage scanning is tracked in [section 13](#13-open-work). |
| 12 | answered | Only a person admits, redefines, or retires a term ([section 11](#11-decisions)); [section 7.2](#72-a-view-uses-the-word-platform-bare-in-a-pull-request) enforces the non-bare `platform` rule mechanically. |

## 13. Open work

1. **`a2-term-verdict-by-hash` (answers R-N1)**: publish a derived `TermVerdict` artifact keyed by `textHash` from `packages/naive/src/terms/engine.ts` so Nouns, definitions and metrics and the door can verify `AdmittedPassedEngine` before accepting a person's admission act.
2. **`a2-glossary-schema-and-check`**: encode the 24 decided context terms as structured data and add a Daedalus check that prevents conflicting redefinitions and tracks retired terms.
3. **`a2-iso-9000-and-15704-standards`**: add `iso-9000.json` and `iso-15704.json` to `packages/naive/src/terms/standards/` so every standard cited in section 5.1 resolves via `ref:`.

4. **`a2-terms-with-teeth`**: the register of terms with teeth in a new folder beside the term engine, the claim check in `packages/daedalus/src/checks/`, and its list keyed per claim, starting with statechart, adopted and shrink-only.
5. **`a2-shrink-only-subset`**: compare every shrink-only list per key, not by count (models/baseline, `countrule.cfg`).

## Folded out of this view
- Torian's yes 2026-12-17 08:54Z (EE-383): "box" now means a digital twin of one organization that also serves as its system of record, kept by event sourcing, and a tenant on the hosted Naive platform. A box on an IDEF0 diagram is written "IDEF0 box". Added digital twin of an organization, system of record, event sourcing and tenant. This replaces the 04:43Z reading below.
- Torian's yes 2026-12-15 14:49Z: added operator, operators and holding (B14).
- Torian's yes 2026-12-15 13:45Z (pstack review renames): added door, router and gate (one admission point and its two named parts), and split snapshot (frozen, leaves the box) from working copy (editable, inside).
- Added the terms decided before 02:06Z that the master design uses everywhere: element, box (with its one exception), harness, mechanism.
- Added `platform` with the relative definition (option B, 03:46Z).
- (confirmed by Torian 04:43Z, replaced 2026-12-17 by EE-383) "the box" is read as the IDEF0 A-0 box, so A1's use of "the box" for one business's data stays within the "box only on IDEF0 diagrams" rule. Without that reading, A1 would break the rule.
