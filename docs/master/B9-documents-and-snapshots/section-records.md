# A section's records: which records a section reads

Up: [Documents and snapshots](README.md)

Torian agreed this on 2026-12-26, each open choice at its recommended option, in [the build record](../builds/section-filter.json) (`open_choices`). It is built in [`document-selection.ts`](../../../packages/naive/src/engine/document-selection.ts), and both renders use it.

## 1. The gap it closes

A document is made of sections, and a section reads records ([`document-sources.ts`](../../../packages/naive/src/engine/document-sources.ts)). A `*` in its `from` gathers the whole folder, and the database render reads each record type whole ([`document-records.ts`](../../../packages/naive/src/engine/document-records.ts)). The clearance of each field for the audience limits which fields show ([`render-document.ts`](../../../packages/naive/src/engine/render-document.ts)). Before this filter nothing limited which records.

Four threads met this on their own. The filter gives each what it needs. The partner program's referrals state a `where`; no other section of the four does yet:

| Case | What it needs | What the section did without it |
|---|---|---|
| Privacy (Service Delivery) | A document for one client shows that client's engagements and no other client's. | The sections stay handwritten, because binding them would print every client's records. |
| External Relationships | The partner program shows only the referral partners and the referral agreements. | Two sections stay holes, and the document goes outside the business. |
| Customer Service | The FAQ shows only the knowledge articles that are approved and meant for customers. | The section stays a hole, because binding it would show drafts and internal articles. |
| Human Capital | The handbook picks policies by topic. | The sections stay holes. |

## 2. The measure

[`check-document-exposure.ts`](../../../packages/naive/src/checks/check-document-exposure.ts) counts it over the real catalog. An audience is outside the business when its clearance in the audience catalog is not `internal`. A record type is about a party when the data model's refs say so. On 2026-12-26 it found 24 document kinds written for someone outside and three of their sections that gathered a type about a party. All three are settled in [the document catalog](../../../packages/naive/src/functions/documents.json):

| Section | Written for | Gathers every | Settled by |
|---|---|---|---|
| `business-plan#funding-request` | investor, partner | raise, which names its target investors | `everyone: true` with `because`. A raise names its investors inside lists, which no column holds, so it cannot be tied to one reader, and the table prints none of them. |
| `partner-program#referrals` | partner | sales opportunity, which names its account and customer | `where` `referring_partner` is the subject. The field names the partner record that referred the sale, and that record names its party. Torian agreed the field on 2026-12-26. |
| `privacy-policy#recipients` | public, customer | supplier, which names its party | `everyone: true` with `because`. A privacy policy names who else handles people's data. |

The check's baseline is empty, and nothing may be added to it. Before the filter, the partner program rendered for one test partner of the business Magnanimity listed the opportunity another test partner referred, which pull request 1856 showed on main. Now each partner's copy shows the sales they referred and nothing of anyone else's, and a sale that names no referring partner is in no partner's copy. [`document-selection-render-test.ts`](../../../packages/naive/src/engine/document-selection-render-test.ts) renders it for each of two test partners, [`disclose-gathered-test.ts`](../../../packages/naive/src/interfaces/tests/disclose-gathered-test.ts) is the test pull request 1856 wrote, and [`document-selection-test.ts`](../../../packages/naive/src/engine/document-selection-test.ts) holds the copy word for word to the copy of a business in which the other partner's sale was never recorded.

A sale shows only the fields a person cleared for a partner, so a sale nobody cleared leaves nothing in the copy.

The founder has a copy that lists every partner's sales (EE-659). `naive render partner-program --audience founder` shows each sale that names a referring partner, under that partner's name, and leaves out a sale that names none. A sale whose partner has no record is shown under the id it names. The copy records the partner and party records it took each name from, beside the sales. `naive render partner-program` with no audience is written for the partner too, so it is still refused as `no-subject` until its record names one party.

## 3. The filter

One filter for the four cases, in [`document-selection.ts`](../../../packages/naive/src/engine/document-selection.ts).

A section carries `where`, a list of conditions that must all hold. Each condition names one field of the record's own columns and compares it with one of three things:

| Condition | Meaning |
|---|---|
| `{ "field": "status", "is": "approved" }` | one fixed value |
| `{ "field": "audience", "in": ["customer", "public"] }` | one of a list of values |
| `{ "field": "client", "subject": true }` | the document's subject, the one party the document is for |

The store answers each with `only(who, type, match)` ([`records.ts`](../../../packages/naive/src/store/postgres/records.ts)), so the database selects, and a field kept whole in `rest` is refused. A list of values is one question per value, and more than 16 questions for one section (`ASK_LIMIT`) is refused as `too-many-questions`. A render of a business folder reads each file once and asks `keeps`, which gives the same answer.

Privacy is a rule and not an option:

1. A kind written for someone outside, with a section that gathers a record type about a party, binds that section to the subject, or states `everyone: true` with `because`. The catalog is refused otherwise, and so is a render. A render leaves the business when it is sent with `naive disclose`, when its audience is outside, or, with no audience named, when the kind is written for anyone outside.
2. A render of a kind with a bound section and no subject is refused. It never falls back to every record. The one other answer is the business's own copy (EE-659), which shows every party's records, each under its party. All of these must hold for it: the render names an audience, the audience catalog clears that audience as `internal`, the copy is not sent, and the document's record names no reader.
3. The subject is read from the document's own record, which a person of the business wrote. It is never taken from the request. In code the type `Subject` can only be made by `subjectOf`. The record is the reading copy's own artifact record (`readers`), or, for a copy that is sent, the disclosure (`party`). In the same way the type `EveryParty` can only be made by `whoseOf`. The audience is a word the caller types, so it decides nothing alone. Its clearance comes from [the audience catalog](../../../packages/naive/src/functions/audiences.json), and a copy sent with `naive disclose` is about the party the disclosure names even when it asks for the founder audience ([`disclose-refused-test.ts`](../../../packages/naive/src/interfaces/tests/disclose-refused-test.ts)). The render from the business's tables knows who is signed in and not whether they are one of the business's own people, so it refuses this copy to everyone, and a founder's copy made from the tables is not built.
4. Selecting and reading is one statement inside one transaction.
5. A record withheld whole from someone outside leaves nothing in the copy when its section gathers: no row, no file name in a footnote and no count. A record that is one of its kind in every business keeps its marker and its citation, which tell the reader nothing about anyone.

