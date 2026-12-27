# B3. Theorems T1 to T8

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | proof (Lean 4) for T8 ([Placement.lean](../../../packages/naive/lean/Naive/Placement.lean)); T1 to T7 proof plan, partly enforced by build checks; runtime consequences model-checked in [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla), [Need](../B5-needs-amendments-and-the-membership-test/models/need/Need.tla) and [Retire](../B15-programs/models/retire/Retire.tla) |
| Evidence | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean), [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts), [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts), [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla) |
| Encoded as schema | no |
| Implemented | partly: T8 lowest-common-ancestor theorem proved in [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean); level 2 fit and program read/write checks run in [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts) and [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts); generated placement cases and the record placement check run ([check-record-placement.ts](../../../packages/naive/src/checks/check-record-placement.ts)); generated cases for T1 to T5 and owner-change migration gating remain open (see Open work) |
| Sources | 1 6. Rules, stated as theorems to prove; 12 1. The theorem; 12 2. Proof; 12 6. Section 1 amendment; 12 5. What T8 changes in earlier decisions; 12 8. Open questions |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |
| Serves | FD1 (structural invariants over the one stateful business graph), FD3 (a person confirms membership facts and enters only through the signed boundary, never picks an owner by hand), FD4 (every element contract from levels 0 to 6 obeys sandbox, tunnel, coverage, inheritance and placement rules) |

## 2. Stakeholders and concerns

This view states the eight structural and placement theorems (T1 to T8) that seal the element tree, its [IDEF0](ref:idef0) contracts and the ownership of every record type. Every build checks contracts against these laws, and T8 computes every record type's owner from its writers so ownership is never guessed or hand-assigned.

| Stakeholder | Concern |
|---|---|
| Founder and the people of a business | No element silently reaches across function boundaries (T1, T2), every output and input is accounted for (T3), controls never weaken down the tree (T4), and every record type has one unambiguous owner (T5, T8). |
| Builders of Naive | Exact mathematical statements to encode as build checks and generated Lean proof cases, with zero ambiguity about writer sets, derived types and owner splits. |
| Authors of every other view | One set of laws to cite for boundary sealing, control inheritance, outside entry (T7) and computed ownership (T8). |
| Auditors | Proof that ownership is computed deterministically from person-confirmed membership facts, and that any owner move is reported and accompanied by a migration act. |

## 3. Context

The entity of interest is the set of eight invariants (T1 to T8) evaluated over the element tree, its contracts and its writer sets at build time. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| The element tree (the levels view) | Inside the box, modules zone | Parent-child paths from level 0 to level 6 used by T1, T2, T3, T4 and T8. |
| Element contracts (the element contract view) | Inside the box, modules zone | Inputs, controls, outputs and mechanisms whose wiring T1 to T4 and T7 constrain. |
| Output types and derivation (the output types view) | Inside the box, modules zone | Source and derived record types whose writer sets and source owners T8 places. |
| Needs and membership (the needs view) | Inside the box, modules zone | Confirmed membership facts and T6 admission checks; unplaced types become needs. |
| Ownership and master records (the ownership view) | Inside the box, store zone | Computed owners and the migration act run when T8 moves an owner. |
| Programs (the programs view) | Inside the box, engine zone | Generated programs checked against settled inputs/outputs, and retirement acts when the last writer ends. |
| Build checks and Lean verifier | Outside, build pipeline | Structural checks and proof verification run before any change installs. |
| People | Outside | Confirmation of membership facts (never hand-picking owners) and final T6 admission calls. |

```mermaid
flowchart LR
  subgraph Outside
    PE[People]
    BLD[Build checks and Lean verifier]
  end
  subgraph Box
    TR[Element tree and contracts]
    ND[Membership facts and needs]
    TH[Theorems T1 to T8]
    OW[Computed owners and migrations]
    PR[Programs and retirements]
  end
  PE -- confirms membership facts and T6 --> ND
  TR -- paths and ICOM arrows --> TH
  ND -- confirmed writers --> TH
  TH -- checked by --> BLD
  TH -- places record types --> OW
  TH -- seals reads and writes --> PR
  TH -- unplaced type raises need --> ND
```

