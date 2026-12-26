# A0 Architecture drivers

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | none yet; ATAM-style review against these drivers is proposed |
| Evidence | none yet |
| Encoded as schema | no (driver rows `FD1` to `FD7` are parsed directly by `check-view-header.ts`) |
| Implemented | no |
| Sources | decisions cited per line; method approved by Torian 2026-12-15 04:52Z |
| Fold pass | new 2026-12-15, verified by Torian 05:05Z; rewritten to the 13 sections of a complete view (EE-406), awaiting review |
| Serves | FD1, FD2, FD3, FD4, FD5, FD6, FD7 (this view defines the driver set every other view cites) |

This view says what the foundation must guarantee. Every other view cites the drivers it serves in its header `Serves` row; a view that serves none is a candidate to cut, and a driver no view serves is a gap. Method: architecturally significant requirements (SEI: functional drivers, quality attributes, constraints), a utility tree (quality attributes named per [ISO/IEC 25010](ref:iso-iec-25010), ranked by business value and technical risk), core domain distillation ([Domain-Driven Design](ref:ddd)), and a commonality and variability feature model (ISO/IEC 26550). Every ranking below is a proposal (confirmed by Torian 2026-12-15 05:05Z). Quality names follow [ISO/IEC 25010](ref:iso-iec-25010) (2011 edition; the 2023 edition renames usability as interaction capability and portability as flexibility).

## 2. Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder and product owner (Torian) | Every view and build serves a real architectural driver; risky quality scenarios (crash safety, uncontrolled harness and model, cost per verified outcome) are explicit and ranked before building. |
| View authors and spec writers | One authoritative list of functional drivers (`FD1` to `FD7`), quality scenarios, constraints, and commonality versus variability rules to cite in every view header and black-box contract. |
| Builders and verifiers (Claude, Cursor, Daedalus checks) | Machine-checkable driver IDs so every view header proves traceability and no orphan view or unserved driver hides in prose. |
| Business operators using Naive | Clear line between mandatory foundation guarantees (timeline integrity, one door, sealed levels) and business-level variation points configured as data. |

## 3. Context

Architecture drivers sit at the top of the master design: they constrain every view in zones A, B, C, and D and are read mechanically by Daedalus's view-header gate.

| Neighbour | Direction | What passes |
|---|---|---|
| Every master design view | Outbound | Cites `FD1` to `FD7` in its header `Serves` row and realizes the quality scenarios and constraints assigned to it. |
| The box and its zones | Bidirectional | Realizes `FD1`, `FD3`, and integrity/accountability through the box boundary, zones, and one door. |
| Terms | Inbound | Supplies the controlled vocabulary (`box`, `door`, `Naive platform`, `harness`, `operator`) used to state drivers without ambiguity. |
| Build readiness and `check-view-header.ts` | Outbound | Parses `| FD<n> |` rows from this file and fails any view whose `Serves` row cites no valid driver id. |
| [Decisions](../B6-decisions/README.md) | Inbound | Every driver, ranking, and constraint traces to a person's recorded decision or bet (such as `EE-307`, `cheaper-verified-outcomes`). |

## 4. Black box

