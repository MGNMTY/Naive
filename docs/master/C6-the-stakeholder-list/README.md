# C6 The stakeholder list

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one unified graph representation for every stakeholder across functions without duplicate lists), FD3 (person-only approval of the stakeholder configuration map and communication plan) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: T8 placement proof in [B3](../B3-theorems-t1-to-t8/README.md) and [TLA+](ref:tla-plus) read-time derivation check via [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla) (4 of 4 configs verified with TLC) |
| Evidence | [../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 21 5. How each function contributes, and where the list lives; 21 6. Gaps the climb found |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and Strategy (1.1.4.2, 1.1.4.3) | Reading one complete, up-to-date stakeholder list across all functions to build the stakeholder configuration map and communication plan without maintaining a manual second copy. |
| Port-function leads (Marketing and sales, Human capital, External relationships) | Writing their own relationship records for customers, candidates, employees, investors, lenders, and directors without multi-writer conflicts over a shared venture list. |
| Program and change managers (Capabilities 13.2.2.2, 13.4.1.1) | Selecting a scoped subset of existing venture parties for a project or change with influence and interest ratings without duplicating party records. |
| Builders of Naive | Enforcing T8 single-owner placement at design time so the stakeholder list and alignment are derived on read rather than stored as conflicting mutable state. |
| Auditors | Knowing that every stakeholder entry traces directly to an owning function's relationship record and that configuration maps are approved by a signed person act. |

## Context

The entity of interest is the venture's derived stakeholder list: the union of every port function's relationship records, grouped by shared party, carrying role, owning function, and lifecycle state. Nobody writes the list; by T8 ([B3](../B3-theorems-t1-to-t8/README.md), [B7](../B7-ownership-and-master-records/README.md)) it lives at the venture level (level 0) as a Computed record ([B4](../B4-output-types-and-derivation/README.md)) derived on every read. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders | Outside the box | Signed person acts accepting relationships and approving the Strategy configuration map and communication plan. |
| Port functions (3, 7, 12) | Inside the box | Write `relationship/<party>/<role>` records pointing at the shared `party` record ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). |
| Strategy (1.1.4.2, 1.1.4.3) | Inside the box | Reads the derived stakeholder list and stakeholder profiles to write the stakeholder configuration map and communication plan. |
| Capabilities (13.2.2.2, 13.4.1.1) | Inside the box | Reads venture parties to select a scoped `project-stakeholder-register` with influence and interest ratings. |
| Finance (cap table) and Term engine ([B17](../B17-nouns-definitions-and-metrics/README.md)) | Inside the box | Supply candidate shareholder data (pending membership test under [B5](../B5-needs-amendments-and-the-membership-test/README.md)) and future standard nouns for stakeholder roles. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Provide one authoritative, always-current stakeholder list at the venture level by deriving it on read from every function's relationship records, with zero stored duplicates and zero runtime climbing. |
| Function | Union all `relationship` records across functions 3 (3.4.2, 3.5), 7 (7.2, 7.4), and 12 (12.1, 12.2, 12.5), grouped by `party`, exposing role, owning function, lifecycle state, and derived alignment against each role's stakeholder profile. |
| Authority | Nobody writes the stakeholder list directly. Port functions propose and update their own relationship records; only a person accepts relationships ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) and approves Strategy's configuration map and communication plan ([B9](../B9-documents-and-snapshots/README.md), [B12](../B12-authority-and-threat-model/README.md)). |
| Behavior | Pure read-time derivation: whenever any port function writes a relationship record, the next read of the venture stakeholder list immediately reflects it. Alignment is likewise computed on read from relationship evidence against the role's stakeholder profile. |
| Structure | One derived Computed view at level 0 (venture) over shared `party` records and per-function `relationship` nodes; Strategy 1.1.4.2 writes the configuration map, 1.1.4.3 writes the communication plan, and 13.2.2.2 / 13.4.1.1 write scoped `project-stakeholder-register` records. |
| Derivation | Both the stakeholder list and per-party alignment are Computed outputs ([B4](../B4-output-types-and-derivation/README.md)), never stored, eliminating stale-list failure paths. |
| Effects | No external side effects. The list never leaves the box; only person-approved Strategy documents (configuration map, communication plan) are produced from it. |
| Observation | Placement is proved once at design time by T8 ([B3](../B3-theorems-t1-to-t8/README.md)); read-time non-staleness is proved by the `RelationshipStaleCoverage` counterexample in [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla). |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized as a level 0 Computed record bound directly to element 1.1.4.2's import slot, with placement fixed at design time by T8 in [B3](../B3-theorems-t1-to-t8/README.md) and [B7](../B7-ownership-and-master-records/README.md). |
| Function | Reads all `relationship` nodes written by functions 3, 7, and 12 ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)), groups them by shared `party`, and feeds Strategy 1.1.4.2 (configuration map, `B9:document`), 1.1.4.3 (communication plan, `B9:document`), and Capabilities `C2.13:project-stakeholder-register`. |
| Authority | Enforced by `B12:permission` on underlying relationship accept acts and `B9:document` approval acts; because the stakeholder list has no write route in `B7:route`, no agent or function can mutate it directly. |
| Behavior | Read-time query over the venture's relationship records with zero stored cache and zero runtime climb; staleness is structurally impossible, matching [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla). |
| Structure | Writers are functions 3 (3.4.2, 3.5), 7 (7.2, 7.4), and 12 (12.1, 12.2, 12.5); lowest common ancestor is the venture (level 0). Scoped project selections live in `C2.13:project-stakeholder-register`, never adding new venture stakeholders. |
| Derivation | Pure Computed derivation under [B4](../B4-output-types-and-derivation/README.md): list union keyed by `(party, role)` and alignment computed from relationship evidence against the role's `stakeholder-profile`. |
| Effects | None: derived read only. Missing producers (shareholders, prospective investors and lenders) enter as needs through `B5:idea-slot`, and missing nouns enter through `B17:noun`. |
| Observation | Verified by T8 ownership check in [B3](../B3-theorems-t1-to-t8/README.md) and TLC checks on [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.cfg) and [RelationshipStaleCoverage.cfg](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/RelationshipStaleCoverage.cfg); read-cost metering is tracked in Gap 8. |

