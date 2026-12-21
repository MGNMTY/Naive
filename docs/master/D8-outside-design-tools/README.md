# D8 Outside design tools

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding |
| Layer (MOF) | Binding (realizes M2 and M1 on outside design-tool environments) |
| Platform (MDA, relative) | Specific to each outside design tool's environment (Google Slides, PPTX/DOCX files, Canva, Gamma, Figma) reached through the Naive connection port |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis (referenced document-snapshot and connection-retire TLA+ models) |
| Evidence | [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) (6 configs verified), [Retire.tla](../B15-programs/models/retire/Retire.tla) (3 configs verified) |
| Encoded as schema | no |
| Implemented | partial (citation check, brand lint, publish lint, audience checks, and connection kind exist; Slides/PPTX adapters, id tagging, export filter, and return lint are pending build) |
| Sources | 18 4. Design tools (moved from B9, confirmed 04:18Z); folded 2026-12-15, verified by Torian 04:43Z |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B9](../B9-documents-and-snapshots/README.md) (documents, snapshots, permissions), [C5](../C5-channels-activities-conversations-identity-and-con/README.md) (connections), [B12](../B12-authority-and-threat-model/README.md) (visibility ladder and audience clearance), [B11](../B11-outcomes-and-cost-metering/README.md) (metering for generate-only calls), [B15](../B15-programs/README.md) (retire act), and the capability manifest model in A3.

## 1. Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Founder and team members | Edit decks and briefs in familiar outside tools (Google Slides, PowerPoint, Canva, Gamma, Figma) without breaking locked wording, leaking private records, or overwriting newer work | Defines three connection tiers, an audience-filtered export at the door, revision-keyed serialized returns, three-version comparison, and the return lint |
| Venture compliance and legal | Prevent restricted or confidential records from leaving the box and stop unverified edits from reaching publication | Treats every outside design tool as an audience on the visibility ladder with pre-export filtering at the door and mandatory post-return lint |
| Naive builders | Know which adapters, ports, schemas, and lint checks are already built vs pending build, and what invariants each adapter must preserve | Maps each tier's adapter contract to existing checks (`citations.ts`, `brand-lint.ts`, `publish-lint.ts`, `check-audience.ts`, `check-private.ts`) and lists concrete open builds |

## 2. Context

Design tools (Google Slides, PowerPoint, Canva, Gamma, Figma) are mechanisms outside the box (zone 3), reached through a connection (Nango behind the connection port, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)), with credentials held outside the box. Naive permissions do not reach inside an outside tool. Therefore:

- Outbound control runs **at the door before export**, filtering passages by the tool's audience clearance and record access lists.
- Inbound control runs **at the door on return**, creating a new snapshot version and passing it through the return lint before any approval, send, or record update.

### Three ways to connect

| Tier | Tools | Out | Back |
|---|---|---|---|
| Structured round trip | Google Slides (first); Canva where its API allows | each bound passage as a text element whose object id is the passage id, its base in our snapshot | read text by object id, run the edit, ask, update loop per passage |
| File round trip | PPTX and DOCX files (first; covers PowerPoint, whose API only moves files) | passage id in the shape name and alt text | parse the file, match by id; text with no id is "unmatched" |
| Generate only | Gamma | the compiled content as the prompt or template input | no ids survive; every sentence goes through the citation check |

What each tool allows (checked 2026-12-14): Google Slides reads and writes every element (`presentations.batchUpdate`, `replaceAllText`); Canva Connect creates designs and exports them, autofill from brand templates needs Enterprise, text read-back is unconfirmed; Figma's REST API is read-only and canvas writes run only through its remote MCP server in beta; Gamma generates, edits by instruction and exports PDF and PPTX on every plan; Microsoft Graph moves PowerPoint files and exposes no editing.

Each connection's capability manifest (A3, a Naive platform record; `declared`, `verified`, or `broken`) names its tier.

## 3. Black box