What this view provides to the master design, and what it requires from neighbouring views, one row per aspect. Required members are declared in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The canonical set of seven functional drivers (`FD1` to `FD7`), ranked quality-attribute utility tree, constraints, core domain distillation, and feature model. | Person-recorded decisions (`B6:decision`) that establish or amend each driver and ranking. |
| Function | Driver-to-view traceability contract: every view declares the drivers it serves; every mandatory feature must serve at least one `H` driver. | View headers across `docs/master/` citing `FD1` to `FD7`, checked by `check-view-header.ts`. |
| Authority | Only a person (Torian) adds, retires, or re-ranks a driver, quality scenario, or foundation-versus-enhancement boundary. | Decision authority in [Decisions](../B6-decisions/README.md) (`B6:decision`). |
| Behavior | Amendment flow: a proposed change is triaged against core/supporting/generic distillation and the feature model, and any unserved driver raises a request to the owning view. | Request routing in [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) (`B8:request`). |
| Structure | Stable markdown table of `FD1` to `FD7` rows (machine-read by `check-view-header.ts`), utility tree, constraints table, core/supporting/generic partition, and feature model. | Element metamodel in [Levels 0 to 6](../B1-levels-0-to-6/README.md) (`B1:element`) and box tenancy in [Hosted Naive platform](../D13-hosted-platform/README.md) (`D13:box`). |
| Derivation | Driver-to-view traceability matrix (section 6) and the three `(H, H)` risk leaves derived from the utility tree rankings. | Not applicable for runtime box derivation, because architecture drivers are design-time M1 context artifacts checked at build time. |
| Effects | Fails CI via `check-view-header.ts` whenever a view omits `Serves` or cites an unknown driver id. | Not applicable for external runtime side effects, because this view emits no outside sends or box timeline writes. |
| Observation | Machine-readable check output from `check-view-header.ts`, TLC verification results for the `(H, H)` reliability leaf, and cost-per-verified-outcome metering. | Model-check evidence from Wiring, Scope, and DoorEntity, plus conformance probes and outcome metering. |

## 5. White box

How each of the eight aspects above is met inside this view.

| Aspect | How this view meets it |
|---|---|
| Purpose | Section 5.1 states `FD1` to `FD7`; section 5.2 ranks the 10 [ISO/IEC 25010](ref:iso-iec-25010) quality scenarios and isolates the three `(H, H)` risk leaves; bound to `B6:decision` for approval. |
| Function | Section 5.3 sets hard constraints, section 5.4 distills core versus supporting versus generic work, and section 5.5 defines commonality versus variability; bound to `B1:element` and `D13:box`. |
| Authority | Every row in sections 5.1 to 5.5 cites its deciding timestamp or EE record; only a person may amend them, bound to `B6:decision`. |
| Behavior | Section 7 walks view-header driver checking, foundation-versus-enhancement triage, and `(H, H)` release verification; bound to `B8:request` and `packages/daedalus/src/checks/check-view-header.ts`. |
| Structure | The `| FD<n> |` table in section 5.1 is the single source of truth parsed directly by `packages/daedalus/src/checks/check-view-header.ts`. |
| Derivation | Section 6 maps every functional driver and quality attribute to its owning views; none: architecture drivers are M1 design-time context artifacts with no runtime box derivation. |
| Effects | `packages/daedalus/src/checks/check-view-header.ts` fails CI on missing or invalid `Serves` citations; none: no runtime box writes or external sends. |
| Observation | Section 8 records the 12 verified TLC configs across `docs/master/B10-wiring-hand-off-and-resource-lifetime/models/wiring/Wiring.tla`, `docs/master/D1-the-levels-in-effect/models/scope/Scope.tla`, and `docs/master/D4-durability-cluster-and-workers/models/door-entity/DoorEntity.tla`. |

### 5.1 Functional drivers

| Id | Driver | Decided |
|---|---|---|
| FD1 | One live model of a business: every thing is a stateful object on one graph, with its own statechart, driven by one timeline. | Stateful graph is the product (12-03 18:37Z); A1 |
| FD2 | Effect is the runtime: every step that has inputs and an output is an Effect, an element is its own logic, and inputs decide the order. A run is a node, and a skill shrinks to prompt text for one step (EE-542). | 12-07 02:49Z, 05:51Z; B1, D1 |
| FD3 | A person's input enters only as a signed act through one door. Naive decides and acts on its own within limits the business sets. It stops for a person only where the law needs one, or where the business has said so. Every decision records who or what made it, on which inputs, and under which limit (EE-542). | Person vs agent (11-25); box vs Naive platform vs harness (12-14 10:21Z); one door in and out (12-15 04:43Z) |
| FD4 | The business's work is organised by [APQC PCF](ref:apqc-pcf) in levels 0 to 6, each with a contract; Naive extends activities and tasks before processes, after a membership test. | 12-14 01:08Z; levels verified 12-15 02:48Z; B1, B2, B5 |
| FD5 | Records are derived, compiled or stored by type; documents are compiled views of records, never their own facts. | 12-14 06:02Z, 13:35Z; 12-15 00:26Z; B4, B9 |
| FD6 | Decisions are framed, scored, ranked and recommended by code and calibrated against outcomes, then decided within the business's limits (EE-542). | 12-15 00:32Z to 01:28Z; B6 |
| FD7 | Outside systems, people and models are reached through connections, channels and harnesses; the box holds pointers, never credentials. A person's contact details are in one table of the business's own database and in no record (EE-563). | 12-14 01:41Z to 03:31Z, 10:43Z; A3, A4, C5 |

