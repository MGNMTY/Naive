# The record types Strategy needed

Up: [strategy](./README.md)

Torian agreed this page on 2026-12-26 (`cmsg_01TRojivaFzywKqAKrsycdv8UTuWxUcDJ6F7fvcx6xFwAA`), and the three types it specifies are built: `prioritization-model`, `material-topic` and `initiative-performance`. [`record-types.json`](./record-types.json) defines the first and the last.
`material-topic` stands in the [shared list](../shared/record-types.json), because activities of Capabilities write it too (EE-710).
`prioritization-model` also takes `ranks`, `set_on` and `criteria[].goal`, each of which a record may leave out: [the shared record types](../shared/record-types-needed.md) asked for them, so that other functions' rounds of scoring can name a model.
The page keeps what was measured before them, how the drafts were vetted and why each shape is as it is.
The specification they were built from is the build record [`strategy-record-types`](../../../../../docs/master/builds/strategy-record-types.json), the frozen specification [`needed-record-types-strategy.ts`](../../checks/needed-record-types-strategy.ts) and its acceptance test [`needed-record-types-strategy-test.ts`](../../checks/needed-record-types-strategy-test.ts).

## What was measured

Strategy's register, [`document-contents.json`](./document-contents.json), as `node packages/naive/src/checks/check-document-contents.ts` read it on 2026-12-26 before the three types were built: 88 rows, 466 contents, 40 held, 59 partly held and 367 absent.
With them built it reads 46 held, 59 partly held and 361 absent, and 1 content with no holder in place of 7.

| Kind of gap | Count | What closes it |
|---|---|---|
| A content no existing type can hold (the holder is null) | 7, in 1.2.2.8, 1.3.3.1 and 1.3.4.3 | A new record type. This page and its build record. |
| A content a Strategy record would hold with one more field | 85 in this register, and 9 more in Products' register | A field on an existing type. A later build, counted at the end of this page. |
| An activity or process that writes no record at all | 6 rows with 39 contents: 1.1.3.4, 1.1.3.5, 1.2.4, 1.3.5, 1.3.6, 1.4.3 | Every one of the 39 names an existing type as its holder, 7 of them a Strategy type. They lack a write, and none lacks a type. |

## The rule the drafts are held to

A record is a fact the business asserts.
It is not a document, not a section or component of a document, and not a computation: a figure worked out from other records is computed on read and has no type.
Each type has one class (EE-184): `master`, a lasting fact kept as one current record with dated versions; `transactional`, one event that is never updated and is corrected only by a later event; `reference`, a list other records are read against.

## The drafts of December 23, vetted

On December 23 Strategy drafted ten record types on the branch `claude/functions-base`, which never reached main.
Two of them are on main today, `corporate-transaction` and `research-synthesis`, and are not vetted again.
The other eight are below.
"Bears on" counts the register's unheld contents whose row lists the type as an output or whose note names it.