## 4. Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Eight laws that guarantee every element contract fits its parent, never tunnels across siblings, inherits controls, enters cleanly from outside and assigns every record type one computed owner. | None: business goals live in the Decisions view. |
| Function | Structural invariants T1 (Sandbox), T2 (Tunnel), T3 (Coverage), T4 (Controls inherit), T5 (One owner), T7 (Outside), admission rule T6 (Membership), and placement function T8 (Placement). | The element tree and its contracts: `B1:element`. |
| Authority | A person confirms membership facts and makes the final T6 call, but never picks an owner; code computes ownership by T8, and every outside person arrow enters as a signed act through the router (T7). | Membership admission and need workflow: `B5:idea-slot`. |
| Behavior | Pure build-time checks and deterministic placement; an owner move requires a report and migration act before install; retiring the last writer leaves the record type read-only under its last computed owner until retired or rewritten. | Ownership migration route: `B7:route`. Retirement lifecycle: `B15:workflow-run`. |
| Structure | Prefix-ordered element paths from level 0 to level 6, writer sets `W(t)`, lowest common ancestor raised to level 2, split vs shared venture ownership, and derived-type placement over source owners. | The element tree: `B1:element`. |
| Derivation | T5 is a corollary of T8; a derived record type is owned by the lowest common ancestor of its sources' owners, raised to level 2. | None. |
| Effects | None at run time: T1 to T8 are pure build-time laws. Their runtime effect is gating install and requiring an owner-migration act when a computed owner moves. | Owner-migration act (`B7:route`) and retire act (`B15:workflow-run`). |
| Observation | Build-time owner-change reports printing old owner, new owner and the causing membership fact, plus reports of writerless read-only types. | None: build output and pull-request review carry the report. |

## 5. White box