### 1. How each function contributes, and where the list lives

1. Every function writes its own relationship records, one per party and role, each pointing at the shared `party` record (one party named once). The relationship is one kind with a role field ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
2. The writers are functions 3 (3.4.2, 3.5), 7 (7.2, 7.4) and 12 (12.1, 12.2, 12.5), counted over the re-derived tables. By T8 the owner is their lowest common ancestor, which is the venture (level 0) ([B7](../B7-ownership-and-master-records/README.md)).
3. Nobody writes the whole list. It is a derived record at the venture level (computed, [B4](../B4-output-types-and-derivation/README.md)): the union of every function's relationship records, grouped by party, each line carrying role, owning function and lifecycle state. It updates whenever a function writes.
4. 1.1.4.2 reads that derived list and writes Strategy's own output: the stakeholder configuration map (each class placed in the market's layout, the business's position relative to it, and the intended orientation).
5. 1.1.4.3 reads the configuration map and writes the communication plan.
6. 13.2.2.2 and 13.4.1.1 do not add stakeholders. They select a scoped subset of the same parties for one program or one change and add influence and interest. That is the existing `stakeholder` record, renamed `project-stakeholder-register` (decided 12-14).

Placement is proved once, at design time: no single element produces the list, so T8 puts it at the venture as a Computed record ([B3](../B3-theorems-t1-to-t8/README.md)). At runtime nothing climbs. 1.1.4.2's import is bound to the venture's list, and the list is derived on read.

### 2. Gaps the climb found