### 5.2 Quality attributes: the utility tree

Ranking is (business value, technical risk), each H, M or L. Both proposed, confirmed by Torian 2026-12-15 05:05Z.

| Quality attribute ([ISO/IEC 25010](ref:iso-iec-25010)) | Scenario (stimulus, response, measure) | Value, risk | Decided basis |
|---|---|---|---|
| Functional suitability: functional correctness | A rule a model could misjudge (arithmetic, dates, counts, checks) is settled by code; a model only answers at a line a detector sets. Measure: zero model-settled rule steps in the step table. | H, M | Code decides (project instructions); B1 step table |
| Reliability: recoverability, fault tolerance | A crash between any two steps of a run or of the door loses no act and writes none twice. Measure: model checks pass (door-entity, wiring, scope); replay tests. | H, H | 12-15 03:21Z; D4 |
| Security: integrity, non-repudiation, accountability | Every fact on the timeline traces to a signed act or a code step, in one order, by one writer. Measure: hash chain verifies; no write outside the door. | H, M | 12-14 10:21Z; T5, T8; B3 |
| Security: confidentiality | No credential or other business's record enters a box, and no contact detail enters a record: one table holds them (EE-563); research shares only abstract suggestions after redaction. | H, M | 12-14 03:31Z, 10:43Z; 12-15 02:51Z |
| Compatibility: interoperability | A harness and model we do not control see only the moves a node's state allows and get typed results; a stale call is refused with the current moves. Measure: conformance suite per harness and model pair above Torian's line. | H, H | 12-15 03:10Z, 03:21Z; D3, D7 |
| Performance efficiency: resource utilization | Cost per verified outcome is lower than a general harness doing the same work. Measure: the bet cheaper-verified-outcomes (line his). | H, H | Bet (12-07); hosted first revised (EE-307) |
| Maintainability: modularity, analysability, modifiability | Levels are sealed; every Effect module sits behind our port with the version pinned; a change to an unstable module lands in one place. Measure: layer, stack and dependency checks; B to D coverage check (not built). | H, M | 12-14 01:48Z, 02:02Z; 12-15 03:30Z |
| Maintainability: testability | Every lifecycle and loop is model checked and has a runtime view; checks carry exceptions lists that only shrink. | M, M | 12-06 21:46Z; project instructions |
| Usability (interaction capability): recognisability, user error protection | A person acts on objects through buttons generated from the object's allowed events, not a blank prompt. | M, M | OOUX premise (12-14 04:35Z), bet written 05:00Z |
| Portability (flexibility): adaptability, installability | The metamodel is independent of the Effect platform; hosted first, local later; runs through a plugin inside existing harnesses. | M, M | 12-14 04:10Z; option B (12-15 03:51Z) |

```mermaid
flowchart LR
  U[Utility] --> FS[Functional suitability]
  U --> R[Reliability]
  U --> S[Security]
  U --> C[Compatibility]
  U --> P[Performance efficiency]
  U --> M[Maintainability]
  U --> IC[Interaction capability]
  U --> FX[Flexibility]
  FS --> fs1["Code settles every rule step (H,M)"]
  R --> r1["Crash loses no act, writes none twice (H,H)"]
  S --> s1["Every fact traces to a signed act, one writer (H,M)"]
  S --> s2["No credentials in a box, no contact details in a record (H,M)"]
  C --> c1["Uncontrolled harness and model see only allowed moves (H,H)"]
  P --> p1["Cost per verified outcome below a general harness (H,H)"]
  M --> m1["Sealed levels; Effect behind ports, pinned (H,M)"]
  M --> m2["Every loop model checked (M,M)"]
  IC --> i1["Object-first actions from allowed events (M,M)"]
  FX --> f1["Metamodel independent of Effect; plugin first (M,M)"]
```

