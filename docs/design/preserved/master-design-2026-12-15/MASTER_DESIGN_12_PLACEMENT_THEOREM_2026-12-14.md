# Master design, section 12: the placement theorem (T8)

> MOVED 2026-12-15: this section's pieces now live in [B3](views/B3-theorems-t1-to-t8.md), [assessments](outside-the-design/assessments.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Asked by Torian (06:02Z): where a record belongs must be provable, so no one is asked to place a record.

## 1. The theorem

Every element has a path from the root: venture, function, process group, process, activity, step. An element is an ancestor of another when its path is a prefix of the other's.

Let W(t) be the elements that **write** record type t. A write is a step's declared write, grounded in membership: the APQC activity whose definition produces t, with the record type plus writes edge as the key (decided 01:20Z). A read never counts.

**T8 Placement.** The owner of t is the lowest common ancestor of W(t).

- If the owner lies inside one function, t belongs to that function. Every writer is inside the owner's subtree (the sandbox holds), and no lower element contains them all.
- If two writers sit under different functions, the owner is the venture. Then one of two things is true:
  - **Split.** A field of the record (the discriminator) sends each instance to writers of one function. Then t is several record types, one per value, and each is owned inside one function. One lifecycle (node kind) may still serve them all; ownership is per record type.
  - **Shared.** No such field exists, because one instance is written by more than one function. The venture owns t. A handoff is the example (decided 05:39Z).
- If nothing writes t, it has no owner. A type with no producer cannot be placed, which is the coverage gap of sections 7 to 11 seen from the other side.

A person never picks an owner. A person confirms membership facts (this activity produces this record), the model drafts them and code computes the owner (01:20Z rule: the model drafts, the person confirms, code decides).

## 2. Proof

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

Placement is a pure function with no state and no loop, so it has no TLC model. The state questions belong to section 13 (deriving instead of reading).

## 3. Run over Naive today

[contracts/placement.ts](contracts/placement.ts) computes W(t) from every step's declared writes at naive main `c45ceaf` ([contracts/placement.json](contracts/placement.json)).

| Result | Record types (231 venture-level types) |
|---|---|
| Proved, and the owner matches the data model | 42 |
| Owner differs from the data model | 0 |
| Venture | 2: decision-record (shared, every function), handoff (shared) |
| No writer, so no owner | 187 |

So 187 of 231 types are placed today only by a line in `data-model.json` that nothing proves.

## 4. Run over the target contracts

[contracts/placement-target.ts](contracts/placement-target.ts) reads the target tables of sections 7 to 11 ([contracts/placement-target.json](contracts/placement-target.json)). Of the 129 types those tables bind, 115 are proved in the function the data model names. A manual check of the rest found that most are rows the parser misread (rows marked "boundary output", where the function writes only a handoff). After that check, two results stand:

- **relationship** is written by Marketing and sales (customers, sales partners) and External relationships (investors, lenders, press). Split by role. This matches the decision of 01:41Z that a port function serves each role. One relationship kind, one record type per role, each owned by its port function.
- **handoff** is shared, so the venture owns it. Same as decided.

## 5. What T8 changes in earlier decisions

The run in section 4 used the target tables as written. Membership comes from APQC's own activity wording, and three places produce a record in more than one function:

| Record | Writers by APQC wording | T8 result | Earlier decision |
|---|---|---|---|
| contract | 4.2.3 "develop/maintain contracts" (suppliers), 7.2.4 new hire (employment), sales agreements under 3.x, financing under 9.7 | split by counterparty role: supply agreement (Supply chain), customer agreement (Marketing and sales), employment agreement (Human capital); loans and SAFEs already Finance's financial-instrument. 12.4.9 "negotiate and document" compiles and does not write | E4 card withdrawn; Torian 05:45Z to 06:02Z: contracts belong with their function, signed copy inside the box |
| survey | 6.5.x customer satisfaction, 7.8.2 "conduct employee engagement surveys" | split by audience: customer survey (Customer service), employee survey (Human capital) | E3 decided Customer service owns one kind; reopened |
| service-level | 5.1.1 and 5.3.4 delivered services, 6.1.5 "establish target service level for each customer segment", 8.1.5 "develop and manage IT service levels" | split by service: Service delivery, Customer service, IT | E2 decided one record owned by Service delivery; reopened |

E1 (handoff, activity to the venture) passes T8. E5 (product registration has no type) is the no-writer case.

**Legal under function 12.** By T8 nothing in 12.4 writes: contracts split as above, `legal-matter` is written by 11.3.4 "investigate legal aspects" (Risk and compliance), `ip-asset` by Products, `board-meeting` by the venture's governance. Function 12 compiles all of them for outside readers.

## 6. Section 1 amendment

T8 joins T1 to T7. T5 (one owner per record type) becomes a corollary: the owner is computed, never declared. `data-model.json`'s `function` field becomes a cached result of T8 that a check recomputes.

## 7. Checks (not built)

- `check-placement`: computes T8 from the declared writes and fails on a type whose `function` disagrees, on a venture type with no discriminator and no shared reason, and on an owned type with no writer (shrink-only list, which starts at 187).
- Lean: `Placement.lean` moves into `packages/naive/lean/Naive/` and a generator writes the real tree's cases as `example`s, as `GraphCases.lean` does.

## 8. Open questions

1. Reopen E2 and E3 as splits (by service, by audience)? Recommendation: yes, the theorem decides it.
2. Deriving instead of reading (Torian 06:05Z): section 13, discussion first.