1. Shareholders: 12.1.3 reads a shareholder list, but no PCF element creates or maintains one. Naive's cap table is finance-owned and written only by the intake step. Needs a producer: candidate is a Finance extension, to be decided by the membership test. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
2. Prospective investors and lenders: customers have 3.5.1.1 Identify potential customers and candidates have 7.2.2.3, but nothing identifies potential investors or lenders. 12.0 names investors in its own definition, so a 12.1 activity "Identify potential investors and lenders" passes the noun test by analogy with 3.5.1.1. Membership test still to run. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
3. Closed: Human capital's re-derived table writes `relationship` for candidates and employees (7.2.2 to 7.4.3).
4. Closed: Marketing and sales split customer master data into `relationship` (role customer, the venture's) and `customer-account` (3.0); billing fields go to Finance. Every other function's read of the retired `customer` type now reads one of these.
5. Alignment is computed, not stored: derived from each relationship's evidence against the stakeholder profile ([B4](../B4-output-types-and-derivation/README.md)), and compiled into the 1.1.4.2 configuration map, keyed by party and role. Nobody writes it, so neither the relationship's function nor Strategy owns it (confirmed by Torian 04:32Z).
6. The ontology has no noun for stakeholder or for the investor, shareholder and lender roles, so the classes this view names have no standard meaning yet. Adding them through the term engine is not built (owner F-standards).

## Relationships

| Related view | Direction | Relationship |
|---|---|---|
| [B3 Theorems T1 to T8](../B3-theorems-t1-to-t8/README.md) | uses (off-graph) | T8 places the multi-writer stakeholder list at the venture level (level 0) as a Computed record at design time. |
| [B4 Output types and derivation](../B4-output-types-and-derivation/README.md) | uses (off-graph) | Defines the Computed derivation rule used for both the stakeholder list and per-relationship alignment. |
| [B5 Needs, amendments and the membership test](../B5-needs-amendments-and-the-membership-test/README.md) | uses (`B5:idea-slot`) | Governs the two missing-producer needs (shareholder list producer and identifying potential investors and lenders). |
| [B7 Ownership and master records](../B7-ownership-and-master-records/README.md) | uses (`B7:route`) | Enforces single-owner routing so no function owns or writes the derived venture stakeholder list. |
| [B9 Documents and snapshots](../B9-documents-and-snapshots/README.md) | uses (`B9:document`) | Supplies the document lifecycle for Strategy's stakeholder configuration map (1.1.4.2) and communication plan (1.1.4.3). |
| [B12 Authority and threat model](../B12-authority-and-threat-model/README.md) | uses (`B12:permission`) | Enforces person-only signing gates on relationship acceptance and Strategy document approval. |
| [B17 Nouns, definitions and metrics](../B17-nouns-definitions-and-metrics/README.md) | uses (`B17:noun`) | Target home for the missing `stakeholder`, `investor`, `shareholder`, and `lender` ontology nouns. |
| [C2.13 Capabilities](../C2-13-capabilities-apqc-13-0/README.md) | uses (`C2.13:project-stakeholder-register`) | Selects scoped subsets of venture parties for 13.2.2.2 and 13.4.1.1 without adding new stakeholders. |
| [C3 Relationships, stakeholder profiles and the engagement program](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) | uses (off-graph) | Supplies the per-party, per-role `relationship` records, `stakeholder-profile` records, and `RelationshipStaleCoverage` proof. |

## Runtime views

### Runtime view: a new prospect reaches the configuration map

Trigger: External relationships (12.1.N1) proposes a new investor relationship for party `acme`, and the founder accepts it before Strategy 1.1.4.2 compiles the configuration map.

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
  end
  box Venture (the box)
    participant X as 12 External relationships (12.1.N1)
    participant Rel as relationship node
    participant L as stakeholder list (Computed, venture)
    participant T as 1.1.4.2 (activity)
    participant Map as configuration map (Strategy, 1.1)
  end
  X->>Rel: propose investor relationship
  Note over Rel: relationship acme (investor): none to proposed
  Fo->>Rel: signed act: accept
  Note over Rel: proposed to prospect; role coverage investor: has (derived, C3)
  T->>L: read the stakeholder list
  L-->>T: union of relationships by party and role, derived on read
  T->>Map: write the configuration map (draft)
  Fo->>Map: signed act: approve
  Note over Map: draft to approved (document lifecycle)
  alt coverage read before the accept is recorded (C3, TLC RelationshipStaleCoverage)
    Note over L: refused by design: coverage and the list are derived on every read, never stored
  end
```

- **Where each step runs:** 12.1.N1, the `relationship` node, the Computed stakeholder list, 1.1.4.2, and the configuration map inside the box; the founder outside.
- **Reads and writes:** 12.1.N1 writes `relationship/acme/investor`; the founder signs `accept` and `approve`; 1.1.4.2 reads the derived stakeholder list and writes the draft configuration map.
- **Person decisions:** accepting the proposed relationship and approving the configuration map.
- **Failure path:** the `RelationshipStaleCoverage` bug path of [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); because nothing here is stored, a stale list cannot exist.
- **End state:** the configuration map is approved and places `acme` as an investor prospect.

## Models

This view introduces no new mutable statechart because the stakeholder list and alignment are purely derived on read ([B4](../B4-output-types-and-derivation/README.md)). Its non-staleness invariant is verified by [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)'s [TLA+](ref:tla-plus) model [Relationship.tla](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla) (checked with TLC):

| Model | Config | Result |
|---|---|---|
| [Relationship.tla](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla) | [Relationship.cfg](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.cfg) | holds (no error) |
| | [RelationshipAgentCommits.cfg](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/RelationshipAgentCommits.cfg) | breaks `OnlyPersonCommits` |
| | [RelationshipLapseCommitted.cfg](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/RelationshipLapseCommitted.cfg) | breaks `CommittedNeverLapses` |
| | [RelationshipStaleCoverage.cfg](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/RelationshipStaleCoverage.cfg) | breaks `CoverageMatchesRelationships` (proves why derived read-time computation is required) |

## Quality

- **Consistency and freshness:** Zero staleness by construction because the stakeholder list and alignment are derived on every read rather than cached or duplicated across functions.
- **Single-writer clarity:** Ownership is fixed once at design time by T8 so port functions never contend over a shared venture list.
- **Read-cost bound:** Computing the union and alignment on every read is unmeasured at scale; establishing a read-cost budget or bounded reactive projection is tracked as open work (Gap 8).
- **Vocabulary precision:** Stakeholder role nouns must come from the governed term engine rather than ad-hoc strings (section 2 item 6).

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C6-1 | The stakeholder list and alignment are derived on every read from accepted relationships and never cached or stored as a separate writable list. | model invariant | `Relationship.cfg` (excludes `RelationshipStaleCoverage.cfg`) |
| C6-2 | Ownership of the stakeholder list is fixed at design time by T8 so port functions (3, 7, and 12) write only their own relationships and never contend on a shared list. | theorem | T8 (ownership theorem in B3) |
| C6-3 | If a stakeholder role noun is used on a relationship, then it comes from the governed term engine rather than an ad-hoc string. | code predicate | term engine check (A2, B17) |
| C6-4 | If a gap in stakeholder coverage is found, then it enters as a need node and passes the membership test before widening an element. | person's act | `B5:need` (person settles need) |

## Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Defines the Model viewpoint and stakeholder-concern framing for this view. |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Places this view at the design definition stage. |
| [arc42](ref:arc42) | Structures the 13-section view layout (context, black box, white box, runtime views, quality, decisions). |
| [APQC PCF](ref:apqc-pcf) | Supplies the process identifiers for Strategy (1.1.4.2, 1.1.4.3), Marketing and sales (3.4.2, 3.5), Human capital (7.2, 7.4), External relationships (12.1, 12.2, 12.5), and Capabilities (13.2.2.2, 13.4.1.1). |
| [TLA+](ref:tla-plus) | Verifies the underlying read-time derivation invariant via [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship/Relationship.tla). |

## Decisions

| Decision | Status | Summary |
|---|---|---|
| Rename scoped `stakeholder` record to `project-stakeholder-register` | decided (2026-12-14) | 13.2.2.2 and 13.4.1.1 select a scoped subset of venture parties with influence and interest instead of creating a parallel stakeholder list. |
| Compute alignment on read rather than storing it | decided (2026-12-15 04:32Z) | Alignment is derived from relationship evidence against the stakeholder profile and compiled into the 1.1.4.2 configuration map; neither port functions nor Strategy owns a stored alignment field. |
| Finance extension as shareholder list producer | proposed | Run the [B5](../B5-needs-amendments-and-the-membership-test/README.md) membership test to add a Finance extension producing the shareholder list read by 12.1.3 from the cap table. |
| 12.1 activity to identify potential investors and lenders | proposed | Run the [B5](../B5-needs-amendments-and-the-membership-test/README.md) membership test for a 12.1 activity identifying potential investors and lenders by analogy with 3.5.1.1. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | the list is derived on read ([section 1](#1-how-each-function-contributes-and-where-the-list-lives)), so it follows a changed definition |
| 2 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): derived on read |
| 3 | not applicable | the list is derived and never started |
| 4 | answered | [section 2](#2-gaps-the-climb-found): the gaps the climb found |
| 5 | not applicable | no person step; each relationship has its own timer ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) section 5) |
| 6 | not applicable | derived, so a repeat gives the same list |
| 7 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): the `RelationshipStaleCoverage` failure path |
| 8 | open | not built (owner F-master): the cost of computing the list on each read |
| 9 | not applicable | the list does not leave the box; the configuration map is approved by a person |
| 10 | not applicable | derived |
| 11 | not applicable | derived |
| 12 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): writers in functions 3, 7 and 12; a person approves the configuration map |

## Open work

- **Shareholder list producer:** Run the [B5](../B5-needs-amendments-and-the-membership-test/README.md) membership test for a Finance extension that maintains the shareholder list read by 12.1.3 from the cap table.
- **Identify potential investors and lenders:** Run the [B5](../B5-needs-amendments-and-the-membership-test/README.md) membership test for a 12.1 activity analogous to 3.5.1.1 and 7.2.2.3.
- **Stakeholder ontology nouns:** Add `stakeholder`, `investor`, `shareholder`, and `lender` through the term engine (owner `F-standards`, section 2 item 6).
- **Read-cost bound (Gap 8):** Measure and bound the cost of computing the union and alignment on each read (owner `F-master`), evaluating reactive invalidation if venture relationship counts grow large.
- **Derived stakeholder list query implementation:** Implement the level 0 Computed query binding for element 1.1.4.2's import slot once the `relationship` and `stakeholder-profile` schemas are encoded.

## Folded out of this view
- Headings renumbered 1 and 2. The elimination the diagram refers to (section 21, 3) is a dated assessment and is not kept; the diagram keeps the step without the old section number.
- `importRecord(...)` in the diagram becomes "import stakeholder list (B8: a miss climbs)", so the view stays independent of the Effect platform; the Effect name is in [D2](../D2-element-and-record-type-modules-in-effect/README.md).
- Links added: relationship = one kind with a role field (C3), venture ownership by T8 (B7), the list as a computed derived record (B4), gaps 1 and 2 enter as needs (B5, need node kind, membership test last).
- No "platform" in this view needed qualifying.
- Gap 5 settled: alignment is computed, not stored, compiled into the 1.1.4.2 map (confirmed by Torian 04:32Z).

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- The climb diagram mixed a design-time placement proof with runtime; it is replaced by a runtime view in which nothing climbs, with node states and a failure path.
- The writer list is corrected to what the 13 re-derived tables write (functions 3, 7 and 12).
- Gaps 3 and 4 are closed by the Human capital and Marketing and sales re-derivations.
