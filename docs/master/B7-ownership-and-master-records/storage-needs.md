# B7 Ownership and master records: what a record type needs from storage

Up: [B7 Ownership and master records](README.md)

State: design. Nothing on this page is built. Torian raised it on 2026-12-21 and agreed the shape the same day ([EE-486](../../decisions/EE-486.json)).

This page adds one declaration to a record type, one to a store, and one computed answer: whether a box can hold a record type. It adds no stored fact about a box.

## 1. The defect it closes

A record type states its data category and its paths. [Where a record lives](README.md#42-where-a-record-lives-one-master-record-per-process-group) follows from the category: a section of a master record, or one file per instance. Nothing states how many records a type expects, which other types it must change together with, or what it must be found by. Nothing compares that with what a box's store can do. So a business kept as a folder of files can be handed invoices and journal entries, and no code says that a folder cannot keep them right.

Measured on main on 2026-12-21: 279 record type modules, of which 103 are master, 98 transactional, 16 reference, 8 derived and 54 state no category. None states a storage need.

## 2. What a record type needs

A record type has six needs. Three are declared in its module, because only its author knows them. Three are computed, because the code already holds the facts.

| Need | Values | Where it comes from |
|---|---|---|
| Volume | `few` (up to hundreds), `many` (up to tens of thousands), `stream` (more) | Declared. The default follows the category: master and reference are `few`, transactional is `many`. |
| Together | the record types that must change in one act with it, named by import | Declared. A journal entry and its lines; a payment and the invoice it settles. The default is none. |
| Numbering | `none`, `unique`, `gapless` | Declared. An invoice number that may have no gap. The default is `none`. |
| Lookup | `by id`, `scan`, `indexed` | Computed. `by id` when nothing reads the type as a set; `scan` when a computation reads it as a set; `indexed` when that set is a `stream`. |
| Large content | yes or no | Computed from the type's schema: a field that holds a file. |
| Erasable | yes or no | Computed from the type's schema: a field that holds a person's details, which [erasing one person's data](../D13-hosted-platform/README.md#41-erasing-one-persons-data-ee-386) must reach. |

A type with no category states no need and gets no default. It is listed, and the list only shrinks.

## 3. What a store provides

A store is a module, as a record type is. It states what it provides against the same six needs, and whether it takes writes at all.

| Store | Volume | Together | Numbering | Lookup | Large content | Erasable | Takes writes |
|---|---|---|---|---|---|---|---|
| A business folder at rest ([the business folder](../D13-hosted-platform/README.md#10-provisioning-from-a-business-folder-and-the-box-kind)) | `many` | no | `unique` | `scan` | yes | no | no: it is data at rest, and its states are claims |
| The file store the code has today: a folder written through the door on one machine. It is what the tests and this repository's own work use, and it is not a box | `many` | no: one file is written at a time | `unique` | `scan` | yes | no | yes |
| The hosted box: one Durable Object with its own SQLite ([tenancy](../D13-hosted-platform/README.md#1-tenancy-one-durable-object-per-box-pstack-architect)) | `stream`, inside 10 GB | yes: one object, one act at a time | `gapless` | `indexed` | yes, in the object store | yes | yes |

The values for the hosted box are read from the hosted platform view and are proposals until the store module is written against the vendored source. A split of one box across several objects is neither designed nor built, so the 10 GB limit is a hard edge here.

## 4. The answer

One pure function takes a record type and a store and returns either "fits" or the needs the store does not meet. Nothing stores the answer.

1. For a box, the answer is computed for every record type at the release the box is pinned to.
2. A record type that does not fit gives the route to it one more thing it requires. The [route](README.md#45-routes-the-address-a-write-goes-through) is then locked, and the lock names the need: "the folder cannot change a payment and its invoice in one act".
3. An element whose stored output does not fit is locked the same way, with the same reason.
4. A box does not move its pin to a release where a type it already holds records of stops fitting. The move is refused and names the type. The box moves store first.
5. A release a box is pinned to never changes, which [pinning](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5-and-upcasters-ee-391) already says.

The same function answers the question for a business that has no box yet: of everything it could keep, what can a folder hold today. Master and reference records with no need beyond the defaults fit. A type that changes together with another, needs gapless numbering or holds a person's details does not, and the answer says which need.

## 5. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | Two declarations in code: a record type's needs in its module, a store's provisions in its module. No new record type and no new node kind. |
| Behavior | None of its own. The route's state already derives from what it requires; this adds one requirement. |
| Function | Input: a record type, a store. Output: fits, or the unmet needs. |
| Effects | None. The function is pure. Reading a box's store and pin is the caller's read. |
| Derivation | Lookup, large content and erasable are computed from the type's readers and schema. The answer per box and the lock are computed on read. |
| Authority | A record type's author declares its needs in a pull request. A person chooses a box's store when founding it or importing it. No agent moves a box between stores. |
| Observation | The count of records per type in a box is compared with the declared volume, and a type past its class is a finding. A box's size against the store's limit is reported the same way. |
| Purpose | A business is never shown a record it can write and cannot keep right (Torian, 2026-12-21: "if we don't have a database set up, then we need to be able to know that we actually can't represent that sort of transactional data"). |

## 6. Model

[`StorageNeed.tla`](models/storage-need/StorageNeed.tla) models one record type in one box across two releases and two stores. The rule `HeldMeansFits` says a box never holds records of a type its store cannot hold at the release it is pinned to.

| Config | Rule left out | Result |
|---|---|---|
| `sn-design.cfg` | none | holds in 15 distinct states, depth 5 |
| `sn-nowrite.cfg` | a write is refused when the type does not fit | `HeldMeansFits` breaks in 3 steps |
| `sn-nopin.cfg` | a pin move is refused when a held type stops fitting | `HeldMeansFits` breaks in 3 steps |
| `sn-mutable.cfg` | a pinned release never changes | `HeldMeansFits` breaks in 3 steps |

## 7. Runtime view: a founder with a folder tries to record a payment

```mermaid
sequenceDiagram
  actor F as Founder (outside)
  participant D as Door
  participant R as Route to payments
  participant S as Store answer (computed)
  F->>D: record a payment against an invoice
  D->>R: is the route open
  R->>S: does the payment type fit this box's store
  alt the store is a folder
    S-->>R: no: together with invoice
    R-->>D: locked, with that reason
    D-->>F: refused, and told what a hosted box would add
  else the store is the hosted box
    S-->>R: fits
    R-->>D: open
    D-->>F: written, the payment and the invoice in one act
  end
  Note over F,S: not built
```

1. Trigger: a person's act at the door. Where: the door of the business's box, or the offline checker for a folder.
2. The door asks the route's state. Node: the route to payments, computed as open, locked or held.
3. The route's requirements now include the store answer for its record type. Nothing is written by asking.
4. Failure path, from `sn-nowrite.cfg`: with no check at the write, the folder takes the payment and the invoice in two steps, and a stop between them leaves a paid invoice with no payment. The design refuses the write at step 3 and names the need.
5. Failure path, from `sn-nopin.cfg`: a later release makes the payment type change together with the ledger. A box on a weaker store that already holds payments is refused the pin move and told to move store first.
6. Failure path, from `sn-mutable.cfg`: a release changed in place raises a need under a box already pinned to it. Releases are immutable, so this cannot happen.
7. End state: every record a box holds is of a type its store fits, and every locked route says which need locks it.

## 8. Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). No row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| SN-1 | If a record type has a category and declares no need, then its needs are the defaults of its category. | code predicate | `none: not built` |
| SN-2 | If a record type has no category, then it is on the list of types with no stated need, and the list never grows. | code predicate | `none: not built` |
| SN-3 | If a store does not meet one of a record type's needs, then the answer names every unmet need and is not "fits". | code predicate | `none: not built` |
| SN-4 | If a record type does not fit a box's store, then the route to it is locked and the lock names the need. | code predicate, model invariant `HeldMeansFits` | `none: not built` |
| SN-5 | If an element's stored output is of a type that does not fit, then the element is locked with the same reason. | code predicate | `none: not built` |
| SN-6 | If a box holds records of a type that stops fitting at a later release, then the pin move to that release is refused. | model invariant `HeldMeansFits` | `none: not built` |
| SN-7 | If a box holds more records of a type than its declared volume class allows, then a finding names the type and the count. | code predicate | `none: not built` |
| SN-8 | If a type names another under together, then the other names it back, or the check fails. | code predicate | `none: not built` |
| SN-9 | If the answer is asked twice for the same type and store, then it is the same, and nothing is written. | code predicate | `none: not built` |

## 9. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A need raised by a later release reaches a box only when its pin moves, and the move is refused while a held type stops fitting: [the answer, rule 4](#4-the-answer), `sn-nopin.cfg` |
| 2 | answered | The answer is computed on every read from the pinned release and the box's store, so a box that moves store is answered again at once: [the answer](#4-the-answer) |
| 3 | answered | A read of a route's state starts it, and it writes nothing, so it cannot start itself: [the eight aspects, Effects](#5-the-eight-aspects) |
| 4 | answered | A type with no declared need takes its category's defaults, and a type with no category is listed: [what a record type needs](#2-what-a-record-type-needs) |
| 5 | not applicable | No person or outside party is waited on; the answer is a computation |
| 6 | answered | The function is pure, so asking twice gives one answer: [conditions, SN-9](#8-conditions) |
| 7 | answered | A declared volume that is wrong shows when the count in a box passes it: [the eight aspects, Observation](#5-the-eight-aspects) |
| 8 | answered | One comparison of six values per record type, and the store's own limit is reported against the box's size: [what a store provides](#3-what-a-store-provides) |
| 9 | not applicable | Nothing leaves the box; the answer is read inside it |
| 10 | answered | A record type has one store in a box, and a later upload of a folder never merges into a box: [the hosted platform, the import](../D13-hosted-platform/README.md#102-the-import) |
| 11 | answered | A store that is retired is refused its retirement while a box still uses it, by [the one retire act](../B15-programs/run-lifecycle.md#87-one-retire-act-for-everything-that-ends) |
| 12 | answered | The type's author declares needs, a person chooses the store, and code gives the answer: [the eight aspects, Authority](#5-the-eight-aspects) |

## 10. Open builds, in order

1. The needs on the record type module, with the defaults by category and the list of types with no category (SN-1, SN-2, SN-8).
2. The store module for the business folder and for the hosted box, and the pure answer (SN-3, SN-9).
3. The computed needs: lookup from who reads the type, large content and erasable from the schema.
4. The route's requirement and the element's lock (SN-4, SN-5), then the report of what a folder can hold today.
5. The pin move refusal (SN-6) and the volume finding (SN-7), which wait for the box.