How the theorems meet each face, one row per aspect. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Eight named laws enforced before install so no broken contract or ambiguous owner enters a venture. Binding: [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean). |
| Function | T1 to T3 level 2 fit and program read/write checks run in code today; T8 lowest-common-ancestor placement is proved in Lean 4. Binding: [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts) and [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts). |
| Authority | T6 delegates veto to a judge and final admission to a person; T7 requires signed acts through the router for person arrows; T8 forbids manual owner selection. Binding: [the needs view](../B5-needs-amendments-and-the-membership-test/README.md). |
| Behavior | T8 is a pure function with no state and no loop; owner changes trigger the migration protocol in B7 and last-writer retirement triggers the retire protocol in B15. Binding: [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla) and [Retire](../B15-programs/models/retire/Retire.tla). |
| Structure | Paths are lists of tree nodes; `Pre` is list prefix; `lcp2` computes the longest common prefix of two paths; `owner` folds `lcp2` over the writer list. Binding: [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean). |
| Derivation | Derived record types compute ownership as the lowest common ancestor of source record types' owners, raised to level 2. Binding: [the output types view](../B4-output-types-and-derivation/README.md). |
| Effects | Build checks refuse install on fit failures or unmigrated owner moves. Binding: [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts). |
| Observation | Owner-change and writerless-type build reports (open work; see [Owner changes are reported and migrated](#owner-changes-are-reported-and-migrated-r4)). Binding: none: build-time reports are emitted by the build pipeline and this view adds no runtime trace. |

### The theorems

- **T1 Sandbox.** Every arrow joins two boxes of one diagram, or a box and its parent's boundary. No edge joins boxes that are not siblings.
- **T2 Tunnel.** A connection from box a to box b in different parents is a chain: up from a through each boundary to the lowest common ancestor, then down to b, with a matching boundary arrow at every level crossed.
- **T3 Coverage, by structural induction.** A box's outputs are the child outputs that cross its boundary. Every child input comes from a sibling's output, from the parent's boundary, or, at level 0 only, from outside. Proved for leaves, it holds for the tree.
- **T4 Controls inherit.** A child carries every control of its parent; it may add or tighten, never drop or loosen.
- **T5 One owner.** Each record type has at most one owner, and exactly one once something writes it: the element T8 places it in (the venture, a function or a process group, never below level 2); any step under the owner may write it, and no other element may. T5 is a corollary of T8: the owner is computed, never declared.
- **T6 Membership.** A child is admitted only when `belongs(child, parent)` holds ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
- **T7 Outside.** Every arrow from outside enters at the level 0 boundary; an arrow from a person is a signed act through the router. Signing is a mechanism outside the box, and the signed document lives inside it.
- **T8 Placement.** The owner of a record type is the lowest common ancestor of the elements that write it (reads never count), never below level 2. Stated and proved below.

T1 to T5 are structural: a generator writes the tree as Lean cases and `lake build` checks them, the way `Subphases.lean` and `ElementCases.lean` work today. T6 is an admission rule, not a structural theorem: its fourth criterion is a judge's answer and a person makes the final call ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). T8 is proved in Lean (below). No theorem here adds a lifecycle, so none needs a TLA+ model.

Consequence: [check-record-placement.ts](../../../packages/naive/src/checks/check-record-placement.ts) recomputes each record type's owner from its declared writers and fails when the `function` field of `data-model.json` contradicts it. A type with no declared writer, and a declaration above its known writers, are listed in [record-placement.json](../../../packages/naive/src/checks/record-placement.json). No type joins the lists: it leaves them, or moves from the first to the second when it gains its first writers. `owner_monotone` is why a declaration above the known writers is unproved and not refuted: a writer declared later can only move the owner up.

### T8 Placement, stated

Every element has a path from the root: venture, function, process group, process, activity, task, step. An element is an ancestor of another when its path is a prefix of the other's.

Let W(t) be the elements that **write** record type t. A write is a step's declared write, grounded in membership: the APQC activity whose definition produces t, with the record type plus writes edge as the key (decided 01:20Z). A read never counts.

**T8 Placement.** The owner of t is the lowest common ancestor of W(t), raised to its level 2 ancestor when it lies below level 2. `Placement.lean` proves the lowest common ancestor part, and that the raised owner still contains every writer and is never below level 2.

- If the owner lies inside one function, t belongs to that function. Every writer is inside the owner's subtree (the sandbox holds), and no lower element contains them all.
- If two writers sit under different functions, the owner is the venture. Then one of two things is true:
  - **Split.** A field of the record (the discriminator) sends each instance to writers of one function. Then t is several record types, one per value, and each is owned inside one function. One lifecycle (node kind) may still serve them all; ownership is per record type.
  - **Shared.** No such field exists, because one instance is written by more than one function. The venture owns t. A handoff is the example (decided 05:39Z).
- If nothing writes t, it has no owner. A type with no producer cannot be placed, which is the coverage gap seen from the other side.
- **Derived types.** Only the Naive platform's projector writes a derived record type, so W(t) says nothing about where it belongs. A derived type is owned by the lowest common ancestor of the owners of its sources, raised to level 2 the same way. This is a definition, not part of `Placement.lean`. Example: the constraint register reads constraints owned by Finance, Risk and Compliance and others, so the venture owns it ([B6](../B6-decisions/README.md)).

A person never picks an owner. A person confirms membership facts (this activity produces this record), the model drafts them and code computes the owner (01:20Z rule: the model drafts, the person confirms, code decides).

### T8 proof

[Placement.lean](../../../packages/naive/lean/Naive/Placement.lean), core Lean, no Mathlib, built by `lake build`. It proves:

| Theorem | Says |
|---|---|
| `owner_contains` | every writer lies inside the owner's subtree |
| `owner_lowest` | any element that contains every writer contains the owner |
| `owner_unique` | the owner depends only on the writer set, not on order or on how it is computed |
| `no_writer_no_owner` | nothing writes t, so t has no owner |
| `owned_by_function` | all writers under function f, so the owner is inside f |
| `venture_when_two_functions` | writers under two functions, so the owner is inside no function |
| `split` | a discriminator that sends each value to one function makes each subtype owned inside that function |
| `owner_monotone` | adding writers keeps the owner or moves it up, never sideways |
| `lifted_contains` | the owner raised to the process group still contains every writer |
| `lifted_level` | the raised owner is at the process group or above |
| `lifted_same` | the raise changes nothing when the owner is already at the process group or above |
| `lifted_some_iff` | a record type has an owner exactly when it has a writer |

Placement is a pure function with no state and no loop, so it has no TLC model. The state questions belong to deriving instead of reading ([B4](../B4-output-types-and-derivation/README.md)).

`Placement.lean` is in Naive's own Lean library, so `lake build` checks it on every pull request that changes a Lean file.

The code the check runs is [record-placement.ts](../../../packages/naive/src/records/record-placement.ts), which mirrors `lcp2`, `owner` and `lifted`. [record-placement-cases.ts](../../../packages/naive/src/checks/record-placement-cases.ts) runs every edge case and every written record type through it and writes each answer as an `example` in [RecordPlacementCases.lean](../../../packages/naive/lean/Naive/Generated/RecordPlacementCases.lean), the way `GraphCases.lean` is written, so `lake build` fails when the code and the definitions the theorems are about disagree.

Not built (owner F-master): the check does not place a derived record type from its sources' owners.

### Owner changes are reported and migrated (R4)

T8 is a pure function of the writer set, so an amendment that adds or removes a writer can move an owner. Placement is still computed, never chosen, but its inputs are membership facts a person confirmed, and a wrong confirmed fact would move an owner silently. Two build rules close that:

1. **Reported.** A build that changes any record type's computed owner prints the old owner, the new owner and the membership fact that caused it, and the pull request lists it for review.
2. **Migrated.** The same pull request ships a migration, and the build check refuses an owner change without one. The migration runs in each business as one act that moves the stored sections, held drafts and open requests ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)).