The three `(H, H)` leaves (crash safety, uncontrolled harness and model, cost per verified outcome) are where the foundation is riskiest. Proposed, confirmed by Torian 2026-12-15 05:05Z.

### 5.3 Constraints

| Constraint | Decided |
|---|---|
| TypeScript with Effect throughout, Lean 4 for proofs; other systems score languages and a person decides. | 12-07 03:02Z |
| Effect at the pinned version (`effect@4.2.1`); its AI, cluster and workflow modules are marked unstable, so each sits behind a port. | 12-15 03:30Z |
| Web UIs are Next.js with shadcn, Effect Atom underneath. | 12-07; 12-15 03:30Z |
| [APQC PCF](ref:apqc-pcf) names and definitions stay word for word as reference. | 12-14 01:08Z |
| High-trust work (payments, payroll, banking, health records) is integrated, never rebuilt. | 11-30; 12-06 01:38Z |
| We control neither the harness nor the model. | 12-15 03:10Z |
| Go to market as a plugin inside existing harnesses; our own harness later, released in stages. | 12-14 04:10Z, 04:32Z |
| People, the legal company, models and machines are outside the box. | 12-14 02:07Z |
| No runtime agent-written modules; new derivations are pull requests to Naive. | 12-14 06:32Z |

### 5.4 Core domain distillation

| Kind | What | Build or integrate |
|---|---|---|
| Core (only Naive does it) | The graph machine, the one timeline and the door: acts, authority, rules and institutional facts (the institutional layer, 12-06 02:58Z). The metamodel: levels, contracts, theorems, ownership, needs and amendments. Derivation and compilation of records into documents. Decision support with calibration. | Build |
| Supporting (needed, not the edge) | The process framework content (13 functions), relationships and the engagement program, meetings and the scheduling solver, channels and conversations, harness adapters and the plugin, our own harness and web app. | Build simply, on the core |
| Generic (everyone has it) | Money, payroll and banking rails; calendars (Cal.com, Google); connectors (Nango); models (providers behind the model port); durable execution, SQL, telemetry (Effect platform); design tools. | Integrate |

### 5.5 Commonality and variability (feature model)

```mermaid
flowchart TD
  N[A business on Naive] --> M1["Graph machine, timeline, door (mandatory)"]
  N --> M2["13 functions, levels 1 to 4 (mandatory, shared)"]
  N --> M3["Record types as Naive platform code (mandatory)"]
  N --> M4["Decisions and calibration (mandatory)"]
  N --> VP1["Tasks and steps (variation point: per business, through 13.1.2)"]
  N --> O1["Channels: Slack, email, SMS... (optional, per function policy)"]
  N --> O2["Research sharing (optional, asked at first run)"]
  N --> O3["Open tracking (optional, opt-in, disclosed)"]
  N --> A1{"Deployment (alternative)"}
  A1 --> A1a[Hosted]
  A1 --> A1b["Local (later)"]
  N --> A2{"Harness (alternative, one or more)"}
  A2 --> A2a[Coding agent plugin]
  A2 --> A2b["Our web app (stage 1)"]
  N --> A3{"System of record per record type (alternative)"}
  A3 --> A3a[external]
  A3 --> A3b[synced]
  A3 --> A3c[cutover]
  A3 --> A3d[naive]
  A3 --> A3e[retired]
  N --> A4{"Start (alternative)"}
  A4 --> A4a[Greenfield]
  A4 --> A4b[Brownfield]
```

Commonality (the foundation): the mandatory features. Variability: the variation points and alternatives, each set by the business as data (schedule spacing, channel policy, booking invite or link per role, model provider order, decision weights). Proposed rule (confirmed by Torian 2026-12-15 05:05Z): a feature is an enhancement only if it is optional or a variation point; anything mandatory belongs to the foundation and must serve an `H` driver.

## 6. Relationships

Driver-to-view traceability across the master design (updated to include views added after the 2026-12-15 initial pass, including Outcomes and cost metering, Authority and threat model, Observability, and The web app):

