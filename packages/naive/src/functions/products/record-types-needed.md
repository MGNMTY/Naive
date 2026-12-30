# The record type Products needed

Up: [products](./README.md)

Torian agreed this page on 2026-12-26 (`cmsg_01TRojivaFzywKqAKrsycdv8UTuWxUcDJ6F7fvcx6xFwAA`), and the one type it specifies is built: `warranty-claim-code`, defined in [`record-types.json`](./record-types.json).
The page keeps what was measured before it, how the drafts were vetted and why each shape is as it is.
The specification it was built from is the build record [`products-record-types`](../../../../../docs/master/builds/products-record-types.json), the frozen specification [`needed-record-types-products.ts`](../../checks/needed-record-types-products.ts) and its acceptance test [`needed-record-types-products-test.ts`](../../checks/needed-record-types-products-test.ts).

## What was measured

Products' register, [`document-contents.json`](./document-contents.json), as `node packages/naive/src/checks/check-document-contents.ts` read it on 2026-12-26 before the type was built: 66 rows, 467 contents, 67 held, 34 partly held and 366 absent.
With it built it reads 68 held, 34 partly held and 365 absent, and every content names a holder.

| Kind of gap | Count | What closes it |
|---|---|---|
| A content no existing type can hold (the holder is null) | 1, in 2.3.4.2 | A new record type. This page and its build record. |
| A content a Products record would hold with one more field | 28, all in this register | A field on an existing type. A later build, counted at the end of this page. |
| An activity or process that writes no record at all | 31 rows with 216 contents | 215 of the 216 name an existing type as their holder, 11 of them a Products type. They lack a write, and only the one in 2.3.4.2 lacks a type. |

The third row is the largest finding. The 31 silent activities do not wait for new record types: 174 of their contents are held by a type that exists today and the activity does not write, and 41 need one more field on such a type.

## The rule the drafts are held to

A record is a fact the business asserts.
It is not a document, not a section or component of a document, and not a computation: a figure worked out from other records is computed on read and has no type.
Each type has one class (EE-184): `master`, a lasting fact kept as one current record with dated versions; `transactional`, one event that is never updated and is corrected only by a later event; `reference`, a list other records are read against.

## The drafts of December 23, vetted

On December 23 Products drafted five record types on the branch `claude/functions-base`, which never reached main.
Four of them would give a silent activity a record, and are below.
The fifth, `feature-map`, belonged to an activity that branch added, reading a product from its repository; no row of the register asks for it, so it is not vetted here.
"Bears on" counts the register's unheld contents the draft's own fields would hold.

| Drafted type | Class in the draft | Bears on | Passes the rule | What the draft lacks that the register asks for | Existing type it overlaps |
|---|---|---|---|---|---|
| `warranty-policy` | master | 11 contents in 4 silent activities: 2.3.4.1 (5), 2.3.4.2 (3, one of them the null holder), 2.3.1.5 (2), 2.3.4.4 (1) | Yes. What the business promises when a product fails is a claim it makes, kept in versions. One part of it is in the wrong class: its `claim_codes` is a list claims are read against, kept inside a master record. | Trouble codes (its `kind` is fault or repair only), what a repairer is paid on an accepted claim and how soon, and what a claim must state. | `policy` of Risk and Compliance, the register's holder for 6 of the 11 with three fields to add, `support-policy` of Customer Service for 2, and `forecast` and `product` for 1 each. A real choice, listed below. |
| `own-technology` | master | 6 contents in 1 silent activity, 2.2.1.2 | Yes. That the business made a technology, and how far it has come, is a lasting claim. | The money and people committed, and why it is built and not bought. | `product-capability`, `bet`, `strategic-initiative` and `ip-asset`, which the register names for all 6 and which exist. The shared draft `technology-assessment` covers a technology somebody else made. A real choice, listed below. |
| `work-item` | transactional | 15 contents in 2 silent activities: 2.3.1.1 (7) and 2.3.1.9 (8) | Yes as a fact, no as an event. Work that is assigned, done and given a result is updated, so it is not one event. | The team with their roles and hours, which the register asks of `project`. | `project` of Capabilities for 8 of the 15, `pre-registration` for the question, the criteria and the results of a prototype, `risk`, and `handoff` of Service Delivery as the unit of agreed work. Reuse. |
| `product-design` | master | 7 contents in 1 silent activity, 2.3.1.8 | No. It is the design description itself, a document. Each of its sections is held by a record that exists: `product`, `target-architecture`, `bill-of-materials`, `artifact`, `decision-record`, `requirement`, and `risk` for its hazards. | The interfaces between the parts, which the register asks of `target-architecture`. | The seven types named. |

Of the four: three pass the rule, and each of the three overlaps an existing type, so two were a choice for the owner and one is plain reuse.
One fails as a document.
One draft, `warranty-policy`, holds part of the content with a null holder, inside a record of the wrong class and without trouble codes.

## The type the register needs that no draft of Products' covers

