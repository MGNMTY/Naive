# The record types several functions share

Up: [functions](../README.md)

A proposal. Torian has not agreed it, and no record type is added until he does.
The specification a builder works from is the build record [`shared-record-types`](../../../../../docs/master/builds/shared-record-types.json) and its frozen test [`needed-record-types-shared-test.ts`](../../checks/needed-record-types-shared-test.ts).
It follows the form of [Strategy's page](../strategy/record-types-needed.md) and reuses its four rules, [`needed-record-types.ts`](../../checks/needed-record-types.ts).

## What was measured

Six record types were drafted on December 23 as shared, on the branch `claude/functions-base`, which never reached main.
The function threads each specified their own types on 2026-12-26 and left these six to nobody.
The counts below are read from each function's register on the head of its pull request on 2026-12-26: Marketing and Sales 1776, Customer Service 1835, Supply Chain 1836, Human Capital 1840, Capabilities 1847, External Relationships 1831, Service Delivery 1775.
Those registers are not on this branch yet, so the frozen test finds no rows for them here.

| Drafted type | Contents that wait on it | In |
|---|---|---|
| `service-order` | 15 | Customer Service 11 (6.3.4.1 to 6.3.4.4), Supply Chain 4 (4.4.5.3, 4.4.5.4) |
| `returned-item` | 5 | Customer Service (6.2.4.1, 6.2.4.2, 6.3.2.3, 6.3.4.1) |
| `consent` | 8 | Marketing and Sales 3, Customer Service 2, Human Capital 2 on this type and 1 on a background check's own answer |
| `customer-account` | 37 | Marketing and Sales 36 in 15 activities, Customer Service 1 (6.3.1) |
| `people-program` | 15 | Human Capital 7 (7.1.2.4, 7.1.2.9), Capabilities 8 (13.3.4.6, 13.4.1.3, 13.4.1.12, 13.4.2.6) |
| `relationship` | 56 | Human Capital 24, Marketing and Sales 16, External Relationships 12, Capabilities 2, Service Delivery 1 and Products 1. 184 element files name it as owed. |

No open pull request specifies any of the six.
Each one that names a type names it as waited for: 1835 and 1836 for `service-order`, 1835 for `returned-item`, 1776 and 1835 for `customer-account`, 1840 and 1847 for `people-program`, and every function's register for `consent` and `relationship`.
`legal-opinion` is not here, because Risk and Compliance specified it in pull request 1834.

## The rule the drafts are held to

A record is a fact the business asserts.
It is not a document, not a section of a document, and not a computation: a figure worked out from other records is computed on read and has no type.
Each type has one class (EE-184): `master`, a lasting fact kept as one current record with dated versions; `transactional`, one event that is never updated and is corrected only by a later event; `reference`, a list other records are read against.

A shared type also needs an owner.
The ownership view ([B7](../../../../../docs/master/B7-ownership-and-master-records/README.md)) says a record type belongs to the lowest common ancestor of its writers, never below a process group: written inside one process group it is that group's, across process groups it is the function's, and across functions it is the venture's.
The data model writes a type the venture owns as a type with no function.

## The drafts of December 23, vetted

| Drafted type | Class in the draft | Passes the rule | What the draft lacks that the registers ask for | What the draft holds that fails the rule | Existing type it overlaps | Owner by the rule | Specified here |
|---|---|---|---|---|---|---|---|
| `service-order` | transactional | In part. That a customer agreed to a job is a claim. But the draft keeps every visit inside the order and writes each one onto it later, and an event is never updated. | The customer's own reference for the work. | `visits[]`, each visit a later event written into an earlier one. | The service case, `support-case` of kind service, which the Customer Service view gives the order to. `service-run`, which Service Delivery specifies in pull request 1775, one record for each visit. `shipment.handed_over`, which Supply Chain proposes in 1836. | Not a type. | No. See the next part. |
| `returned-item` | transactional | Yes. That one unit came back, was looked at and ended somewhere is a claim about one event with a case, as `return-authorisation` and `support-case` are. | Nothing. | `repairs[]`, which is work done on a visit and belongs to a run. `offers[]` and `danger`, which no content asks for and which a decision and a recall hold. | `return-authorisation.lines[]`, which holds a product, a quantity and one condition for a line, and `inspection`, which has no kind for a returned item. | Customer Service. Its writers are 6.2.4.1, 6.2.4.2 and 6.3.2.3, in process groups 6.2 and 6.3 of one function. It is not shared. | Yes, with 11 fields. |
| `consent` | transactional | Yes, with one change. One answer one person gave to one use of their details is a claim. The draft writes the day it was taken back onto the answer later, and an event is never updated. | Nothing. | `withdrawn`. Taking a yes back is a later answer of no. | The guest's consent tables of pull request 1723, and `validation-interview.consent`. See "Consent and the guest's consent tables". | The venture. Its writers are 3.2.6.3 and 3.2.7.2, 6.2.2.6 and 6.5.2.1, and 7.2.2.3. | Yes, with 8 fields. |
| `customer-account` | master | Yes. Who looks after a customer, whom to speak to there and the plan for them are lasting claims. | The segment, the day and reason a customer left, the strategy behind a goal, a score for each criterion, and how often a customer is seen: 18 of Marketing and Sales' 36 contents say it "still lacks" a field or holds only part. | `memberships[].unspent`, a balance counted from what a member earned and redeemed. `held_facts[]` and `problems[]`, an inventory and its findings, which no content asks for. | `customer`, a master record of Marketing and Sales with four fields, and `account`, a master record owned by no function. | The venture. Its writers are ten activities of Marketing and Sales and 6.3.1 of Customer Service. | Yes, with 32 fields. |
| `people-program` | master | Yes. That the business runs a program, for whom and with what it gives, is a lasting claim. | What each thing given is worth, how often or when it is given, and what the program costs. | Nothing. | Capabilities' drafted `reward-plan`, which its thread folds into this type, and `loyalty-program`, which rewards customers and never staff. | The venture. Its writers are 7.1.2.4 and 7.1.2.9, and 13.3.4.6 and 13.4.2.6. | Yes, with 17 fields, the three among them. |
| `relationship` | master | Yes. One party in one role to the business is the lasting claim the relationships view decides. | The level of government a body works at, and the fields pull request 1770 added to `partner`. | `standing`, a dated judgement, which External Relationships specifies as `relationship-assessment`. The view says `alignment` is worked out and stored nowhere. | `partner`, which the External Relationships view folds into it, and `account`. | The venture, as the views already say. 184 element files in eleven functions name it as owed. | Yes, with 34 fields. |

Of the six: five pass the rule and are specified, one of them owned by a single function.
One, `service-order`, is not specified.

## Whether service-run covers service-order

It does, together with the service case.
No `service-order` type is needed.

The Customer Service view ([process 6.3.4](../../../../../docs/master/C2-6-customer-service-apqc-6-0/processes-6-3.md)) already says 6.3.4.1 writes "the service case (kind service): the request, the customer's service needs and the service order", and 6.3.4.3 writes progress and completion.
Service Delivery's `service-run` is one visit, session or job: when it was due, who did it, when it started and ended, what fell short and the customer's word that they received it.
So the fifteen contents split three ways.

| Where it goes | Contents | What is missing there |
|---|---|---|
| The service case, `support-case`, which Customer Service owns | 4 of 6.3.4.1 and 6.3.4.2: the references, the customer's go-ahead, each order on the schedule, the parts and equipment each order needs | Fields for Customer Service's own thread: the customer's own reference, who authorised the work and when, what is to be done, its priority, and what it needs. They are in the table of shared changes, not in this test. |
| `service-run` | 6 of 6.3.4.2 and 6.3.4.3, and 1 of 4.4.5.3: who does each order and when, where each stands, who did the work and when they arrived and left, the parts used, whether it was delivered in full, the customer's confirmation, and each try that failed | Three fields its draft lacks: `case`, the service case it serves; `shipment`, the shipment it delivers; and `parts_used[]`. The frozen test asks for them. Its `offer` and `system` are required today, and a repair or a delivery may have neither. |
| `shipment.handed_over`, Supply Chain's proposal in 1836 | 2 of 4.4.5.3: the day and time it was handed over, and who took it with a signature or a photo | Nothing. A run that delivers a shipment points at it and does not repeat that fact. |
| Nothing stored | 6.3.4.4 which orders were completed, left unfinished or failed, and 4.4.5.4 how many succeeded at the first try | Both are counted from the runs. Each try is a run of its own, so a list of tries is stored nowhere. |

`service-run` then has writers in three functions: 5.3.3 and 5.3.4, 6.3.4.2 and 6.3.4.3, and 4.4.5.3.
By the rule the venture owns it, and Service Delivery's draft says Service Delivery does.
That is the owner's to settle, so the frozen test here asks only for its fields and leaves its owner and class to pull request 1775.

## Consent and the guest's consent tables

They collide by name and are the same kind of fact.

Decision EE-563, in force on main, says a guest agrees before a talk that the business records it.
Pull request 1723 keeps that answer in a Postgres table named `consent`, with the exact words read in `consent_wording`, keyed by the invitation.
An answer there is never changed, the newest one counts, and a no ends what an earlier yes agreed to.
`validation-interview.consent` on main holds the same answer a third time, for one interview.

| | The guest's tables (1723) | The drafted `consent` type |
|---|---|---|
| What it is about | One purpose: recording a talk and keeping it | Eight purposes, selling messages and future jobs among them, and none for recording |
| Who answered | The guest of one invitation | Any party |
| Taking it back | A later answer of no | The day written onto the first answer |
| What it guards | The database refuses a recording without a yes | Nothing yet |

Neither covers the other today.
The type is specified here in the tables' shape: `answer` is yes or no, a taking back is a later record, and the schema has no `withdrawn`.
A record type's own table is worked out from its id (pull request 1738), so a `consent` type and the `consent` table of 1723 cannot both keep the name in one database.
Which gives way is an open choice below.

## The types the build record specifies

| Type | Class | Owner | Writers | Contents it holds | Not stored |
|---|---|---|---|---|---|
| `returned-item` | transactional: one unit that came back, with a case | Customer Service | 6.2.4.1 Authorize return, 6.2.4.2 Process return and record reason, 6.3.2.3 Investigate warranty issues | 4 in Customer Service's register | `quantity`. A record is one unit, and how many arrived is counted. |
| `consent` | transactional: one answer on one day | the venture | 3.2.6.3, 3.2.7.2, 6.2.2.6, 6.5.2.1, 7.2.2.3 | 6: Marketing and Sales 2, Customer Service 2, Human Capital 2 | `withdrawn` and `in_force`. Whether a yes still stands is read from the newest answer. |
| `customer-account` | master: what the business keeps to look after one customer | the venture | 3.2.7.4, 3.4.2.4, 3.4.2.6, 3.4.2.11, 3.4.2.12, 3.5.2.1 to 3.5.2.4, 3.5.4.2, 6.3.1 | 19: Marketing and Sales 18, Customer Service 1 | `memberships[].unspent`. |
| `people-program` | master: one program the business runs for its people | the venture | 7.1.2.4, 7.1.2.9, 13.3.4.6, 13.4.2.6 | 13: Human Capital 7, Capabilities 6 | Nothing. |
| `relationship` | master: one party in one role | the venture | 3.2.7.3, 3.4.2.1, nine activities of 7.2, 12.2.1.1, 12.2.1.2, 12.2.2.1, 12.2.2.3, 12.2.3.1 | 29: Marketing and Sales 2, Human Capital 20, External Relationships 7 | `alignment`. |
| `service-run`, fields only | Service Delivery's to say | Service Delivery's to say | 4.4.5.3, 6.3.4.2, 6.3.4.3 | 7: Supply Chain 1, Customer Service 6 | `attempts`. |

That is 71 contents in the five types and 7 more on `service-run`.

```mermaid
flowchart LR
  subgraph CS["Customer Service"]
    A1["6.2.4 and 6.3.2.3"]
    A2["6.2.2.6 and 6.5.2.1"]
    A3["6.3.1"]
    A4["6.3.4.2 and 6.3.4.3"]
  end
  subgraph MS["Marketing and Sales"]
    B1["3.2.6.3 and 3.2.7.2"]
    B2["3.2.7.4, 3.4.2, 3.5.2, 3.5.4.2"]
    B3["3.2.7.3 and 3.4.2.1"]
  end
  subgraph HC["Human Capital"]
    C1["7.2.2.3"]
    C2["7.1.2.4 and 7.1.2.9"]
    C3["7.2 hiring"]
  end
  CAP["Capabilities 13.3.4.6 and 13.4.2.6"]
  ER["External Relationships 12.2"]
  SC["Supply Chain 4.4.5.3"]
  A1 -->|writes| T1["returned-item (transactional, Customer Service)"]
  A2 -->|writes| T2["consent (transactional, the venture)"]
  B1 -->|writes| T2
  C1 -->|writes| T2
  A3 -->|writes| T3["customer-account (master, the venture)"]
  B2 -->|writes| T3
  C2 -->|writes| T4["people-program (master, the venture)"]
  CAP -->|writes| T4
  B3 -->|writes| T5["relationship (master, the venture)"]
  C3 -->|writes| T5
  ER -->|writes| T5
  T3 -->|names| T5
  A4 -->|writes| T6["service-run (Service Delivery specifies it)"]
  SC -->|writes| T6
  T6 -->|names| S["shipment.handed_over"]
  T6 -->|names| K["the service case"]
```

### What each type leaves for a later build

- `returned-item`: the content of 6.3.4.1, the unit the customer hands over, its condition and how to handle it. Its condition would be held, and how to handle it has no field.
- `consent`: the answer a background check needs (7.2.5.1) is on Human Capital's own `background-check`. The content of 3.5.4.2, how the customer wants to be written to and what it has agreed to receive, needs both this type and `customer-account`.
- `customer-account`: the 18 contents of Marketing and Sales that say the draft still lacks a field. The credit limit is Finance's.
- `people-program`: two contents of Capabilities it holds only in part: who takes over when a champion leaves (13.4.1.3) and what follows when a person does not do their part (13.4.1.12), which is a rule and no reward. A right to leave is not a program and stays in the pay plan, as Human Capital and Capabilities both say.
- `relationship`: three new fields Human Capital asks for and this page does not specify: a reward owed for a referral, the application paper, and the hiring step a candidate stands at, which comes near the relationship's own states. Fourteen more contents of Marketing and Sales that name the draft, and five of External Relationships that wait on `relationship-assessment`.

### Fields that move from partner

Pull request 1770 added seven things to `partner` for External Relationships' documents.
`partner` folds into `relationship`, so they are specified there: `standing_wanted`, `owner_since`, `owner_duties`, `member`, `review_due`, `reach` with its five parts, and `checked_on` for each contact, which becomes `speaks_for_them[].checked_on`.

## Shared changes other threads handed over

The build record lists them in one table, `shared_changes`: twenty-six changes to things no single thread owns, each with who asked and where it is written down.
None is built or specified further here.
Six types that Assets waits on and does not own were checked for an owner's draft.

| Type | Owner's draft | Where |
|---|---|---|
| `asset-book-record` | Yes, as no type | Finance (1842) and Assets (1838) both make it fields of `fixed-asset` |
| `variance-explanation` | Yes | Finance, 1842 |
| `supplier-check` | Yes, as no type | Supply Chain (1836) makes it fields of `supplier` |
| `freight-document` | Yes, as no type | Supply Chain (1836) makes it fields of `shipment`, because it is a document |
| `ehs-event` | Yes | Capabilities, 1847. Human Capital's 1840 does not name it. |
| `obligation-assessment` | Yes | Risk and Compliance, 1834 |

Sixteen shared drafts that Assets, Human Capital and External Relationships name still have no owner's draft. The table's last row lists them.

## Open choices for the owner

Each has a recommendation, and none is taken. The specification is written to the recommendation, so a different answer changes the frozen test.

1. **Where the order for a service visit lives.** (a) No new type: the order on the service case, as the Customer Service view says, and each visit a `service-run`. (b) `service-order` as drafted, with its visits inside. (c) A small `service-order` for the order alone, and `service-run` for the visits. Recommended: (a). The view already gives the order to the case, and (b) writes later events into an earlier one.
2. **Who owns `service-run`.** (a) The venture, because 6.3.4.2, 6.3.4.3 and 4.4.5.3 would write it beside 5.3.3 and 5.3.4. (b) Service Delivery, as its view and its draft say, with Customer Service and Supply Chain asking for a run by request. Recommended: (a), because those activities do the visit themselves. Under (a) its `offer` and `system` stop being required for a run that names a case or a shipment. It changes Service Delivery's test in pull request 1775, so that thread is told first.
3. **`returned-item` or more fields on what exists.** (a) The type, one record for each unit. (b) A serial, a lot, a received count and an end on `return-authorisation.lines[]`, with an `inspection` of a new kind for each look. Recommended: (a). A unit has its own serial, its own looks and its own end, and a line has a quantity.
4. **`consent` and the guest's consent.** (a) One kind of fact: the type takes the shape the tables proved, a guest's answer later becomes a `consent` whose purpose is recording, and until then the type's table takes another name. (b) Two things for good: the type is renamed, for example to `contact-permission`. Recommended: (a). An auditor asks one question, who said yes to what, and one type answers it.
5. **`customer-account` beside `customer` and `account`.** (a) The type as specified, owned by the venture, naming its `relationship`; `account` then folds into `relationship`, and `customer` is looked at again. (b) Its fields on `customer`, which Marketing and Sales owns and which `loyalty-program` already says holds a member's standing. (c) Its fields on `account`. Recommended: (a). 37 contents in two registers name it, and under (b) Customer Service's 6.3.1 would write a record of Marketing and Sales.
6. **Where the cost of a people program is stated.** (a) On the program, as Human Capital asks. (b) On a `budget` line, which is Capabilities' register's answer and cannot name a program today. Recommended: (a), with the budget line naming the program later.
7. **Where the level of government lives.** (a) On `relationship`, as External Relationships asks, beside the other facts that hold for one role only. (b) On `party`, because it is true of the body in every role. Recommended: (a) for now. `party` names a body and nothing more, and no register shows one body in two roles.
8. **Where "how the relationship stands now" lives.** (a) On External Relationships' `relationship-assessment`, one dated judgement, with `relationship` keeping only how strong it needs to be. (b) On `relationship.standing`, as the draft had it and as two contents of Marketing and Sales read it. Recommended: (a). A judgement is an event, and writing it onto a master record loses the earlier ones.