| Driver | Views |
|---|---|
| FD1 One graph, one timeline | A1, B1, B3, B7, D1, D4 |
| FD2 Work as Effect programs | B1, B10, D1, D2 |
| FD3 Signed acts, one door | A1, B6, B8, C5, D4 |
| FD4 APQC levels and contracts | B1, B2, B5, C1, C2.1 to C2.13 |
| FD5 Records by type, documents compiled | B4, B7, B9, C6, D2, D8 |
| FD6 Decisions calibrated | B6, C1 |
| FD7 Outside reached by pointers | A3, A4, C3, C4, C5, D3, D7 |
| Functional correctness | B1, B6, D3 |
| Recoverability | B10, D1, D4 |
| Integrity and accountability | A1, B3, B7, B12, D4, D5 |
| Confidentiality | A3, B12, C5, B1 (research sharing), D5 |
| Interoperability | A4, D3, D7 |
| Resource utilization (cost per verified outcome) | B11 (metering and target-gap models); bet `cheaper-verified-outcomes` |
| Modularity and modifiability | B1, B10, D1, D5 |
| Testability | B10 and every view with a model check |
| Interaction capability | D6, D10 |
| Flexibility | A4, D7, D1 |

Views that serve no driver: A2 Terms serves analysability only indirectly; proposed to keep as the glossary every view depends on. No other view is an orphan.

Drivers no view serves, as the 2026-12-15 pass found them, each with its current status:
1. Resource utilization: no view states how cost per verified outcome is measured, metered or budgeted (the bet exists, the view does not). Now addressed in Outcomes and cost metering, while the quantitative acceptance line remains Torian's call.
2. Security beyond integrity: no view holds the threat model or access control (worker tokens, the API gate, roles at the door); pieces are spread across A3, C5 and D5. Now addressed in Authority and threat model alongside Outside boundary, Channels, and Other Effect modules.
3. Interaction capability is served only by D6's object-first section; no view covers the web app's objects and actions as a whole. Now addressed in The web app alongside Our harness.
4. Observability (traces, logs, metrics for operating the Naive platform) appears only as rows in D5. Now addressed in Observability alongside Other Effect modules.

## 7. Runtime view

### 7.1 A new view or change is checked against architecture drivers

1. A view author adds or edits a master design view under `docs/master/` and lists the drivers it serves in the header `Serves` row (for example `FD1, FD3`).
2. Daedalus runs `node packages/daedalus/src/checks/check-view-header.ts`.
3. The check reads `docs/master/A0-architecture-drivers/README.md`, extracts every id matching `| FD<n> |`, and verifies that every view's header table contains a `Serves` row citing at least one valid id.
4. If a view omits `Serves` or cites an unknown id, the check exits non-zero and blocks the pull request until the author links a valid driver or a person agrees to add a new driver here.

### 7.2 A proposed feature is triaged as foundation versus enhancement

1. A builder or product owner proposes a capability.
2. The author checks the feature model (section 5.5) and core domain distillation (section 5.4).
3. If the capability is generic (banking rails, calendar, external connectors, model hosting), it is integrated behind a port rather than rebuilt.
4. If it is optional or per-business data (channel policy, spacing, model order, decision weights), it enters as a variation point or optional enhancement.
5. If it is mandatory across every business, it belongs to the foundation and must cite at least one `H` driver in section 5.2 and receive a person's decision before building.

### 7.3 An `(H, H)` utility leaf is verified before release

1. Crash safety (`Reliability: recoverability`): TLC verifies `DoorEntity.tla`, `Send.tla`, `Tick.tla`, `Wiring.tla`, and `Scope.tla` (both design configs holding and bug configs breaking).
2. Uncontrolled harness and model (`Compatibility: interoperability`): per-harness probes (What ships per harness) and typed-move contracts (Models and AI) verify that stale or illegal moves are refused with current allowed moves.
3. Cost per verified outcome (`Performance efficiency: resource utilization`): metering (Outcomes and cost metering) measures cost per verified outcome against the `cheaper-verified-outcomes` line set by Torian.

## 8. Models

This view defines no state machine of its own; its `(H, H)` reliability scenario is backed by three referenced [TLA+](ref:tla-plus) model suites verified directly with pinned TLC (`tla2tools-1.7.4.jar`):