| Aspect | Specification |
|---|---|
| Purpose | Let people collaborate on venture documents in outside design tools while keeping the box's timeline as the sole system of record, enforcing audience clearance on export and full lint plus record-authority checks on return. |
| Function | Export a filtered snapshot to a connected design tool according to its declared tier (structured round trip, file round trip, or generate only); ingest a return keyed by tool revision as a new snapshot version; run three-version comparison (base snapshot, current records, returned text) and the return lint; hand permitted rewordings into [B9](../B9-documents-and-snapshots/README.md)'s edit, ask, update loop. |
| Authority | A person sets each design tool's audience clearance and initiates export; credentials stay outside the box behind the connection port; only a person with record authority may update an underlying record to clear a finding or accept a proposed record edit; revoking a connection uses the single retire act ([B15](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends)). |
| Behavior | Outbound export strips any passage above the tool's clearance or missing the tool from a C2/C3 access list (C4 never leaves) and marks omitted passages in the snapshot. Inbound returns for one document serialize through the door one at a time, deduplicate by tool revision id or file hash, rebase three ways if another return landed since base, and produce a new snapshot version with lint findings while leaving the base snapshot unchanged. |
| Structure | Bound to three node families: the exported and returned document snapshots (`B9:document`, `B9:copy-element`), the outside tool connection and its capability manifest (`C5:connection`, tier `structured`, `file`, or `generate`), and the audience clearance / access-list policy (`B12:permission`). |
| Derivation | Each returned snapshot version derives its diff status per passage from three inputs: its base snapshot version, the current committed record fields, and the returned tool payload. A passage differing only because the record moved after export is classified as `record changed since export`, distinct from an outside edit. |
| Effects | Outbound HTTP/API calls to outside design tools through the connection port's `RateLimiter` and `CircuitBreaker` ([D5](../D5-other-effect-modules/README.md)); generate-only calls (Gamma) check budget before calling and write a cost entry ([B11](../B11-outcomes-and-cost-metering/README.md)); return ingestion appends a new snapshot version and lint findings through the door. |
| Observation | Every export, return, duplicate suppression, rebase, and lint finding is recorded on the timeline as snapshot and lint facts; operational latency and external API failures are mirrored to telemetry ([D9](../D9-observability/README.md)) without becoming truth. |

## 4. White box

| Aspect | Realization and bindings |
|---|---|
| Purpose | Realized as a dedicated design-tool adapter port sitting between [B9](../B9-documents-and-snapshots/README.md) document snapshots and [C5](../C5-channels-activities-conversations-identity-and-con/README.md) connections (`C5:connection`, `B9:document`). |
| Function | Existing lint and audience code lives in `packages/naive/src/engine/citations.ts` (`stringCheck`), `packages/naive/src/engine/brand-lint.ts`, `packages/naive/src/engine/publish-lint.ts`, `packages/naive/src/checks/check-audience.ts`, and `packages/naive/src/platform/check-private.ts`. Adapters for Google Slides (`presentations.batchUpdate`), PPTX/DOCX shape-tag round trips, and Gamma prompt export are pending build behind a `DesignToolPort` service tag. |
| Authority | Audience clearance and access-list enforcement binds to `B12:permission` and `packages/naive/src/engine/audiences.ts`; connection lifecycle and credential isolation bind to `packages/naive/src/engine/kinds/connection.ts` (`C5:connection`) and [Retire.tla](../B15-programs/models/retire/Retire.tla). |
| Behavior | Export filtering, revision-keyed idempotency, per-document serialized return ingestion, three-way rebase, and the edit, ask, update loop bind to [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) (`B9:document`, `B9:copy-element`) and `B15:workflow-run`. |
| Structure | Connection records use `packages/naive/src/engine/kinds/connection.ts` (`C5:connection`) paired with the A3 capability manifest tier (`declared`, `verified`, `broken`); lint findings use `packages/naive/src/engine/lint-findings.ts` and `packages/naive/src/engine/generators/lint-finding.ts`; document and copy-element contracts live in `docs/master/B9-documents-and-snapshots/kinds/document.json` and `docs/master/B9-documents-and-snapshots/kinds/copy-element.json`. |
| Derivation | Three-version passage comparison compares (1) base snapshot passage hash/text, (2) current record field text, and (3) returned element text matched by object id or shape alt text; unmatched or duplicated ids route straight to `packages/naive/src/engine/citations.ts` as new words. |
| Effects | External tool calls wrap behind Effect `RateLimiter` and `CircuitBreaker` ([D5](../D5-other-effect-modules/README.md)); generate-only calls (Gamma) check and meter spend through `B11:target-part` ([B11](../B11-outcomes-and-cost-metering/README.md)) and [D1](../D1-the-levels-in-effect/README.md) Bounds. |
| Observation | Timeline facts record export snapshot ids, omitted passage markers, tool revision keys, and lint findings (`packages/naive/src/engine/lint-findings.ts`); external call spans and error counts emit through [D9](../D9-observability/README.md) without feeding any gate. |