Built or not: the owner report and the refusal without a migration are not built.

### Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. When the last writer of a record type is retired, T8 gives the type no new owner. The type keeps its last computed owner, read-only, until a person's amendment retires it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) or a new writer appears, and the build reports each such type.

## 6. Relationships

| View | Relationship |
|---|---|
| The levels view | Provides the level 0 to level 6 tree paths over which T1 to T5 and T8 are defined. |
| The element contract view | Supplies the ICOM arrows and contracts that T1 to T4 and T7 constrain. |
| The output types view | Supplies source and derived record types placed by T8 and checked by T3. |
| The needs view | Runs T6 membership admission and receives unplaced record types as needs. |
| The decisions view | Supplies the constraint register example of derived-type venture ownership. |
| The ownership view | Receives computed owners from T8 and executes the owner-migration act when an owner moves. |
| The programs view | Checked by T1 to T3 via `check-programs`, and runs retirement when a record type's last writer ends. |
| The Effect binding of element modules | Realizes T1 to T3 checks and T8 placement against the Effect codebase. |

## 7. Runtime view

Scenario: a person confirms a new membership fact that adds a writer in a second function for an existing record type, moving its T8 owner from one function to the venture. This walks the build-time placement recomputation and the owner-migration handoff to [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla).

```mermaid
sequenceDiagram
  participant PE as Person
  participant ND as Need and membership (B5)
  participant BL as Build check (T8 placement)
  participant PR as Pull request review
  participant OM as OwnerMigration act (B7)
  PE->>ND: confirm membership fact (function 2 writes record type t)
  ND->>BL: recompute W(t) and lcp2 over writer paths
  BL-->>BL: owner moves from function 1 to venture (level 0)
  BL->>PR: print old owner, new owner, causing membership fact
  alt No migration shipped
    BL-->>PR: refuse install (owner change without migration)
  else Migration shipped
    PE->>PR: review owner move and approve
    PR->>OM: install and run one migration act per business
    OM-->>OM: move stored sections, held drafts and open requests
  end
```

