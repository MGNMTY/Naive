# Render a document for a subject

Up: [Documents and snapshots](../../README.md), [a section's records](../../section-records.md)

## What this is

One document kind written for someone outside the business, with one section that gathers a record type about a party. The model has two parties, A and B, and two records, one about each to begin with. A record may be written again about the other party at any moment.

The catalog says how the section is bound: to the document's subject, open to everyone with a reason, or not at all. The document's own record names its subject, the one party it is for, and only a person of the business writes that. A reader asks for a render and may name any party in the request.

![the chart](./chart.mmd)

## What it checks

| Invariant | What it says |
|---|---|
| `OnlyTheSubjectsRecords` | No record about party B appears in a document rendered for party A. |
| `NoSubjectNoDocument` | A document with a bound section is never made without a subject. |
| `OutsideSectionIsBound` | A section of an outside document that gathers a record type about a party is bound, or open to everyone. |
| `EveryoneHasAReason` | Everyone may read a section only where the catalog states why. |

## Running it

```
node packages/daedalus/scripts/tla.ts docs/master/B9-documents-and-snapshots/models/subject Subject.cfg
```

Run on TLC 1.7.4 on 2026-12-26.

| Config | Result | Says |
|---|---|---|
| `Subject.cfg` | holds, 720 distinct states, depth 8 | The design: the catalog's rule is on, a render with no subject is refused, the subject comes from the document's record, and selecting and reading is one statement. All four invariants. |
| `SubjectNoBinding.cfg` | breaks `OutsideSectionIsBound` in 3 states | The catalog's rule is off, so a section with no binding in an outside document is rendered. |
| `SubjectFallsBack.cfg` | breaks `NoSubjectNoDocument` in 3 states | A render with no subject falls back to every record. |
| `SubjectFromRequest.cfg` | breaks `OnlyTheSubjectsRecords` in 3 states | The subject is taken from the reader's own request and not from the document's record. |
| `SubjectTwoStatements.cfg` | breaks `OnlyTheSubjectsRecords` in 6 states | The store finds the matching records first and reads them after, and a record changes in between. |

## The code that follows it

The pins below hold the signatures. [`document-selection-render-test.ts`](../../../../../packages/naive/src/engine/document-selection-render-test.ts) tries each bug path below on a real render, and each is refused or shows nothing of the other party.

| Action | The function |
|---|---|
| `PersonNamesSubject`, and `who` | [`subjectOf` reads the subject from the document's own record](../../../../../packages/naive/src/engine/document-selection.ts#L85), and [only it can make a `Subject`](../../../../../packages/naive/src/engine/document-selection.ts#L68) |
| `Unlawful` | [`findingsFor` holds a catalog's selecting sections to the rules](../../../../../packages/naive/src/engine/document-selection.ts#L269-L274) |
| `RenderRefuses` | [`refusalFor` refuses a render with no subject or with a finding](../../../../../packages/naive/src/engine/document-selection.ts#L319) |
| `Matching` | [`asksOf` gives the questions for the store, and none at all for a bound section with no subject](../../../../../packages/naive/src/engine/document-selection.ts#L208) |
| `Select` with `Atomic` | [`selected` asks the store inside one transaction](../../../../../packages/naive/src/engine/document-selection.ts#L351) |

`RecordMoves`, `ReaderAsks` and `Again` are the world's and the caller's, and have no function of their own.

## The bug paths, for the runtime view's failure scenarios

`SubjectNoBinding.cfg`, three states, as TLC gives it:

1. Initial: `binding = "unbound"`, `subject = "none"`, r1 is about A and r2 about B.
2. `ReaderAsks`: `asked = "A"`.
3. `Select`: `picked = {r1, r2}`, `seen = {A, B}`, `pc = "done"`. Nothing refused the section, so the reader holds both parties' records and `OutsideSectionIsBound` is violated.

`SubjectFallsBack.cfg`, three states:

1. Initial: `binding = "subject"`, `subject = "none"`.
2. `ReaderAsks`: `asked = "A"`.
3. `Select`: the document's record names nobody, the render reads everything, and `seen = {A, B}`. `NoSubjectNoDocument` is violated.

`SubjectFromRequest.cfg`, three states:

1. Initial: `binding = "subject"`, `subject = "none"`.
2. `ReaderAsks`: `asked = "A"`.
3. `Select`: the render selects by the request, so `seen = {A}` in a document whose own record names no party. Whoever asks decides whose records they read, and `OnlyTheSubjectsRecords` is violated. The same machine gives B's records to a reader of A's document who asks for B.

`SubjectTwoStatements.cfg`, six states:

1. Initial: `binding = "subject"`, `subject = "none"`.
2. `PersonNamesSubject`: `subject = "A"`.
3. `ReaderAsks`: `asked = "A"`.
4. `Select`: `picked = {r1}`, and nothing is read yet.
5. `RecordMoves`: r1 is written again and is now about B.
6. `ReadPicked`: `seen = {B}` in the document for A. `OnlyTheSubjectsRecords` is violated.

## What the model leaves out

It has one section and one record type. It does not model the business's own copy, which names no party and shows every party's records (EE-659): `NoSubjectNoDocument` speaks for a copy that may leave the business, and `whoseOf` in the code decides which copy is the business's own. It does not model a field that reaches the party through a relationship record, which is a second question in the same transaction. It does not model the clearance of a field, which is the render's other limit and is built. It does not model a document that was already delivered when a record changes: that is the question of a stale copy, which the component and the document rung answer.