### What may go out

Each design tool is an audience on the visibility ladder with a clearance a person sets (EE-342, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). An export carries only the passages whose fields the tool's clearance covers, C2 and C3 records only when the tool is on the record's access list, and C4 never; a passage it may not carry is left out of the export and marked so in the snapshot. What goes out cannot be recalled, so the filter runs before the export, at the door, not only in the lint on the way back. Not built: design tools as audiences and the export filter.

### The lint at the door

Every return is a new snapshot version, linted before anything else:

| Rule | Code that exists today |
|---|---|
| Locked wording equals its record word for word | not built (per-passage permissions, [B9](../B9-documents-and-snapshots/README.md)) |
| Every fact matches its record | citation check `stringCheck` (EE-260, `packages/naive/src/engine/citations.ts`) |
| Brand, voice, headings, length | artifact lint design rules (`packages/naive/src/engine/brand-lint.ts`) |
| Public words | publish lint (`packages/naive/src/engine/publish-lint.ts`) |
| No private field to the wrong audience | `packages/naive/src/checks/check-audience.ts`, `packages/naive/src/platform/check-private.ts` |
| Reworded or unmatched passages | the edit, ask, update loop (ask, propose, or mark edited) |

### Returns: what they compare, duplicates, order and cost

- **Three versions.** The lint compares the return with two versions: its base (the snapshot that was exported) and each record as it is now. A passage that differs from the record only because the record changed after the export is reported as "record changed since export", apart from an outside edit, and is refreshed before the return can be approved. A stale deck never passes against an old record, and a person's record change is never blamed on the team member.
- **Duplicates.** A return is keyed by the tool's own revision (the Slides `revisionId`, a file's hash). A change signal delivered twice, or "bring back" pressed twice, for one revision adds no second snapshot version.
- **Order.** Returns of one document go through the door one at a time, and each version records its base. The first return wins; a return whose base is no longer the latest version is diffed three ways (base, latest, return) by [B9](../B9-documents-and-snapshots/README.md)'s edit loop before its lint, so it rebases on the first instead of overwriting it.
- **Cost.** Tool calls go through the connection port's `RateLimiter` and `CircuitBreaker` ([D5](../D5-other-effect-modules/README.md)). A generate-only call (Gamma) is a step that spends: the budget service checks it before the call, and it gets a cost entry ([D1](../D1-the-levels-in-effect/README.md) Bounds, [B11](../B11-outcomes-and-cost-metering/README.md)).

Built or not: the citation check, artifact lint, publish lint and audience checks are built; the connection kind exists; the Slides and PPTX adapters, id tagging and the return lint are not built.

## 5. Relationships

- **Uses `B9:document` and `B9:copy-element`** ([B9](../B9-documents-and-snapshots/README.md)): exports bound passages from a snapshot, tags passages with their ids, and creates new snapshot versions on return with three-way diff and edit, ask, update handling.
- **Uses `C5:connection`** ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)): reaches outside design tools through Nango-backed connections with credentials outside the box.
- **Uses `B12:permission`** ([B12](../B12-authority-and-threat-model/README.md)): enforces design-tool audience clearance, C2/C3 access lists, and the hard C4 export ban at the door.
- **Uses `B11:target-part`** ([B11](../B11-outcomes-and-cost-metering/README.md)): enforces budget checks and cost metering on generate-only tool calls (Gamma).
- **Uses `B15:workflow-run`** ([B15](../B15-programs/README.md)): uses the single retire act when revoking a design-tool connection with outstanding exports or pending returns.
- **Binds to D1, D5, and D9** ([D1](../D1-the-levels-in-effect/README.md), [D5](../D5-other-effect-modules/README.md), [D9](../D9-observability/README.md)): uses Bounds, `RateLimiter`, `CircuitBreaker`, and non-authoritative telemetry.

## 6. Runtime view: a deck goes to Google Slides and back