This is the one type the build record specifies.

| Type | Class | Writer | Register content it holds | Fields the note names | Not stored |
|---|---|---|---|---|---|
| `warranty-claim-code` | reference: one code a warranty claim is sorted by, one record for each code | 2.3.4.2 Create and manage warranty rules/claim codes for products | 1 in 2.3.4.2: the coverage list, and the fault, repair and trouble codes with the repair time allowed for each | `code`, `kind` (fault, repair or trouble), `means`, `cover` (the cover it falls under, or none), `repair_minutes` | Nothing. |

```mermaid
flowchart LR
  A["2.3.4.2 Create and manage warranty rules/claim codes for products"] -->|writes| T["warranty-claim-code (reference)"]
  T -->|holds| C["the coverage list and the fault, repair and trouble codes with the repair time allowed"]
  S["support-case, when a claim is made"] -.->|is read against| T
```

## The shape of each field

A type whose fields are there by name and take anything is not the type specified.
So the specification says, for each field, what it takes and whether a record must carry it.
It also gives records that are right and records that are wrong, and a built type must take the first and refuse the second.
The register's note names the fields and says nothing of their shapes, so each shape below is the plain reading, decided here and agreed with the rest of this page.

| Field | What it takes | A record must carry it |
|---|---|---|
| `code` | Words: the code as a claim writes it, such as R-204 | Yes |
| `kind` | One of `fault`, `repair`, `trouble` | Yes |
| `means` | Words | Yes |
| `cover` | Words naming the cover it falls under | No: a code under no cover leaves it out |
| `repair_minutes` | A whole number of minutes from nothing up | No: a code with no repair, such as a fault, leaves it out |

The record is closed, as the repository's schemas are: a field nobody specified is refused.
`cover` is words and not a reference until `warranty-policy` exists, which is the second choice below.

The one content with a null holder is held.

## Needed early from a draft Products does not own

- `relationship`, the one relationship kind the External Relationships view decides, with `partner` folding into it. Products' register names `partner` as holder for 2 contents, in 2.3.4.4 and 2.3.4.5.
- `technology-assessment`, shared, for 2.2.1.1 Identify new technologies, whose maturity grade the register asks of `research-synthesis` today.
- `technical-document`, shared, which comes near the routing sheet of 2.1.4.3 and the process specification of 2.1.4.8. The register gives both to `process` of Capabilities.

## Fields on types Products already owns

Not part of this specification. The register names a Products type as the holder of 28 contents that need one more field.

| Type | Contents | Activities |
|---|---|---|
| `product` | 12 | 2.1.1.1, 2.1.1.2, 2.1.1.4, 2.1.2.3, 2.1.4.4, 2.1.4.6, 2.3.1.3, 2.3.1.6, 2.3.4.4 |
| `product-capability` | 12 | 2.2.1.3, 2.2.2.1, 2.2.2.2, 2.2.2.5, 2.3.1.2, 2.3.1.12, 2.3.2.3, 2.3.2.4 |
| `version-scope` | 3 | 2.1.1.5, 2.1.2.2 |
| `bug` | 1 | 2.3.1.11 |

Products' register also names a Strategy type as the holder of 9 such contents, counted in [Strategy's page](../strategy/record-types-needed.md).

## What was agreed on each choice

Torian took the recommendation of each choice that has one. Choice 1 is built here, and choice 3 needs no build.
Choice 2 is agreed and is a build of its own, once the Risk and Compliance thread is told. Choice 4 has no recommendation here and stays open.

1. **How the claim codes are kept.** (a) `warranty-claim-code`, a reference record, one for each code, so a claim names a code that a check can resolve. (b) One reference record holding the whole list. (c) The draft: a `claim_codes` list inside a warranty policy. Recommended: (a). A list claims are read against is reference data, and one record for each code lets a code be added or retired without a new version of the promise to customers.
2. **Where the warranty's terms live.** (a) `policy` of Risk and Compliance with a warranty topic and three more fields, which is the register's answer today. (b) The drafted `warranty-policy`, owned by Products, without its `claim_codes`. Recommended: (b), told to the Risk and Compliance thread before anything is built. A written warranty has parts a rule set does not: who may claim, when cover starts, how long it lasts and the remedy, each read by `support-case` when a claim comes in. 11 contents in 4 activities ask for them. It is not specified here because the register names an existing holder, and reuse is the rule until the owner says otherwise.
3. **`own-technology`.** (a) Reuse `product-capability`, `bet`, `strategic-initiative` and `ip-asset`, as the register says. (b) The drafted master record. Recommended: (a) for now. All 6 contents of 2.2.1.2 have a holder that exists, and the draft's own additions, a readiness level and its trials, are asked for by no content of the register yet.
4. **What a silent activity writes.** 31 activities write nothing, and 215 of their 216 contents already have a holder. Which existing type each one writes is the specification of part A of the phase 4 brief, not this one. It is the larger piece of work.