| Drafted type | Class in the draft | Bears on | Passes the rule | What the draft lacks that the register asks for | Existing type it overlaps |
|---|---|---|---|---|---|
| `strategic-option` | transactional | 11 contents in 8 activities: 1.2.2.1, 1.2.2.2 (4), 1.2.2.3, 1.2.2.5, 1.2.2.6, 1.2.2.7, 1.2.2.11, 1.2.5.7 | Yes. That a way forward was on the table, with what it would bring and cost, is a claim the business makes. Its class is wrong: the draft writes `judged` onto the record later, and an event is never updated. | The criteria the long list is filtered by (1.2.2.2), a cost over a stated horizon as a figure (its `costs` is a list of sentences), and a price (1.2.2.6). | `decision-record.candidates[]`, which the register names as holder for 7 of the 11. A real choice, listed below. |
| `long-term-strategy` | master | 34 contents in 6 activities, 1.2.3.1 to 1.2.3.7 | No. It is a document, already decided. Its sections read records other functions write. | Nothing a record should hold. | The holders the register names: `partner`, `goal`, `org-unit`, `process`, `service-level` and others. |
| `customer-experience-strategy` | master | 20 contents in 4 activities, 1.2.8.1 to 1.2.8.4 | No. It is a document, already decided. | Nothing a record should hold. | `customer-journey`, `service-offer`, `segment`, `channel`. |
| `stakeholder-profile` | master | 4 contents in 1.1.4.2, whose element lists it as an output | Yes. What the business asks of whoever fills a role is a lasting claim. | Nothing: the register closes all 4 with `project-stakeholder-register`. | `icp` for the customer role, and the one relationship kind the External Relationships view decides, whose `profile` would point at it. It waits for that view. |
| `stakeholder-analysis` | master | The same 4 contents in 1.1.4.2 | Yes. What a party wants, can do and is owed is a lasting claim about it. | Where each stands on the vision, which `project-stakeholder-register.attitude` holds and the draft does not. | `project-stakeholder-register` of Capabilities, which says the same for one project and is the register's holder for 10 of Strategy's contents. A real choice, listed below. |
| `process-baseline` | master | 1 content in 1.1.3.3, whose element names it as owed: "Kept so a later change has something to be measured against" | Yes. That a level was agreed as normal is a claim, made once and replaced by a later agreement. | Nothing. | `metric-reading`, which is never rewritten and so already is a baseline once one reading is named as it, and `metric.target`. A real choice, listed below. |
| `current-business` | transactional | 5 contents in 1.2.1.1, 2 of them held by `mission` today | No. It is the business definition memo itself, a document put together from `product`, `business-model` and `process`. Its one claim of its own, where the business differs from what it says, is a finding. | Nothing a record should hold. | `mission`, `business-model`, `capability-cluster`. |
| `structure-review` | transactional | 5 contents in 1.2.5.1 | No. Its levels and spans are counted from `org-unit`, so they are computed on read, and the rest is findings. | Nothing a record should hold. | `org-unit` for the counts, `audit-finding` for the units out of range. |

Of the eight: four pass the rule, and each of the four overlaps an existing type, so each was a choice for the owner and none is specified here.
Four fail, three as documents and one as a computation.
None of the eight holds any of the seven contents with a null holder.

## The types the register needs that no draft of Strategy's covers

These are the three types the build record specifies.

| Type | Class | Writer | Register contents it holds | Fields the notes name | Not stored |
|---|---|---|---|---|---|
| `prioritization-model` | reference: the criteria every initiative's score is read against | 1.3.3.1 Prioritize strategic initiatives | 3 in 1.3.3.1: the criteria and what each means; their weights and who set them; the scale and the anchor for each score | `criteria[].id`, `criteria[].definition`, `criteria[].weight`, `criteria[].scale`, `criteria[].anchors`, `set_by` | `sensitivity`. The register's fourth content, the sensitivity test, is a computation over the model. |
| `material-topic` | master: one environmental, social or governance topic the business judged material | 1.2.2.8 Evaluate sustainability options | 2 in 1.2.2.8: the topics across the business and its value chain; each topic scored for the impact the business has | `name`, `pillar`, `value_chain`, `impact.score` | Nothing. The money a topic stands to gain or lose stays on `risk`, as the register says. |
| `initiative-performance` | transactional: one reading of one initiative against its baseline, with the explanation a person gave | 1.3.4.3 Monitor performance against baselines | 1 in 1.3.4.3: the gap explained | `initiative`, `metric`, `as_of`, `explanation` | `gap`. It is the target less the reading. |

```mermaid
flowchart LR
  A1["1.3.3.1 Prioritize strategic initiatives"] -->|writes| T1["prioritization-model (reference)"]
  A2["1.2.2.8 Evaluate sustainability options"] -->|writes| T2["material-topic (master)"]
  A3["1.3.4.3 Monitor performance against baselines"] -->|writes| T3["initiative-performance (transactional)"]
  T1 -->|holds| C1["3 contents of the prioritization scoring model"]
  T2 -->|holds| C2["2 contents of the sustainability option paper"]
  T3 -->|holds| C3["1 content of the initiative performance report"]
  T1 -.->|computed on read, never stored| S["the sensitivity test"]
```