Trigger: a person exports snapshot v1 of a venture deck to Google Slides, a team member edits it outside the box, and a change signal or "bring back" returns it. Where: the web app and return lint run hosted on the Naive platform; Google Slides and the team member are outside the box.

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant W as web app (snapshot)
    participant C as connection (Google Slides)
    participant L as return lint
  end
  box Outside
    participant G as Google Slides
    participant T as team member
  end
  W->>C: export snapshot v1 (audience-filtered, object id = passage id)
  C->>G: batchUpdate create
  T->>G: restyle, reword mission and vision
  G-->>C: change signal or person presses "bring back"
  C->>W: read elements by object id, keyed by revisionId (snapshot v2)
  W->>L: three-version compare and lint v2
  alt vision locked and reworded
    L-->>W: finding: locked wording; v2 cannot be approved or sent
  else mission reworded, permitted
    L-->>W: passage edited; ask "update the record?" (edit, ask, update)
  end
  Note over W: v2 kept with findings; v1 unchanged
```

Failure path: an element whose object id the tool dropped or duplicated (copy and paste) is unmatched, so its text is checked as new words by the citation check and never matched to the wrong record. A duplicate change signal for the same `revisionId` is ignored without adding a second snapshot version. If a second return arrives against an older base, it is diffed three ways against the latest version before lint.

## 7. Models

This binding view does not define a separate state machine; it binds two verified [TLA+](ref:tla-plus) models from [B9](../B9-documents-and-snapshots/README.md) and [B15](../B15-programs/README.md), all 9 configs re-verified with `node packages/daedalus/scripts/tla.ts`:

| Model | Config | Result | Property checked |
|---|---|---|---|
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `Design.cfg` | holds | Edit, ask, update loop with base tracking, wording permission, and record authority |
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `DesignLocked.cfg` | holds | Locked wording prevents unapproved rewording from passing |
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `NoBase.cfg` | breaks | Omitting base snapshot tracking allows silent overwrite of newer versions |
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `NoMark.cfg` | breaks | Omitting edited markers hides unapproved outside changes |
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `NoRecordAuth.cfg` | breaks | Allowing record updates without person authority breaks record integrity |
| [Snapshot.tla](../B9-documents-and-snapshots/models/snapshot/Snapshot.tla) | `NoWordingPerm.cfg` | breaks | Skipping per-passage wording permissions allows locked passages to pass |
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `design.cfg` | holds | Revoking a connection freezes new exports and drains/cancels pending returns cleanly |
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `nofreeze.cfg` | breaks | Retiring without freezing admits new exports after revocation |
| [Retire.tla](../B15-programs/models/retire/Retire.tla) | `noguard.cfg` | breaks | Retiring without a guard drops in-flight returns inconsistently |

## 8. Quality

- **Confidentiality at the door:** Pre-export audience filtering is mandatory because exported content cannot be recalled once it reaches an outside tool.
- **Integrity on return:** Three-version comparison prevents stale decks from passing against superseded records and prevents blaming a team member for an internal record update.
- **Idempotency and serialization:** Revision-keyed deduplication and one-at-a-time door ingestion per document prevent duplicate snapshots and lost updates.
- **Resilience and cost control:** External API calls sit behind `RateLimiter` and `CircuitBreaker`; generate-only calls (Gamma) are budget-checked before execution and metered on completion.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D8-C1 | An export to an outside design tool carries only passages allowed by the tool's clearance and the source records' access lists, and C4 never leaves the box (EE-342). | code predicate | none: pending implementation (see Open work) |
| D8-C2 | Every returned snapshot passes the door lint (locked wording, `stringCheck` citation check EE-260, artifact lint, publish lint, `check-audience.ts`, `check-private.ts`) before approval or send; a failing return is kept with findings and cannot be approved until fixed or a person with authority updates the record. | code predicate | none: pending implementation (see Open work) |
| D8-C3 | A return compares three versions (base, returned, current record), keys deduplication by the tool's revision id, and ingests returns for one document one at a time (first wins, later rebases three ways). | code predicate | none: pending implementation (see Open work) |
| D8-C4 | A returned element whose object id was dropped or duplicated is left unmatched and checked as new words by the citation check rather than matched to another record. | code predicate | none: pending implementation (see Open work) |
| D8-C5 | Generate-only calls (Gamma) are budget-checked before execution and metered on completion, and all tool API calls run behind `RateLimiter` and `CircuitBreaker`. | code predicate | none: pending implementation (see Open work) |
| D8-C6 | Revoking a design-tool connection follows the one retire act and handles outstanding exports and pending returns. | model invariant | [Retire.tla](../B15-programs/models/retire/Retire.tla) |

## 9. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): view header and binding viewpoint framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [arc42](ref:arc42): context, black-box/white-box decomposition, runtime view, and quality sections.
- [TLA+](ref:tla-plus): formal verification of the bound snapshot edit loop and connection retire act.

## 10. Decisions

- **Design tools as outside mechanisms behind the connection port** (decided 2026-12-14 13:52Z to 13:56Z): credentials stay outside the box; permissions bite via pre-export filter and return lint.
- **EE-260**: citation check `stringCheck` verifies every returned fact against its source record.
- **EE-342**: outside design tools are audiences on the visibility ladder with person-set clearance and C2/C3 access lists (C4 never leaves).
- **A3 capability manifests** (confirmed 2026-12-15 04:32Z): each connection's capability manifest is a Naive platform record (`declared`, `verified`, `broken`) naming its round-trip tier.
- **2026-12-15 gap rules (R6, R8)**: three-version comparison, revision-keyed deduplication, serialized returns with three-way rebase, and budget/metering for generate-only calls.

## 11. Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | each connection's capability manifest names its tier and is declared, verified or broken, so a tool whose API changes moves to broken ([Three ways to connect](#three-ways-to-connect)) |
| 2 | answered | the lint compares the return with its base and the current record, and reports a record changed since export apart from an outside edit ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 3 | answered | a person exports; a return starts from the tool's change signal or "bring back", and is linted first ([The lint at the door](#the-lint-at-the-door)) |
| 4 | answered | a dropped or duplicated object id leaves the element unmatched, checked as new words by the citation check ([runtime view](#6-runtime-view-a-deck-goes-to-google-slides-and-back)) |
| 5 | not applicable | nothing in the box waits on a return: the exported snapshot stays unchanged and usable |
| 6 | answered | a return is keyed by the tool's revision, so a repeat adds no snapshot version ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 7 | answered | the lint at the door: locked wording, citation check, artifact and publish lints, audience checks ([The lint at the door](#the-lint-at-the-door)) |
| 8 | answered | tool calls through `RateLimiter` and `CircuitBreaker`; a generate-only call is budget-checked and metered ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 9 | answered | a design tool is an audience: an export carries only the passages the tool's clearance and the records' access lists allow, filtered before it leaves ([what may go out](#what-may-go-out); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | returns of one document go through the door one at a time; the first wins and a later one is diffed three ways ([Returns](#returns-what-they-compare-duplicates-order-and-cost)) |
| 11 | answered | revoking a connection is the one retire act, which handles its outstanding exports and pending returns ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | credentials stay outside the box, and only a person with authority updates a record to clear a finding ([Context](#2-context), [The lint at the door](#the-lint-at-the-door)) |

## 12. Open work

- **Design-tool audience and pre-export filter** (owner: F-master): register outside design tools as audiences on the visibility ladder, enforce clearance and C2/C3 access lists (hard-blocking C4), and mark omitted passages in the exported snapshot.
- **Google Slides structured round-trip adapter** (owner: F-master): implement `DesignToolPort` for Google Slides (`presentations.batchUpdate`, object id = passage id, `revisionId` deduplication).
- **PPTX and DOCX file round-trip adapter** (owner: F-master): implement shape-name and alt-text passage id tagging on export, file-hash deduplication, and unmatched-element fallback on return.
- **Gamma generate-only adapter** (owner: F-master): implement prompt/template export, budget pre-check, cost entry metering, and full citation-check return ingestion.
- **Return lint pipeline and three-version compare** (owner: F-master): wire locked-wording permission checks (once [B9](../B9-documents-and-snapshots/README.md) per-passage permissions land), three-version comparison, three-way rebase, and `stringCheck` / brand / publish / audience lints into one door return pipeline.

## Folded out of this view
- 2026-12-15 gap rules (R6, R8) and local fixes: the returns paragraph (three-version compare, revision keys, first return wins and the second rebases, budget and cost for generate-only calls).
- Capability manifests now point to A3 (moved there and settled as a Naive platform record, confirmed 04:32Z).
- "Above" references (per-passage permissions, the edit loop's model check) now point to B9, where they live after the move.
