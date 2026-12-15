# A0 Architecture drivers

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Context |
| Layer (MOF) | M1, context (the business and its surroundings) |
| Platform (MDA, relative) | Independent of the Naive platform and the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | architecture definition |
| Verification method | none yet; ATAM-style review against these drivers is proposed |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | decisions cited per line; method approved by Torian 2026-12-15 04:52Z |
| Fold pass | new 2026-12-15, verified by Torian 05:05Z |

This view says what the foundation must guarantee. Every other view cites the drivers it serves; a view that serves none is a candidate to cut, and a driver no view serves is a gap. Method: architecturally significant requirements (SEI: functional drivers, quality attributes, constraints), a utility tree (quality attributes named per ISO/IEC 25010, ranked by business value and technical risk), core domain distillation (Domain-Driven Design), and a commonality and variability feature model (ISO/IEC 26550). Every ranking below is a proposal (confirmed by Torian 05:05Z). Quality names follow ISO/IEC 25010:2011; the 2023 edition renames usability as interaction capability and portability as flexibility.

## 1. Functional drivers

| Id | Driver | Decided |
|---|---|---|
| FD1 | One live model of a business: every thing is a stateful object on one graph, with its own statechart, driven by one timeline. | Stateful graph is the product (12-03 18:37Z); A1 |
| FD2 | Work is Effect programs: a workflow is a program, a run is a node, a skill shrinks to prompt text for one step. | 12-07 02:49Z, 05:51Z; B1, D1 |
| FD3 | A person's input enters only as a signed act through one door; only a person decides, values or commits for the business. | Person vs agent (11-25); box vs platform vs harness (12-14 10:21Z); one door in and out (12-15 04:43Z) |
| FD4 | The business's work is organised by APQC's framework in levels 0 to 6, each with a contract; Naive extends activities and tasks before processes, after a membership test. | 12-14 01:08Z; levels verified 12-15 02:48Z; B1, B2, B5 |
| FD5 | Records are derived, compiled or stored by type; documents are compiled views of records, never their own facts. | 12-14 06:02Z, 13:35Z; 12-15 00:26Z; B4, B9 |
| FD6 | Decisions are framed, scored, ranked and recommended by code and calibrated against outcomes; the person decides. | 12-15 00:32Z to 01:28Z; B6 |
| FD7 | Outside systems, people and models are reached through connections, channels and harnesses; the box holds pointers, never credentials or contact details. | 12-14 01:41Z to 03:31Z, 10:43Z; A3, A4, C5 |

## 2. Quality attributes: the utility tree

Ranking is (business value, technical risk), each H, M or L. Both proposed, confirmed by Torian 05:05Z.

| Quality attribute (ISO/IEC 25010) | Scenario (stimulus, response, measure) | Value, risk | Decided basis |
|---|---|---|---|
| Functional suitability: functional correctness | A rule a model could misjudge (arithmetic, dates, counts, checks) is settled by code; a model only answers at a line a detector sets. Measure: zero model-settled rule steps in the step table. | H, M | Code decides (project instructions); B1 step table |
| Reliability: recoverability, fault tolerance | A crash between any two steps of a run or of the door loses no act and writes none twice. Measure: model checks pass (door-entity, wiring, scope); replay tests. | H, H | 12-15 03:21Z; D4 |
| Security: integrity, non-repudiation, accountability | Every fact on the timeline traces to a signed act or a code step, in one order, by one writer. Measure: hash chain verifies; no write outside the door. | H, M | 12-14 10:21Z; T5, T8; B3 |
| Security: confidentiality | No credential, contact detail or other business's record enters a box; research shares only abstract suggestions after redaction. | H, M | 12-14 03:31Z, 10:43Z; 12-15 02:51Z |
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
  S --> s2["No credentials or contact details in a box (H,M)"]
  C --> c1["Uncontrolled harness and model see only allowed moves (H,H)"]
  P --> p1["Cost per verified outcome below a general harness (H,H)"]
  M --> m1["Sealed levels; Effect behind ports, pinned (H,M)"]
  M --> m2["Every loop model checked (M,M)"]
  IC --> i1["Object-first actions from allowed events (M,M)"]
  FX --> f1["Metamodel independent of Effect; plugin first (M,M)"]
```

The three H,H leaves (crash safety, uncontrolled harness and model, cost per verified outcome) are where the foundation is riskiest. Proposed, confirmed by Torian 05:05Z.

## 3. Constraints

| Constraint | Decided |
|---|---|
| TypeScript with Effect throughout, Lean 4 for proofs; other systems score languages and a person decides. | 12-07 03:02Z |
| Effect at the pinned version (effect@4.2.1); its AI, cluster and workflow modules are marked unstable, so each sits behind a port. | 12-15 03:30Z |
| Web UIs are Next.js with shadcn, Effect Atom underneath. | 12-07; 12-15 03:30Z |
| APQC names and definitions stay word for word as reference. | 12-14 01:08Z |
| High-trust work (payments, payroll, banking, health records) is integrated, never rebuilt. | 11-30; 12-06 01:38Z |
| We control neither the harness nor the model. | 12-15 03:10Z |
| Go to market as a plugin inside existing harnesses; our own harness later, released in stages. | 12-14 04:10Z, 04:32Z |
| People, the legal company, models and machines are outside the box. | 12-14 02:07Z |
| No runtime agent-written modules; new derivations are pull requests to Naive. | 12-14 06:32Z |

## 4. Core domain distillation

| Kind | What | Build or integrate |
|---|---|---|
| Core (only Naive does it) | The graph machine, the one timeline and the door: acts, authority, rules and institutional facts (the institutional layer, 12-06 02:58Z). The metamodel: levels, contracts, theorems, ownership, needs and amendments. Derivation and compilation of records into documents. Decision support with calibration. | Build |
| Supporting (needed, not the edge) | The process framework content (13 functions), relationships and the engagement program, meetings and the scheduling solver, channels and conversations, harness adapters and the plugin, our own harness and web app. | Build simply, on the core |
| Generic (everyone has it) | Money, payroll and banking rails; calendars (Cal.com, Google); connectors (Nango); models (providers behind the model port); durable execution, SQL, telemetry (Effect platform); design tools. | Integrate |

## 5. Commonality and variability (feature model)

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

Commonality (the foundation): the mandatory features. Variability: the variation points and alternatives, each set by the business as data (Schedule spacing, channel policy, booking invite or link per role, model provider order, decision weights). Proposed rule (confirmed by Torian 05:05Z): a feature is an enhancement only if it is optional or a variation point; anything mandatory belongs to the foundation and must serve an H driver.

## 6. Driver to view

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
| Integrity and accountability | A1, B3, B7, D4, D5 |
| Confidentiality | A3, C5, B1 (research sharing), D5 |
| Interoperability | A4, D3, D7 |
| Resource utilization (cost per verified outcome) | none |
| Modularity and modifiability | B1, B10, D1, D5 |
| Testability | B10 and every view with a model check |
| Interaction capability | D6 |
| Flexibility | A4, D7, D1 |

Views that serve no driver: A2 Terms serves analysability only indirectly; proposed to keep as the glossary every view depends on. No other view is an orphan.

Drivers no view serves:
1. Resource utilization: no view states how cost per verified outcome is measured, metered or budgeted (the bet exists, the view does not).
2. Security beyond integrity: no view holds the threat model or access control (worker tokens, the API gate, roles at the door); pieces are spread across A3, C5 and D5.
3. Interaction capability is served only by D6's object-first section; no view covers the web app's objects and actions as a whole.
4. Observability (traces, logs, metrics for operating the Naive platform) appears only as rows in D5.