## The shape of each field

A type whose fields are there by name and take anything is not the type specified.
So the specification says, for each field, what it takes and whether a record must carry it, and for a reference the record type it points at.
It also gives records that are right and records that are wrong, and a built type must take the first and refuse the second.
The register's notes name the fields and say nothing of their shapes, so each shape below is the plain reading, decided here and agreed with the rest of this page.

| Type | Field | What it takes | A record must carry it |
|---|---|---|---|
| `prioritization-model` | `criteria` | A list of criteria, at least one | Yes |
| | `criteria[].id` | An id, in the form every id has | Yes |
| | `criteria[].definition` | Words | Yes |
| | `criteria[].weight` | A number from nothing up, read against the sum of the weights | Yes |
| | `criteria[].scale` | A group of two whole numbers, `lowest` and `highest`: the lowest and the highest score the criterion can get | Yes, with both |
| | `criteria[].anchors` | A list of at least one anchor, each a whole number `score` and the words `means` that say what that score means | Yes, each with both |
| | `set_by` | Words naming who set the weights | Yes |
| `material-topic` | `name` | Words | Yes |
| | `pillar` | One of `environmental`, `social`, `governance` | Yes |
| | `value_chain` | A list of at least one of `upstream`, `own-operations`, `downstream` | Yes |
| | `impact` | A group holding `score` | No: a topic can be listed before it is scored |
| | `impact.score` | A number from nothing up | Yes, when there is an impact |
| `initiative-performance` | `initiative` | The id of a `strategic-initiative` | Yes |
| | `metric` | The id of a `metric` | Yes |
| | `as_of` | A day | Yes |
| | `explanation` | Words | Yes: the record exists for it |

Every record and every group in it is closed, as the repository's schemas are: a field nobody specified is refused.
`set_by` is words and not a reference, as `owner` is on `strategic-initiative`, because a person is outside the box and no record type stands for one here.
A schema cannot tell the id of one record type from the id of another, so where a reference points is held by the data model's references, and a wrong record can only show an id that is not in the form of one.

Six of the seven contents are held.
The seventh stays unheld by design: it is computed on read, and the register has no way yet to say so.

A shared draft of December 23, `ranking`, comes near `prioritization-model`: it keeps the criteria and weights inside each ranking event.
It has no definition of a criterion, no anchors for a score and no name of who set the weights.

## Needed early from a draft Strategy does not own

- `relationship`, the one relationship kind the External Relationships view decides, with `partner` folding into it. Seven of Strategy's and Products' elements name it as owed, and Strategy's register names `partner` as holder for 6 contents (1.2.2.9, 1.2.3.1) and `party` for 1 (1.1.3.1).
- `ranking`, if the owner prefers it to `prioritization-model`.
- `strategic-assessment`, which would hold the judgement of an option or an initiative if `strategic-option` is taken as an event.

## Fields on types Strategy already owns

Not part of this specification. The registers name a Strategy type as the holder of 94 contents that need one more field.