| Model folder | Configs verified | Result | What it proves for A0 |
|---|---|---|---|
| `docs/master/B10-wiring-hand-off-and-resource-lifetime/models/wiring` | `durable.cfg`, `memory.cfg` (2 configs via `tla.ts`) | `durable.cfg` holds; `memory.cfg` breaks | Durable hand-off survives crashes; in-memory wiring loses work on crash. |
| `docs/master/D1-the-levels-in-effect/models/scope` | `replay.cfg`, `attempt.cfg`, `once.cfg` (3 configs via `tla.ts`) | `replay.cfg` holds; `attempt.cfg` and `once.cfg` break | Resource lifetime and replay scoping prevent duplicate or leaked side effects. |
| `docs/master/D4-durability-cluster-and-workers/models/door-entity` | `DoorEntity.tla` (`dedupe.cfg`, `nodedupe.cfg`), `Send.tla` (`send-hold.cfg`, `send-keyed.cfg`, `send-plain.cfg`), `Tick.tla` (`tick-key.cfg`, `tick-nokey.cfg`) (7 configs via pinned `tla2tools-1.7.4.jar`; `tla.ts` exits 2 on multi-module prefix mismatch) | `dedupe` (45 states), `send-hold` (5), `send-keyed` (6), `tick-key` (22) hold; `nodedupe` breaks `OnceOnTimeline`, `send-plain` breaks `OnceOutside`, `tick-nokey` breaks `OneTickPerSlot` | Crash between any two steps of the door loses no act and writes none twice. |

## 9. Quality

Against [ISO/IEC 25010](ref:iso-iec-25010), the quality promises of this driver view itself:

| Characteristic | Promise | How it is shown |
|---|---|---|
| Functional suitability: completeness | Every functional driver `FD1` to `FD7` and every `H` quality attribute maps to at least one owning view. | Section 6 driver-to-view matrix; `check-view-header.ts` verifies every view cites a valid `FD<n>`. |
| Maintainability: analysability | Driver IDs, rankings, constraints, and commonality rules live in one place with no duplicate restatement across views. | Single source table in section 5.1; other views cite by id only. |
| Maintainability: modifiability | Adding or retiring a driver changes one table and triggers mechanical detection of broken `Serves` citations. | `check-view-header.ts` parses `| FD<n> |` directly from this file. |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| A0-1 | If a master design view is added or updated, then its header `Serves` row cites at least one valid functional driver (`FD1` to `FD7`) from section 5.1. | code predicate | `packages/daedalus/src/checks/check-view-header.ts` |
| A0-2 | Only a person may add, retire, or re-rank a functional driver, quality scenario, constraint, or foundation-versus-enhancement boundary. | person's act | `B6:decision` (person records decision) |
| A0-3 | If a proposed feature is mandatory across every business, then it belongs to the foundation and must serve at least one `H` driver in section 5.2 before building. | person's act | `B6:decision` (person approves foundation feature) |
| A0-4 | If a crash occurs between any two steps of a run or of the door, then no act is lost and none is written twice. | model invariant | `docs/master/D4-durability-cluster-and-workers/models/door-entity/dedupe.cfg` (`OnceOnTimeline`), `send-keyed.cfg` (`OnceOutside`), `tick-key.cfg` (`OneTickPerSlot`) |
| A0-5 | High-trust work is integrated behind a port rather than rebuilt, no credential enters a box, and no contact detail enters a record (EE-563). | code predicate | `packages/daedalus/src/checks/check-contact-details.ts` |

## 10. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoints, stakeholders, concerns, and correspondence rules.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): system life cycle stage naming (`architecture definition`).
- [ISO/IEC 25010](ref:iso-iec-25010): quality attribute taxonomy used for the utility tree (2011 names with 2023 equivalents noted).
- [Domain-Driven Design](ref:ddd): core, supporting, and generic subdomain distillation (section 5.4).
- [MDA](ref:mda): relative independence from the Naive platform and the Effect platform in the view header and portability scenario.
- [APQC PCF](ref:apqc-pcf): process classification framework referenced by `FD4` and the constraints table.
- [TLA+](ref:tla-plus): formal model checking for the `(H, H)` crash-safety reliability scenario.
- ISO/IEC 26550: software and systems product line reference model used for the commonality and variability feature model (section 5.5; standard record not yet catalogued in `packages/naive/src/terms/standards/`).