| Step | Where it runs | Node and state | Reads and writes |
|---|---|---|---|
| Confirm membership | The door, a person's act | need, accepted | writes confirmed membership fact |
| Recompute T8 | Build pipeline | element tree, static | reads writer sets `W(t)`, computes `owner(W(t))` |
| Report and gate | Build pipeline | pull request, checked | emits owner-change report; refuses if migration missing |
| Migrate owner | Each business's door | route and stored records, migrated | one act moves sections, held drafts and open requests |

Person decisions: confirming the membership fact (never picking the owner directly), and reviewing the pull request that ships the migration. Failure path: if the pull request omits the migration act, the build refuses install so stored sections and held drafts are never orphaned under the old owner. A second boundary case: when the last writer is retired, `W(t)` becomes empty, T8 returns no new owner, and the type stays read-only under its last computed owner until a person retires it via [Retire](../B15-programs/models/retire/Retire.tla).

## 8. Models

| Model | What it checks | Result |
|---|---|---|
| [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) | Twelve theorems for T8 placement: the seven of the lowest common ancestor (`owner_contains`, `owner_lowest`, `owner_unique`, `no_writer_no_owner`, `owned_by_function`, `venture_when_two_functions`, `split`), `owner_monotone`, and four on the raise to level 2 | built by `lake build` (core Lean, no Mathlib) |
| [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla) | An owner move migrates stored sections, held drafts and open requests as one act without loss | as its README says |
| [Need](../B5-needs-amendments-and-the-membership-test/models/need/Need.tla) | T6 admission rechecks writers before accepting an amendment | as its README says |
| [Retire](../B15-programs/models/retire/Retire.tla) | Retiring the last writer leaves a record type read-only until retired or rewritten | as its README says |

## 9. Quality

| Quality | Target | Measured by |
|---|---|---|
| Soundness | T8 placement holds for every finite writer set without relying on writer order. | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) (proved in Lean 4). |
| Boundary sealing | Every level 2 ICOM fits inside level 1 and every program reads/writes only its process's settled inputs/outputs. | [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts) and [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts) (built). |
| Safe ownership moves | Zero silent owner moves; every move is reported and refused without a migration act. | Owner-change report and migration gate (open work; see Open work). |
| Determinism | Recomputing ownership from the merged tree always yields the same owner regardless of check order. | `owner_unique` in [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean). |

## 10. Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): this is a metamodel view of the master design.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition stage.
- [IDEF0](ref:idef0): hierarchical box-and-arrow decomposition that T1 to T4 seal.
- [TLA+](ref:tla-plus): statechart models for owner migration, need admission and retirement.
- [arc42](ref:arc42): section 6 structure for the runtime view.