| Type | Contents | Activities |
|---|---|---|
| `strategic-initiative` | 13 | 1.3.1.1, 1.3.1.2, 1.3.2.1, 1.3.3.1, 1.3.4.1, 1.3.6, 1.3.7 |
| `industry-anatomy` | 10 | 1.1.1.2, 1.1.1.6, 1.1.1.8, 1.1.1.10 |
| `business-model` | 10 | 1.2.2.4, 1.4.1.1, 1.4.1.3, 1.4.1.4, 1.4.2.1, 1.4.2.4 |
| `value-proposition` | 8 | 1.2.2.1, 1.2.2.3, 1.2.2.5, 1.2.2.10, 1.3.2.2 |
| `market-analysis` | 7 | 1.1.1.4, 1.1.1.7, 1.1.1.9 |
| `corporate-transaction` | 7 | 1.1.5.1, 1.1.5.2, 1.1.5.3 |
| `goal` | 7 | 1.2.4, 1.2.6.1, 1.2.6.3, 1.2.7.1 |
| `competitor` | 6 | 1.1.1.1, 1.1.1.2, 1.1.1.3, and 2.1.1.1, 2.3.1.5 in Products' register |
| `bet` | 6 | 1.2.2.7, 1.2.3.4 |
| `requirement` | 5 | 2.2.3.1, 2.3.1.3, 2.3.1.6, 2.3.2.4, all in Products' register |
| `validation-feedback` | 4 | 1.4.2.3 |
| `constraints`, `swot`, `vision`, `mission` | 2 each | 1.1.3.1, 1.2.3.1; 1.1.3.6; 1.1.4.1; 1.2.1.1, 1.2.1.2 |
| `icp`, `research-synthesis`, `target-architecture` | 1 each | 1.3.2.2; 2.2.1.1; 2.3.1.8 |

Two of the `strategic-initiative` fields go with `prioritization-model`: `scores[]`, each initiative scored against each criterion, and `rank`.

## What was agreed on each choice

Torian took the recommendation of each choice that has one. Choices 1 and 2 are built here.
Choices 3, 4 and 6 are agreed and are builds of their own, choice 5 waits for the External Relationships view, and choice 7 has no recommendation here and stays open.

1. **How the scoring model is kept.** (a) `prioritization-model`, a reference record Strategy owns, with scores and rank as fields of `strategic-initiative`. (b) The shared draft `ranking`, one event holding criteria, weights and every score together. Recommended: (a). The criteria are set before anything is scored and are read by every later scoring, which is what a reference list is. Under (b) the criteria are copied into each ranking and can differ between two rankings that should be comparable.
2. **What `initiative-performance` is.** `shared/owed.ts` called it a derived record type, and the element of 1.3.4.3 declared it computed. (a) A transactional record Strategy owns that holds the explanation, with the gap still computed on read. (b) No type: the explanation goes into `decision-record.reasons` when a decision is asked for, and is unheld when none is. (c) A field on Capabilities' `metric-reading`. Recommended: (a). The explanation is a person's claim about one period and is owed whether or not a decision follows. It changed the element's declared output from computed to stored, which is why it was a choice.
3. **What the register says of a computed content.** The sensitivity test of 1.3.3.1 has a null holder and can never get one. (a) Mark it `drop` with a note that the document computes it. (b) Give the register a way to say a content is computed, naming the computation. Recommended: (b), because a computed content is still owed by the document and `drop` says it is not ours to hold. Either way the count of contents with no holder falls from 7 to 0 only after this is settled; this build alone takes it to 1.
4. **`strategic-option`.** (a) A master record Strategy owns, one per option, with `decision-record.candidates[]` pointing at it. (b) More fields on `decision-record.candidates[]`, which is the register's answer today. (c) The draft as written, an event with a judgement written onto it later. Recommended: (a). An option outlives the decision that weighs it, carries a cost over a horizon that a candidate label cannot, and 11 contents in 8 activities ask for it. (c) breaks the class.
5. **`stakeholder-analysis` and `stakeholder-profile`.** (a) Widen Capabilities' `project-stakeholder-register` to cover the whole business. (b) Add Strategy's two drafted types. Recommended: wait for the External Relationships view, because the relationship kind it decides names the profile, and then prefer (a) unless that view needs the profile as a record.
6. **`process-baseline`.** (a) Reuse: a baseline is one `metric-reading` that `metric` names as its baseline, a field on a Capabilities type. (b) The drafted master record. Recommended: (a). The reading already exists and is never rewritten, and the register's own note on 1.3.4.2 says so.
7. **How `strategic-initiative` differs from `project`.** Open before this work and not settled here. It bears on 1.3.5, whose 8 contents the register gives to `project` and its neighbours.
