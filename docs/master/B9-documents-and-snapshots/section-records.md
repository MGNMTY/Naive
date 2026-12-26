# A section's records: which records a section reads

Up: [Documents and snapshots](README.md)

Proposed, not agreed. The open choices are in [the build record](../builds/section-filter.json) (`open_choices`). Nothing on this page changes what a document does today.

## 1. The gap

A document is made of sections, and a section reads records ([`document-sources.ts`](../../../packages/naive/src/engine/document-sources.ts)). A section cannot pick some of a record type's entries. A `*` in its `from` gathers the whole folder, and the database render reads each record type whole ([`document-records.ts`](../../../packages/naive/src/engine/document-records.ts)). The one limit on a render is the clearance of each field for the audience ([`render-document.ts`](../../../packages/naive/src/engine/render-document.ts)). Nothing limits which records.

Four threads met this on their own:

| Case | What it needs | Where it stands today |
|---|---|---|
| Privacy (Service Delivery) | A document for one client shows that client's engagements and no other client's. | The sections stay handwritten, because binding them would print every client's records. |
| External Relationships | The partner program shows only the referral partners and the referral agreements. | Two sections stay holes, and the document goes outside the business. |
| Customer Service | The FAQ shows only the knowledge articles that are approved and meant for customers. | The section stays a hole, because binding it would show drafts and internal articles. |
| Human Capital | The handbook picks policies by topic. | The sections stay holes. |

## 2. The measure today

[`check-document-exposure.ts`](../../../packages/naive/src/checks/check-document-exposure.ts) counts it over the real catalog. An audience is outside the business when its clearance in the audience catalog is not `internal`. A record type is about a party when the data model's refs say so. On 2026-12-26, 24 document kinds are written for someone outside, 68 of their sections gather a whole record type, and 3 of those gather a type about a party:

| Section | Written for | Gathers every |
|---|---|---|
| `business-plan#funding-request` | investor, partner | raise, which names its target investors |
| `partner-program#referrals` | partner | sales opportunity, which names its account and customer |
| `privacy-policy#recipients` | public, customer | supplier, which names its party |

The three are the check's baseline, which may only shrink. A real render shows the leak: the partner program rendered for one test partner of the business Magnanimity lists the opportunity another test partner referred, which pull request 1856 showed on main. [`document-selection-test.ts`](../../../packages/naive/src/engine/document-selection-test.ts) holds the build to that render: it passes only when the render is refused with the rule the filter names for it, or when the copy is word for word the copy of a business in which the other partner's sale was never recorded.

## 3. The proposed filter

One filter for the four cases. The shape is [`document-selection.ts`](../../../packages/naive/src/engine/document-selection.ts), and until the build every body in it fails with the error `NotBuilt`, so nothing can call it and read every record by mistake.

A section carries `where`, a list of conditions that must all hold. Each condition names one field of the record's own columns and compares it with one of three things:

| Condition | Meaning |
|---|---|
| `{ "field": "status", "is": "approved" }` | one fixed value |
| `{ "field": "audience", "in": ["customer", "public"] }` | one of a list of values |
| `{ "field": "client", "subject": true }` | the document's subject, the one party the document is for |

The store answers each with `only(who, type, match)` ([`records.ts`](../../../packages/naive/src/store/postgres/records.ts)), so the database selects, and a field kept whole in `rest` is refused as it is today.

Privacy is a rule and not an option:

1. A kind written for someone outside, with a section that gathers a record type about a party, binds that section to the subject, or states `everyone: true` with `because`. The catalog is refused otherwise.
2. A render of a kind with a bound section and no subject is refused. It never falls back to every record.
3. The subject is read from the document's own record, which a person of the business wrote. It is never taken from the request. In code the type `Subject` can only be made by `subjectOf`.
4. Selecting and reading is one statement inside one transaction.