```mermaid
flowchart TD
  A[A reader asks for a document] --> B{Does the catalog pass the rule?}
  B -- no --> R1[Refused: an outside section about a party is unbound]
  B -- yes --> C{Is a section bound to the subject?}
  C -- no --> F[Each section asks the store for its fixed conditions]
  C -- yes --> D{Does the document's record name one party?}
  D -- no --> O{Is it the business's own copy, not sent, naming no reader?}
  O -- no --> R2[Refused: no subject]
  O -- yes --> P[Each record that names a party, shown under that party]
  P --> G
  D -- yes --> E[The store selects the subject's records in one statement]
  E --> G[The render withholds each field above the audience's clearance]
  F --> G
  G --> H[The reading copy and the record of what it was built from]
```

## 4. How each case fits

| Case | The section would say | Fits |
|---|---|---|
| Privacy | `service-engagement` where `client` is the subject | Yes. `client` is a column and points at a customer record, which names its party. |
| External Relationships | `partner` where `kind` is in `partner`, `reseller` and `status` is `active`; `contract` where `contract_type` is in `partnership`, `reseller` | The shape fits. The section still names other partners to a partner, so the rule asks the owner for `everyone: true` with a reason, or for a subject. The referrals section is `opportunity` where `referring_partner` is the subject, and it is bound. |
| Customer Service | `knowledge-article` where `status` is `approved` and `audience` is in `customer`, `public` | Yes. Both are columns. |
| Human Capital | `policy` where `topic` is `labour` and `status` is `approved` | Yes. Both are columns. |

## 5. Runtime view

One run, end to end. A person of the business Magnanimity writes on the partner program's record that it is for Test Partner A. A reader asks for the document. The catalog passes the rule, because the referrals section is bound to the subject. Either render reads the subject from the document's record and takes only the partner records that name that party and the sales whose `referring_partner` is one of them. The render from the business's folder (`naive render`) reads the files, writes the reading copy and records every record it was built from. The render from the database (`documentFrom`) reads the document's record and those records in one transaction and writes nothing. Test Partner B's sale is in neither.

Each mistake is one bug path of [the model](models/subject/README.md), and [`document-selection-render-test.ts`](../../../packages/naive/src/engine/document-selection-render-test.ts) tries each on a real render. The section has no binding and the document is rendered all the same (`SubjectNoBinding.cfg`). The document's record names nobody and the render reads everything (`SubjectFallsBack.cfg`). The render takes the party from the reader's request (`SubjectFromRequest.cfg`). The store finds the records first and reads them after, and one changes in between (`SubjectTwoStatements.cfg`). `Subject.cfg` holds all four invariants.

A render from the folder killed part way writes nothing: the reading copy and its record are written after every read, as today. Two renders of one document are two reads and do not meet.

## 6. Gap table

| # | State | Answer |
|---|---|---|
| 1 | open | A copy records the records it was built from and not the conditions that chose them, so a `where` that changes after a copy was made leaves the copy standing with nothing to say so. This is not built. |
| 2 | open | A record written again about another party while a render runs is not read, because selecting and reading is one statement ([the model](models/subject/README.md), `SubjectTwoStatements.cfg`). A bound field that reaches the party through a relationship record is two questions in one transaction, and a relationship record that changes between them is not noticed. That part is not built. After delivery the copy is stale by the rule every copy follows ([the component](models/component/README.md)). |
| 3 | answered | A person or a run asks for a render, and a render starts nothing itself ([section 5](#5-runtime-view)). |
| 4 | answered | A bound section with no subject refuses the render and reads no record ([the model](models/subject/README.md), `NoSubjectNoDocument`), except in the business's own copy ([section 3](#3-the-filter), rule 2). An opportunity names the partner who referred it in `referring_partner`, and one that names none is shown to no partner ([section 2](#2-the-measure)). |
| 5 | answered | Until a person names the subject the render stays refused, and nothing times out or guesses ([the model](models/subject/README.md), `RenderRefuses`). |
| 6 | answered | A render is a read: the same records and the same subject give the same bytes, so a second ask changes nothing ([section 5](#5-runtime-view)). |
| 7 | open | A copy sent with `naive disclose` is made for the party the disclosure names. A person who sends a rendered copy by hand may send it to another party than the one its record names, or send a partner the founder's copy, and nothing compares the two. This is not built. |
| 8 | answered | A list of values is one question per value, and several lists multiply. More than 16 questions for one section is refused before any is asked ([section 3](#3-the-filter)). |
| 9 | answered | A copy sent to an outside party cannot be taken back, which is why an unbound section is refused and not warned about ([section 3](#3-the-filter)). |
| 10 | answered | Two renders of one document are two reads, each in its own transaction ([the model](models/subject/README.md), `Select`). |
| 11 | answered | A render killed part way has written nothing ([section 5](#5-runtime-view)). |
| 12 | answered | A person of the business names the subject, a reader cannot, and `everyone` is a line of the catalog with its reason beside it ([the model](models/subject/README.md), `PersonNamesSubject` and `EveryoneHasAReason`). |