## 11. Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| T8 Placement (2026-12-15 01:20Z) | A person confirms membership facts, a model drafts them, and code computes the record type's owner as the lowest common ancestor of its writers, raised to level 2. | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) |
| Shared venture handoff (2026-12-15 05:39Z) | When two functions write one instance with no discriminating split field, the venture owns the record type. | `venture_when_two_functions` and `split` in [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) |
| Derived-type ownership (2026-12-15 13:45Z) | A derived record type is owned by the lowest common ancestor of the owners of its sources, raised to level 2. | build placement check (open work) |
| EE-337 | Every PCF element is an Element in code, checked for level 2 fit inside level 1. | [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts) |
| EE-340 | Every level 3 process has one program whose reads and writes stay inside its settled inputs and outputs. | [check-programs.ts](../../../packages/naive/src/checks/check-programs.ts) |

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | an owner change is reported and ships a migration act ([Owner changes are reported and migrated](#owner-changes-are-reported-and-migrated-r4), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)) |
| 2 | answered | [T8 placement](#t8-placement-stated), its `Consequence` line: `data-model.json`'s `function` field is a cached result of T8 that a check recomputes; the structural cases are regenerated from the tree on each build (paragraph after the theorem list). |
| 3 | answered | [the theorems](#the-theorems), paragraph after the list (a generator writes the tree as Lean cases and `lake build` checks them); placement is a pure function with no loop (T8 proof, last paragraph). |
| 4 | answered | T8 bullet "If nothing writes t, it has no owner" and `no_writer_no_owner`; the gap becomes a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). |
| 5 | not applicable | The theorems are pure checks run at build; the one person call (T6's final admission) waits inside the need procedure, where [B5](../B5-needs-amendments-and-the-membership-test/README.md) row 5 records it. |
| 6 | answered | `owner_unique` ([T8 proof](#t8-proof): the owner depends only on the writer set, not on order or how it is computed). |
| 7 | answered | a placement change is reported with the membership fact that caused it, for a person to review ([Owner changes are reported and migrated](#owner-changes-are-reported-and-migrated-r4)); proofs for T1 to T7 are owed by the master build (header) |
| 8 | not applicable | The checks run at build time with no model or person call; their cost is build time over a finite tree. |
| 9 | not applicable | The theorems constrain arrows and owners; nothing they compute leaves the box (T7 governs only what enters). |
| 10 | answered | Placement is a pure function of the merged tree (`owner_unique`), so two changes are placed again on the tree they produce together; [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 5 (acceptance rechecks writers first, model [Need](../B5-needs-amendments-and-the-membership-test/models/need/Need.tla)). |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | T8, last paragraph ("A person never picks an owner": the model drafts membership facts, the person confirms, code computes); T6 (the judge may only veto, a person makes the final call, [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 4). |

## 13. Open work

- Generate placement cases for the real tree the way `GraphCases.lean` is written, and compute every record type's owner in a build check (owner F-master).
- Place derived record types in the record placement check from their sources' owners, and declare the writers of every record type listed in `record-placement.json` as settled outputs of their elements (owner F-master).
- Build the owner-change report (old owner, new owner, causing membership fact), the build refusal when a migration is missing, and the writerless read-only type report (owner F-master).
- Generate Lean structural proof cases for T1 to T5 and T7 from the element tree (owner F-master).

## Folded out of this view

- Torian's yes 2026-12-15 13:45Z (pstack review choice 7): a derived record type is owned by the lowest common ancestor of its sources' owners.
- pstack review 2026-12-15: T5 says at most one owner (no writer, no owner); T8 states the raise to level 2 as a definition, since `Placement.lean` proves only the lowest common ancestor (all 7 theorems rerun clean on Lean 4.34.1); T6 is an admission rule, not a structural theorem.
- T5's amendment history ("Was: each record type is the output of exactly one step"; 13:28Z amendment) and section 12 section 6 are folded into one T5 statement.
- T8 appears once, in order, instead of twice (section 1 and section 12).
- The 05:49Z correction on signing is folded into T7.
- The element path in T8 gains "task" (level 5), per section 24 (confirmed by Torian 04:18Z: section 12 predates task as its own level).
- Section 12 section 5 (T8 applied to contract, survey and service-level; Legal under function 12) is an application to the model, not metamodel: it moves to [C1](../C1-the-venture-and-the-13-functions/README.md) and C2.12 in their fold. E2 and E3 were settled as splits (section 13, reopened, no objection), so the table's "earlier decision" column is history.
- Section 12 section 8 open questions are closed: Q1 by the E2 and E3 splits, Q2 by section 13 ([B4](../B4-output-types-and-derivation/README.md)).
- The header's verification method was "proof sketch; no Lean"; Placement.lean exists, so it now says T8 is proved in Lean and T1 to T7 are not.