## 11. Decisions

- 2026-12-15 04:52Z, 05:05Z (Torian): approved the SEI ASR, utility tree, DDD distillation, and feature-model method; confirmed all rankings, the three `(H, H)` risk leaves, and the foundation-versus-enhancement rule as proposals.
- [EE-307](../../decisions/EE-307.json): hosted first, local later (basis for deployment alternative and resource-utilization driver).
- [EE-346](../../decisions/EE-346.json): view-header gate (`check-view-header.ts`) enforcing `Serves` citations against `A0`.
- [EE-406](../../decisions/EE-406.json): 13-section complete view standard applied to this rewrite.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | Driver IDs `FD1` to `FD7` are parsed directly from [section 5.1](#51-functional-drivers) by [check-view-header.ts](../../../packages/daedalus/src/checks/check-view-header.ts); structured JSON schema and quality IDs are tracked in [section 13](#13-open-work). |
| 2 | answered | Drivers are checked on every pull request against the current table in [section 5.1](#51-functional-drivers) and versioned in git history. |
| 3 | answered | A driver enters only by a person's recorded decision ([section 11](#11-decisions), [Decisions](../B6-decisions/README.md)); no agent may invent a foundation driver. |
| 4 | answered | [check-view-header.ts](../../../packages/daedalus/src/checks/check-view-header.ts) verifies every view cites an `FD<n>`; reverse driver-coverage checking is tracked in [section 13](#13-open-work). |
| 5 | answered | Proposed rankings and driver amendments stay as pull-request proposals until a person approves them ([section 5.2](#52-quality-attributes-the-utility-tree)). |
| 6 | answered | Duplicate or conflicting driver IDs are prevented by single-table ownership in [section 5.1](#51-functional-drivers) and git review. |
| 7 | answered | Retiring or splitting a driver requires updating all `Serves` citations verified by [check-view-header.ts](../../../packages/daedalus/src/checks/check-view-header.ts); automated migration is tracked in [section 13](#13-open-work). |
| 8 | answered | Cost per verified outcome (`cheaper-verified-outcomes`) is tracked as an `(H, H)` utility leaf in [section 5.2](#52-quality-attributes-the-utility-tree) with Torian's numeric acceptance line in [section 13](#13-open-work). |
| 9 | answered | This view emits no external sends or box writes; its only output is the canonical driver set checked in [section 7.1](#71-a-new-view-or-change-is-checked-against-architecture-drivers). |
| 10 | answered | Single-writer git review on `main` serializes all driver changes; no concurrent runtime writers exist ([section 5.3](#53-constraints)). |
| 11 | answered | Driver retirement and ATAM review over the three `(H, H)` leaves are tracked in [section 13](#13-open-work). |
| 12 | answered | Only a person ranks or changes architecture drivers; mandatory features must serve at least one `H` driver ([section 5.5](#55-commonality-and-variability-feature-model)). |

## 13. Open work

1. **`a0-driver-schema-and-coverage`**: encode `FD1` to `FD7` and short IDs for the 10 quality attributes (`QA1` to `QA10`) in structured data, and extend `check-view-header.ts` to check reverse coverage (every driver and `H` quality attribute served by at least one view).
2. **`a0-iso-26550-standard-record`**: add `iso-iec-26550.json` to `packages/naive/src/terms/standards/` so the feature-model standard is formally cited via `ref:`.
3. **`a0-atam-review-and-hh-scorecard`**: run an ATAM-style review over the three `(H, H)` leaves (crash safety, uncontrolled harness/model conformance, and cost per verified outcome) and record Torian's numeric acceptance line for `cheaper-verified-outcomes`.
4. **`daedalus-tla-prefix-door-entity`**: fix `packages/daedalus/scripts/tla.ts` module-name resolution for multi-module folders like `door-entity` so `tla.ts` can verify all 7 configs directly without falling back to the raw jar.
