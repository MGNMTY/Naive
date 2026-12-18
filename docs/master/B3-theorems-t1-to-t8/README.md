# B3 Theorems T1 to T8

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | proof (Lean) for T8; T1 to T7 proof plan, not written |
| Evidence | models/placement/Placement.lean, models/owner-migration |
| Encoded as schema | no |
| Implemented | no |
| Sources | 1 6. Rules, stated as theorems to prove; 12 1. The theorem; 12 2. Proof; 12 6. Section 1 amendment; 12 5. What T8 changes in earlier decisions; 12 8. Open questions |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## The theorems

- **T1 Sandbox.** Every arrow joins two boxes of one diagram, or a box and its parent's boundary. No edge joins boxes that are not siblings.
- **T2 Tunnel.** A connection from box a to box b in different parents is a chain: up from a through each boundary to the lowest common ancestor, then down to b, with a matching boundary arrow at every level crossed.
- **T3 Coverage, by structural induction.** A box's outputs are the child outputs that cross its boundary. Every child input comes from a sibling's output, from the parent's boundary, or, at level 0 only, from outside. Proved for leaves, it holds for the tree.
- **T4 Controls inherit.** A child carries every control of its parent; it may add or tighten, never drop or loosen.
- **T5 One owner.** Each record type has at most one owner, and exactly one once something writes it: the element T8 places it in (the venture, a function or a process group, never below level 2); any step under the owner may write it, and no other element may. T5 is a corollary of T8: the owner is computed, never declared.
- **T6 Membership.** A child is admitted only when `belongs(child, parent)` holds ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
- **T7 Outside.** Every arrow from outside enters at the level 0 boundary; an arrow from a person is a signed act through the router. Signing is a mechanism outside the box, and the signed document lives inside it.
- **T8 Placement.** The owner of a record type is the lowest common ancestor of the elements that write it (reads never count), never below level 2. Stated and proved below.

T1 to T5 are structural: a generator writes the tree as Lean cases and `lake build` checks them, the way `Subphases.lean` and `ElementCases.lean` work today. T6 is an admission rule, not a structural theorem: its fourth criterion is a judge's answer and a person makes the final call ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). T8 is proved in Lean (below). No theorem here adds a lifecycle, so none needs a TLA+ model.

Consequence (not built): `data-model.json`'s `function` field becomes a cached result of T8 that a check recomputes.

### T8 Placement, stated

Every element has a path from the root: venture, function, process group, process, activity, task, step. An element is an ancestor of another when its path is a prefix of the other's.

Let W(t) be the elements that **write** record type t. A write is a step's declared write, grounded in membership: the APQC activity whose definition produces t, with the record type plus writes edge as the key (decided 01:20Z). A read never counts.

**T8 Placement.** The owner of t is the lowest common ancestor of W(t), raised to its level 2 ancestor when it lies below level 2. `Placement.lean` proves the lowest common ancestor part. The raise is a definition, so it needs no proof.

- If the owner lies inside one function, t belongs to that function. Every writer is inside the owner's subtree (the sandbox holds), and no lower element contains them all.
- If two writers sit under different functions, the owner is the venture. Then one of two things is true:
  - **Split.** A field of the record (the discriminator) sends each instance to writers of one function. Then t is several record types, one per value, and each is owned inside one function. One lifecycle (node kind) may still serve them all; ownership is per record type.
  - **Shared.** No such field exists, because one instance is written by more than one function. The venture owns t. A handoff is the example (decided 05:39Z).
- If nothing writes t, it has no owner. A type with no producer cannot be placed, which is the coverage gap of sections 7 to 11 seen from the other side.
- **Derived types.** Only the Naive platform's projector writes a derived record type, so W(t) says nothing about where it belongs. A derived type is owned by the lowest common ancestor of the owners of its sources, raised to level 2 the same way. This is a definition, not part of `Placement.lean`. Example: the constraint register reads constraints owned by Finance, Risk and Compliance and others, so the venture owns it ([B6](../B6-decisions/README.md)).

A person never picks an owner. A person confirms membership facts (this activity produces this record), the model drafts them and code computes the owner (01:20Z rule: the model drafts, the person confirms, code decides).

### T8 proof

[models/placement/Placement.lean](models/placement/Placement.lean), core Lean 4.36, no Mathlib, checks with no errors. It proves:

| Theorem | Says |
|---|---|
| `owner_contains` | every writer lies inside the owner's subtree |
| `owner_lowest` | any element that contains every writer contains the owner |
| `owner_unique` | the owner depends only on the writer set, not on order or on how it is computed |
| `no_writer_no_owner` | nothing writes t, so t has no owner |
| `owned_by_function` | all writers under function f, so the owner is inside f |
| `venture_when_two_functions` | writers under two functions, so the owner is inside no function |
| `split` | a discriminator that sends each value to one function makes each subtype owned inside that function |

Placement is a pure function with no state and no loop, so it has no TLC model. The state questions belong to deriving instead of reading ([B4](../B4-output-types-and-derivation/README.md)).

Not built (owner F-master): `Placement.lean` in Naive's own Lean library, the one `lake build` checks, with a generator that writes the real tree's placement cases as `example`s the way `GraphCases.lean` is written.

### Owner changes are reported and migrated (R4)

T8 is a pure function of the writer set, so an amendment that adds or removes a writer can move an owner. Placement is still computed, never chosen, but its inputs are membership facts a person confirmed, and a wrong confirmed fact would move an owner silently. Two build rules close that:

1. **Reported.** A build that changes any record type's computed owner prints the old owner, the new owner and the membership fact that caused it, and the pull request lists it for review.
2. **Migrated.** The same pull request ships a migration, and the build check refuses an owner change without one. The migration runs in each business as one act that moves the stored sections, held drafts and open requests ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)).

Built or not: the owner report and the refusal without a migration are not built.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. When the last writer of a record type is retired, T8 gives the type no new owner. The type keeps its last computed owner, read-only, until a person's amendment retires it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) or a new writer appears, and the build reports each such type.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | an owner change is reported and ships a migration act ([Owner changes are reported and migrated](#owner-changes-are-reported-and-migrated-r4), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)) |
| 2 | answered | [T8 placement](#t8-placement-stated), its `Consequence (not built)` line: `data-model.json`'s `function` field is a cached result of T8 that a check recomputes; the structural cases are regenerated from the tree on each build (paragraph after the theorem list). |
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