```mermaid
flowchart TD
  A[A reader asks for a document] --> B{Does the catalog pass the rule?}
  B -- no --> R1[Refused: an outside section about a party is unbound]
  B -- yes --> C{Is a section bound to the subject?}
  C -- no --> F[Each section asks the store for its fixed conditions]
  C -- yes --> D{Does the document's record name one party?}
  D -- no --> R2[Refused: no subject]
  D -- yes --> E[The store selects the subject's records in one statement]
  E --> G[The render withholds each field above the audience's clearance]
  F --> G
  G --> H[The reading copy and the record of what it was built from]
```

## 4. Whether each case fits

| Case | The section would say | Fits |
|---|---|---|
| Privacy | `service-engagement` where `client` is the subject | Yes. `client` is a column and points at a customer record, which names its party. |
| External Relationships | `partner` where `kind` is in `partner`, `reseller` and `status` is `active`; `contract` where `contract_type` is in `partnership`, `reseller` | The shape fits. The section still names other partners to a partner, so the rule asks the owner for `everyone: true` with a reason, or for a subject. The referrals section cannot be bound at all, because an opportunity has no field that names the partner who referred it. |
| Customer Service | `knowledge-article` where `status` is `approved` and `audience` is in `customer`, `public` | Yes. Both are columns. |
| Human Capital | `policy` where `topic` is `labour` and `status` is `approved` | Yes. Both are columns. |

## 5. Runtime view

One run, end to end, as proposed. A person of the business Magnanimity writes on the client service agreement's record that it is for Test Client A. A reader asks for the document. The catalog passes the rule, because the engagements section is bound to the subject. The render reads the subject from the document's record, asks the store for the customer records that name that party, then for the engagements whose `client` is one of them, all in one transaction. It withholds each field above the customer's clearance, writes the reading copy, and records every record it was built from. Test Client B's engagement is in none of it.

Each mistake is one bug path of [the model](models/subject/README.md). The section has no binding and the document is rendered all the same (`SubjectNoBinding.cfg`). The document's record names nobody and the render reads everything (`SubjectFallsBack.cfg`). The render takes the party from the reader's request (`SubjectFromRequest.cfg`). The store finds the records first and reads them after, and one changes in between (`SubjectTwoStatements.cfg`). `Subject.cfg` holds all four invariants.

A render killed part way writes nothing: the reading copy and its record are written after every read, as today. Two renders of one document are two reads and do not meet.

## 6. Gap table

| # | State | Answer |
|---|---|---|
| 1 | open | A copy records the records it was built from and not the conditions that chose them, so a `where` that changes after a copy was made leaves the copy standing with nothing to say so. This is not built. |
| 2 | answered | A record written again about another party while a render runs is not read, because selecting and reading is one statement ([the model](models/subject/README.md), `SubjectTwoStatements.cfg`). After delivery the copy is stale by the rule every copy follows ([the component](models/component/README.md)). |
| 3 | answered | A person or a run asks for a render, and a render starts nothing itself ([section 5](#5-runtime-view)). |
| 4 | answered | A bound section with no subject refuses the render and reads no record ([the model](models/subject/README.md), `NoSubjectNoDocument`). |
| 5 | answered | Until a person names the subject the render stays refused, and nothing times out or guesses ([the model](models/subject/README.md), `RenderRefuses`). |
| 6 | answered | A render is a read: the same records and the same subject give the same bytes, so a second ask changes nothing ([section 5](#5-runtime-view)). |
| 7 | open | A person may name the wrong party on the document's record, and nothing compares the party a copy is sent to with the subject it was made for. This is not built. |
| 8 | open | A list of values is one question per value, and several lists multiply. A limit on the number of questions for one section is an open choice and is not built. |
| 9 | answered | A copy sent to an outside party cannot be taken back, which is why an unbound section is refused and not warned about ([section 3](#3-the-proposed-filter)). |
| 10 | answered | Two renders of one document are two reads, each in its own transaction ([the model](models/subject/README.md), `Select`). |
| 11 | answered | A render killed part way has written nothing ([section 5](#5-runtime-view)). |
| 12 | answered | A person of the business names the subject, a reader cannot, and `everyone` is a line of the catalog a person reviews ([the model](models/subject/README.md), `PersonNamesSubject` and `EveryoneHasAReason`). |
