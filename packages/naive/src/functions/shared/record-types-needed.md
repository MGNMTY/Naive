# The record types several functions share

Up: [functions](../README.md)

Torian agreed this page on 2026-12-26, with the recommended option on each of its open choices.
Five of the six types are built, in [the venture's catalog](./record-types.json).
The sixth, `returned-item`, is specified here and built by Customer Service in pull request 1835, because all its writers are that function's. Its tests in this build stay red until 1835 lands.
`prioritization-model` has the three fields asked of it, and Strategy's catalog still owns it.
`service-run` waits on Service Delivery's pull request 1775.
`relationship.candidate.requisition` takes an id and names no record type in the data model until Human Capital's `job-requisition` is there (pull request 1840).
The table of a `consent` record is named `consent_answer`, so that the guest's `consent` table of pull request 1723 keeps its name.
The specification it was built from is the build record [`shared-record-types`](../../../../../docs/master/builds/shared-record-types.json), the frozen specification [`needed-record-types-shared.ts`](../../checks/needed-record-types-shared.ts) and its acceptance test [`needed-record-types-shared-test.ts`](../../checks/needed-record-types-shared-test.ts).
It follows the form of [Strategy's page](../strategy/record-types-needed.md) and reuses its eight rules, [`needed-record-types.ts`](../../checks/needed-record-types.ts).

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

One open pull request specifies one of the six: Marketing and Sales' 1854 specifies `customer-account`, so this page does not. See "customer-account and pull request 1854".
No open pull request specifies any of the other five.
Each one that names a type names it as waited for: 1835 and 1836 for `service-order`, 1835 for `returned-item`, 1835 for `customer-account`, 1840 and 1847 for `people-program`, and every function's register for `consent` and `relationship`.
`legal-opinion` is not here, because Risk and Compliance specified it in pull request 1834.

Two more shared drafts of December 23 were measured afterwards, because function threads wait on them and none specified them.
The counts are contents whose note names the drafted type, on the same heads, with IT 1789 and Assets 1838 added.

| Drafted type | Contents that wait on it | In |
|---|---|---|
| `ranking` | 49 | IT 33 in 22 activities, Marketing and Sales 11, Assets 4, Service Delivery 1 |
| `employee-communication` | 27 | Human Capital 10 (7.1.1.7, 7.8.1), Capabilities 11 in 6 activities, IT 5, Marketing and Sales 1 |

Capabilities' register names `employee-communication` for 3 of its 11. The other 8 name its own drafted `change-plan`, which its thread's proposal in pull request 1847 folds into this type.
`interest-declaration` is not here, because External Relationships specified it in pull request 1831.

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
| `customer-account` | master | Yes. Who looks after a customer, whom to speak to there and the plan for them are lasting claims. | The segment, the day and reason a customer left, the strategy behind a goal, a score for each criterion, and how often a customer is seen: 18 of Marketing and Sales' 36 contents say it "still lacks" a field or holds only part. | `memberships[].unspent`, a balance counted from what a member earned and redeemed. `held_facts[]` and `problems[]`, an inventory and its findings, which no content asks for. | `customer`, a master record of Marketing and Sales with four fields, and `account`, a master record owned by no function. | The venture, once 6.3.1 of Customer Service writes it beside the activities of Marketing and Sales. | No. Marketing and Sales specifies it in pull request 1854, and a fact has one specification. |
| `people-program` | master | Yes. That the business runs a program, for whom and with what it gives, is a lasting claim. | What each thing given is worth, how often or when it is given, and what the program costs. | Nothing. | Capabilities' drafted `reward-plan`, which its thread folds into this type, and `loyalty-program`, which rewards customers and never staff. | The venture. Its writers are 7.1.2.4 and 7.1.2.9, and 13.3.4.6 and 13.4.2.6. | Yes, with 17 fields, the three among them. |
| `relationship` | master | Yes. One party in one role to the business is the lasting claim the relationships view decides. | The level of government a body works at, and the fields pull request 1770 added to `partner`. | `standing`, a dated judgement, which External Relationships specifies as `relationship-assessment`. The view says `alignment` is worked out and stored nowhere. | `partner`, which the External Relationships view folds into it, and `account`. | The venture, as the views already say. 184 element files in eleven functions name it as owed. | Yes, with 34 fields. |
| `ranking` | transactional | In part. That named judges gave each thing a score on each criterion on one day is a claim about one event. But the draft also keeps the criteria and their weights, which are settled before anything is scored and read by every later round, and it lets a person revise the event. | Why each item is on the list, and the day each would start to help. | `criteria[]` and `criteria_set_on`, which are a list other records are read against. `items[].answer`, which is a decision. The total, the order and the line where the means run out, which the draft itself says are computed. | `prioritization-model`, which Strategy specifies in pull request 1845, and `decision-record.candidates[]`. See "ranking, the scoring model and a decision's candidates". | The venture. Its writers are 17 activities of IT, 7 of Marketing and Sales, 10.2.1.1 of Assets and 5.2.2.3 of Service Delivery. | Yes, with 28 fields. |
| `employee-communication` | transactional | Yes, with one change. That the business means to tell these groups these things, by these ways, on these days and in these names is a lasting claim. A plan is revised, and an event never is, so its class is master. | Who writes each message. | Nothing. The finished words of a message are no part of it. | The drafted `internal-message`, and on main `marketing-message`, `campaign`, `stakeholder-update` and `press-release`, none of which can address staff. See "employee-communication and internal-message". | The venture. Its writers are 7.1.1.7 and 7.8.1, 8.1.1.1, 8.1.3.5 and 8.6.2.6, and six activities of 13.4, 13.5 and 13.6. | Yes, with 30 fields. |

Of the first six: five pass the rule.
Four are specified here, one of them owned by a single function.
`customer-account` is specified in pull request 1854 and not here.
`service-order` is not a type.
Both of the two measured afterwards are specified here, each with one change to its draft.

## customer-account and pull request 1854

They are the same fact, so there is one specification, and it is the one in pull request 1854.
Both say "what the business keeps in order to look after one customer", both are a master record with the lifecycle `register`, both name the customer's `relationship`, and both store no unspent balance.
An earlier version of this page specified the type with 32 fields and 19 contents. That is withdrawn, and the frozen test no longer names the type.

| This page had | Pull request 1854 has | Verdict |
|---|---|---|
| `relationship` | `relationship` | The same. |
| `owner` | Nothing. The relationship names who holds the customer on our side. | 1854 lacks it on purpose. `relationship.owner` is specified here and holds it. |
| `key.level`, `key.reason` | `care.level` and `care.reason` for the tier (3.5.2.1), `planning.depth` and `planning.reason` for how deeply the two plan together (3.4.2.4) | Covered. 1854 tells two facts apart that this page held in one field. |
| `contacts[].party`, `contacts[].part`, `contacts[].decides` | `contacts[].party`, `contacts[].about`, `contacts[].buying_role`, and `contacts[].known_by` | Covered, under other names. |
| `contact_points[].kind`, `contact_points[].system`, `contact_points[].reference` | The same three, and `contact_points[].person` and `contact_points[].uses` | The same. Neither keeps the detail itself. |
| `contact_wishes.channels`, `contact_wishes.language` | `contacts[].reach.ways`, `contacts[].reach.language`, `contacts[].reach.when` | Covered for each person. 1854 has no wish for the customer as a whole. |
| `memberships[].program`, `number`, `joined_on`, `joined_through`, `left_on` | The same five, and `memberships[].joined_at` | The same. |
| `plan.category` | `category_roles[].category`, `category_roles[].role` | Covered. |
| `plan.goals[].what`, `by`, `quantity`, `metric` | `goals[].statement`, `by`, `target` or `target_amount`, `metric`, and `measure`, `plan`, `strategy`, `good_for_customer` | Covered, and 1854 holds the strategy behind a goal, which this page left for later. |
| `plan.steps[].what`, `side`, `owner`, `due`, `done_on` | `actions[]` with the same five, and `contact`, `from`, `result` | Covered. |
| `plan.means[].side`, `plan.means[].amount.value` | Nothing. The money set aside for a customer is a line of Finance's budget. | 1854 lacks it on purpose. A budget line cannot name a customer today. |
| `plan.review_due`, `plan.changes[].on`, `plan.changes[].what` | `next_review`, `changes[].on`, `changes[].what`, and `changes[].plan`, `changes[].why` | Covered. |
| Not stored: `memberships[].unspent` | Not stored: it is the sum of the `loyalty-entry` records | The same. |
| Nothing | `care.sponsor`, `care.review_on`, `care.ends_if`, `customer_business`, `joint_view[]`, `contact_rhythm[]`, `not_doing[]` | 1854 holds more: 27 contents against 19. |

Of the 19 contents this page held, 1854 closes 16 under its own field names.
Three it does not close.

| Content | Why 1854 does not close it | What is asked |
|---|---|---|
| 3.5.2.4 "The one person on our side who holds the relationship" | It dropped `owner`. | Marketing and Sales' register says the drafted type holds it "as its owner". It is held by `relationship.owner`, so 3.5.2.4 writes the relationship or asks its owner to. |
| 3.4.2.11 "The money set aside for the account" | It dropped `plan.means`. | Finance's `budget` line names the customer account it is for, or the field comes back. |
| 6.3.1 "How to reach the holder: name, address, email and phone", in Customer Service's register | 1854 names thirteen writers, all of Marketing and Sales. | 6.3.1 Register products is named as a writer of `contact_points[]`. |

### Where the rule puts it

With the venture.
Pull request 1854 names thirteen activities of Marketing and Sales in process groups 3.2, 3.3, 3.4 and 3.5, which alone would make it that function's, and it files the type in Marketing and Sales' catalog.
Customer Service's 6.3.1 writes where a product's holder is reached, and its register names this type for it.
A type that two functions write belongs to the venture, which the data model writes as a type with no function.
So the specification is 1854's, and choice 5 below says who owns it. Nothing in pull request 1854 is changed from here.

## ranking, the scoring model and a decision's candidates

`ranking` and `prioritization-model` are two halves of one thing: the model, and one scoring made with it.

| | `prioritization-model` (pull request 1845) | `ranking` as specified here | `ranking` as drafted |
|---|---|---|---|
| What it is | The criteria, what each means, its weight, its scale and anchors, and who set them | One round: each item's score on each criterion, the reason, the evidence, who judged and on what day | Both in one record |
| Class | reference | transactional | transactional, and revised |
| When it is written | Before anything is scored | Each time something is scored | Criteria first, scores later, into the same record |
| Read by | Every later round | The decision made from it | Nothing else |

The registers show the split.
Fifteen of the 49 contents are criteria and weights alone, one more rests on both a criterion and a score, and 8.2.2.1 sets value criteria that 8.2.2.3 and 8.2.6.1 each score with later.
Under the draft those criteria are copied into each ranking and two rankings that should be comparable can differ, which is the reason Strategy's page gives for its own choice.
So the criteria leave `ranking`, each ranking names its `model`, and each score names one of that model's criteria.

Strategy's model was specified for one activity, 1.3.3.1.
IT, Marketing and Sales and Assets set such criteria too, so by the rule the venture owns it, and it lacks three fields for them: `ranks`, what kind of thing it is for; `set_on`, the day the criteria were settled; and `criteria[].goal`, the goal a criterion comes from.
The frozen test asks for those fields and leaves its owner and class to pull request 1845.
Strategy's page puts an initiative's scores and rank on `strategic-initiative`. A round of scoring initiatives is a ranking like any other, and choice 11 below settles it.

`decision-record.candidates[]` is not the same thing.
A candidate is a proposed body or patch of the one record a decision decides (EE-211), with a reason in its favour and evidence, and it has no mark against a criterion.
A ranking weighs things that may be no proposal at all, such as the services in the order they are worked when not all fits (8.7.6.3), and it can stand with no decision.
When a person chooses from a ranking, the ranking names that `decision`, and what is done about each item is the decision's answer and not a field of the ranking.

| Where it goes | Contents | What is missing there |
|---|---|---|
| `ranking` | 31: IT 19, Marketing and Sales 10, Assets 1, Service Delivery 1 | Nothing. |
| `prioritization-model` | 16: IT 13, Marketing and Sales 2, Assets 1. One content of 3.1.2.3 rests on both. | `ranks`, `set_on` and `criteria[].goal`. |
| Nothing yet | 3 | 8.2.2.1, what trying the criteria on finished projects showed, has no field. 10.3.1.1 is scored from `risk.likelihood` and `risk.impact`, so it is worked out. 10.3.1.5, which items to replace, is a decision. |

Marketing and Sales' 3.5.2.1 says Capabilities owns `ranking` and that it would ask for one. No draft of Capabilities' names the type, and here 3.5.2.1 writes its own.

## employee-communication and internal-message

They are two things: the plan, and each message written and sent under it.
The plan says who is to be told what, by which way, on which day and in whose name, and it is revised as dates move.
An internal message is the finished words for one group, and once it has gone out it is an event.
The draft of `internal-message` already says a message "points to" its plan line and does not repeat what the line holds.
So the plan stores no words and no day sent: `messages[].text` and `messages[].sent_on` are not in its schema.

No type on main can hold either.
`marketing-message` is the words of a public page, `campaign` and `channel` aim at a segment of buyers, `stakeholder-update` is for investors and `press-release` for the press.
Main has no message or announcement type for staff.

`internal-message` is not specified here or anywhere.
The registers name it for 15 contents: IT 9, Human Capital 3, and one each in Marketing and Sales, Service Delivery and Risk and Compliance.
Its writers are in several functions, so the venture would own it. `message-receipt`, what became of one message for one person, waits the same way.

Capabilities' thread says of its own `change-plan` that "a plan is a document" and that what people are told is a message.
That reading gives no plan type at all, only messages. Choice 14 below settles it.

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
Torian settled which gives way: the record type keeps its name, and its table is named `consent_answer` ([`table-from-schema.ts`](../../store/postgres/shape/table-from-schema.ts)).

## The types the build record specifies

| Type | Class | Owner | Writers | Contents it holds | Not stored |
|---|---|---|---|---|---|
| `returned-item` | transactional: one unit that came back, with a case | Customer Service | 6.2.4.1 Authorize return, 6.2.4.2 Process return and record reason, 6.3.2.3 Investigate warranty issues | 4 in Customer Service's register | `quantity`. A record is one unit, and how many arrived is counted. |
| `consent` | transactional: one answer on one day | the venture | 3.2.6.3, 3.2.7.2, 6.2.2.6, 6.5.2.1, 7.2.2.3 | 6: Marketing and Sales 2, Customer Service 2, Human Capital 2 | `withdrawn` and `in_force`. Whether a yes still stands is read from the newest answer. |
| `people-program` | master: one program the business runs for its people | the venture | 7.1.2.4, 7.1.2.9, 13.3.4.6, 13.4.2.6 | 13: Human Capital 7, Capabilities 6 | Nothing. |
| `relationship` | master: one party in one role | the venture | 3.2.7.3, 3.4.2.1, nine activities of 7.2, 12.2.1.1, 12.2.1.2, 12.2.2.1, 12.2.2.3, 12.2.3.1 | 29: Marketing and Sales 2, Human Capital 20, External Relationships 7 | `alignment`. |
| `ranking` | transactional: one round of scoring against one model | the venture | 17 activities of IT from 8.1.4.4 to 8.7.6.3, 3.1.1.4, 3.1.1.5, 3.1.2.2, 3.1.2.3, 3.2.7.4, 3.3.3.11, 3.5.2.1, 10.2.1.1, 5.2.2.3 | 31: IT 19, Marketing and Sales 10, Assets 1, Service Delivery 1 | `items[].total`, `items[].place`, `criteria` and `items[].answer`. |
| `employee-communication` | master: the plan of what the business tells its own people | the venture | 7.1.1.7, 7.8.1, 8.1.1.1, 8.1.3.5, 8.6.2.6, 13.4.2.4, 13.5.1.7, 13.5.1.8, 13.5.3.3, 13.5.4.2, 13.6.1.6 | 24: Human Capital 10, IT 5, Capabilities 9 | `messages[].text` and `messages[].sent_on`. |
| `prioritization-model`, fields only | Strategy's to say | Strategy's to say | 11 activities of IT, 3.1.2.3, 10.2.2.1 | 16: IT 13, Marketing and Sales 2, Assets 1 | `sensitivity`. |
| `service-run`, fields only | Service Delivery's to say | Service Delivery's to say | 4.4.5.3, 6.3.4.2, 6.3.4.3 | 7: Supply Chain 1, Customer Service 6 | `attempts`. |

That is 107 contents in the six types, 16 more on `prioritization-model` and 7 more on `service-run`.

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
    B2["thirteen activities of 3.2 to 3.5"]
    B3["3.2.7.3 and 3.4.2.1"]
    B4["3.1.1, 3.1.2, 3.2.7.4, 3.3.3.11, 3.5.2.1"]
  end
  subgraph HC["Human Capital"]
    C1["7.2.2.3"]
    C2["7.1.2.4 and 7.1.2.9"]
    C3["7.2 hiring"]
    C4["7.1.1.7 and 7.8.1"]
  end
  CAP["Capabilities 13.3.4.6 and 13.4.2.6"]
  CAP2["Capabilities 13.4.2.4, 13.5, 13.6.1.6"]
  ITR["IT, 17 activities"]
  ITC["IT 8.1.1.1, 8.1.3.5, 8.6.2.6"]
  AS["Assets 10.2.1.1"]
  SD["Service Delivery 5.2.2.3"]
  ER["External Relationships 12.2"]
  SC["Supply Chain 4.4.5.3"]
  A1 -->|writes| T1["returned-item (transactional, Customer Service)"]
  A2 -->|writes| T2["consent (transactional, the venture)"]
  B1 -->|writes| T2
  C1 -->|writes| T2
  A3 -->|writes| T3["customer-account (Marketing and Sales specifies it in 1854)"]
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
  ITR -->|writes| T7["ranking (transactional, the venture)"]
  B4 -->|writes| T7
  AS -->|writes| T7
  SD -->|writes| T7
  T7 -->|names| PM["prioritization-model (Strategy specifies it in 1845)"]
  T7 -->|names| DR["decision-record"]
  C4 -->|writes| T8["employee-communication (master, the venture)"]
  ITC -->|writes| T8
  CAP2 -->|writes| T8
  IM["internal-message (nobody has specified it)"] -.->|names a line of| T8
```

### What each type leaves for a later build

- `returned-item`: the content of 6.3.4.1, the unit the customer hands over, its condition and how to handle it. Its condition would be held, and how to handle it has no field.
- `consent`: the answer a background check needs (7.2.5.1) is on Human Capital's own `background-check`. The content of 3.5.4.2, how the customer wants to be written to and what it has agreed to receive, needs both this type and `customer-account`.
- `customer-account`: nothing here. Pull request 1854 holds it, and the three contents it does not close are in "customer-account and pull request 1854".
- `people-program`: two contents of Capabilities it holds only in part: who takes over when a champion leaves (13.4.1.3) and what follows when a person does not do their part (13.4.1.12), which is a rule and no reward. A right to leave is not a program and stays in the pay plan, as Human Capital and Capabilities both say.
- `relationship`: three new fields Human Capital asks for and this page does not specify: a reward owed for a referral, the application paper, and the hiring step a candidate stands at, which comes near the relationship's own states. Fourteen more contents of Marketing and Sales that name the draft, and five of External Relationships that wait on `relationship-assessment`.

- `ranking`: the three contents in "ranking, the scoring model and a decision's candidates". A criterion whose score code reads from a record, the draft's `criteria[].read_from`, is asked of nobody yet. The draft's `items[].after`, `items[].bears_on` and `items[].importance` are left out, because no content read here rests on them.
- `employee-communication`: three contents. 13.4.2.4, how each message is checked to have been understood, is a `message-receipt`. 13.5.4.2, who prepares each piece and how far along it is, is the message being written, an `internal-message`. 3.2.6.4 of Marketing and Sales needs both types, and its thread has it ask Human Capital by request. The draft's `groups[].worries`, `groups[].no_desk`, `messages[].asks` and `stops[]` are left out, because no content read here rests on them.

### Fields that move from partner

Pull request 1770 added seven things to `partner` for External Relationships' documents.
`partner` folds into `relationship`, so they are specified there: `standing_wanted`, `owner_since`, `owner_duties`, `member`, `review_due`, `reach` with its five parts, and `checked_on` for each contact, which becomes `speaks_for_them[].checked_on`.

## The shape of each field

A type whose fields are there by name and take anything is not the type specified.
So the specification says, for each field, what it takes and whether a record must carry it, and for a reference the record type it points at.
It also gives records that are right and records that are wrong, and a built type must take the first and refuse the second.
Every record and every group in it is closed, as the repository's schemas are: a field nobody specified is refused.

The shapes are those of the December 23 drafts wherever a draft has the field.
A field the specification does not name is not in the type, even where the draft required it: the look a check of a returned item was (`checks[].look`), how sure the source of a consent is (`source.grade`), how people join a program (`joining.how`, `joining.fair_chance`) and the days a period of a program ran (`periods[].from`, `periods[].to`).
No content read here rests on them, and the owner can ask for any of them back.

Where no draft has the field, the plain reading is taken, decided here and open to the owner like the rest of this page:

| Type | Field | Decided | Why |
|---|---|---|---|
| `consent` | `answer` | `yes` or `no`, and a record must carry it | The guest's consent tables proved that shape, and a taking back is a later answer of no. |
| `people-program` | `gives[].worth` | A sum from nothing up with its currency | What a thing given is worth is money. |
| `people-program` | `gives[].when` | Words | "How often or when" is said in many ways, such as each quarter or after a year. |
| `people-program` | `cost` | A sum from nothing up, its currency, and `per`: `once`, `month`, `quarter` or `year` | A cost means nothing without the stretch of time it is for. |
| `people-program` | `periods[].found` | Words, and a period must carry them | A period is named here only for what was found in it. |
| `relationship` | `government_level` | `local`, `regional`, `national` or `international` | The register groups bodies by level and names no levels. |
| `relationship` | `candidate.choice` | The draft's `chosen`, `in-reserve` and `refused`, and `withdrew` | The content of 7.2.3.4 asks who was turned down or withdrew. |
| `relationship` | the fields moved from `partner` | As pull request 1770 shaped them on `partner` | They move, and do not change. |
| `ranking` | `model` | A reference to `prioritization-model`, and a record must carry it | A ranking keeps no criteria, so it is nothing without its model. |
| `ranking` | `scored_on` | A day, and a record must carry it | A round is one event on one day. The draft let it be left out. |
| `ranking` | `items` | At least one | A round of nothing is no round. |
| `ranking` | `items[].scores[].criterion` | An id, of a criterion inside the model | The criterion is no record of its own, so the data model states no reference for it. |
| `ranking` | `items[].why`, `items[].ready_by` | Words, and a day | Why an item is on the list, and the day it would start to help. |
| `employee-communication` | `messages[].writer` | A reference to `people` | As the draft has the speaker and the checker. |
| `employee-communication` | `messages[].groups`, `messages[].channel`, `channels[].read_by` | Ids, of the plan's own groups and channels | They name items inside the same record. |
| `service-run` | `case`, `shipment`, `parts_used[]` | References to `support-case`, `shipment` and, for each part, `inventory-item` with a quantity from nothing up. A run may leave all three out | A run serves a case or delivers a shipment, and many runs use no part. |
| `prioritization-model` | `ranks`, `set_on`, `criteria[].goal` | The kinds of thing a ranking orders, a day, and a reference to `goal`. A model may leave all three out | Strategy's own right record has none of them, so requiring one would refuse it. |

Words are never empty.
A person is a reference to `people` wherever the drafts made it one. `set_by` on the model stays words, as Strategy specifies it.
`job-requisition` is not in the data model yet: Human Capital specifies it in pull request 1840, and `candidate.requisition` points at it.
A schema cannot tell the id of one record type from the id of another, so where a reference points is held by the data model's references, and a wrong record can only show an id that is not in the form of one.

Of `service-run` and `prioritization-model` only fields are asked.
The fields Service Delivery's draft already has are asked for by name and their shapes are its to say.
The model's own fields keep the shapes of Strategy's specification, which this one reads and does not repeat.
Which other fields a record of either must carry, and the whole records each takes, are the owner's to say.

### `returned-item`

| Field | What it takes | A record must carry it |
|---|---|---|
| `item` | The id of a `inventory-item` | Yes |
| `return` | The id of a `return-authorisation` | No |
| `serial` | Words | No |
| `lot` | The id of a `lot` | No |
| `received_on` | A day | No |
| `checks` | A list of groups | No |
| `checks[].on` | A day | Yes |
| `checks[].by` | The id of a `people` | No |
| `checks[].how` | Words | No |
| `checks[].condition` | One of `as-new`, `used`, `repairable`, `beyond-repair` | Yes |
| `ended` | A group | No |
| `ended.where` | One of `stock`, `customer`, `supplier`, `used-for-parts`, `recycled`, `scrapped` | Yes |
| `ended.on` | A day | Yes |

### `consent`

| Field | What it takes | A record must carry it |
|---|---|---|
| `party` | The id of a `party` | Yes |
| `purpose` | One of `selling-messages`, `loyalty-program`, `feedback`, `future-jobs`, `service-contact`, `data-use`, `paperless-documents`, `other` | Yes |
| `answer` | One of `yes`, `no` | Yes |
| `means` | A list, each one of `email`, `phone-call`, `automatic-or-recorded-call`, `text-message`, `messaging-app`, `post`, `in-person` | No |
| `answered_on` | A day | Yes |
| `source` | A group | Yes |
| `source.way` | One of `web-form`, `email`, `phone`, `text-message`, `messaging-app`, `paper`, `in-person` | Yes |
| `told` | A group | No |
| `told.wording` | Words | Yes |
| `loyalty_program` | The id of a `loyalty-program` | No |

### `people-program`

| Field | What it takes | A record must carry it |
|---|---|---|
| `name` | Words | Yes |
| `kind` | One of `recruiting`, `onboarding`, `development`, `high-performer`, `leadership`, `succession`, `inclusion`, `engagement`, `services`, `change`, `knowledge`, `other` | Yes |
| `purpose` | Words | Yes |
| `reaches` | A group | No |
| `reaches.whom` | Words | Yes |
| `joining` | A group | No |
| `joining.grounds` | Words | No |
| `joining.picked_by` | A list, each the id of a `role` | No |
| `gives` | A list of groups | No |
| `gives[].kind` | One of `recognition`, `task`, `guidance`, `service`, `event`, `introduction`, `information` | Yes |
| `gives[].what` | Words | Yes |
| `gives[].worth` | A group | No |
| `gives[].worth.value` | A number from nothing up | Yes |
| `gives[].worth.currency` | An ISO 4217 currency code | Yes |
| `gives[].when` | Words | No |
| `cost` | A group | No |
| `cost.value` | A number from nothing up | Yes |
| `cost.currency` | An ISO 4217 currency code | Yes |
| `cost.per` | One of `once`, `month`, `quarter`, `year` | Yes |
| `periods` | A list of groups | No |
| `periods[].found` | Words | Yes |
| `run_by` | A list of groups | No |
| `run_by[].part` | One of `owns`, `runs`, `guides`, `backs`, `hears` | Yes |
| `run_by[].person` | The id of a `people` | No |

### `relationship`

| Field | What it takes | A record must carry it |
|---|---|---|
| `party` | The id of a `party` | Yes |
| `role` | One of `cofounder`, `employee`, `advisor`, `customer`, `investor`, `lender`, `board-member`, `partner`, `supplier`, `government-body`, `association`, `union`, `journalist`, `community` | Yes |
| `why_them` | Words | No |
| `owner` | The id of a `people` | No |
| `owner_since` | A day | No |
| `owner_duties` | A list, each words | No |
| `standing_wanted` | One of `weak`, `sound`, `strong` | No |
| `member` | Words | No |
| `review_due` | A day | No |
| `government_level` | One of `local`, `regional`, `national`, `international` | No |
| `speaks_for_them` | A list of groups | No |
| `speaks_for_them[].person` | The id of a `party` | Yes |
| `speaks_for_them[].part` | Words | No |
| `speaks_for_them[].checked_on` | A day | No |
| `reach` | A group | No |
| `reach.medium` | One of `print`, `broadcast`, `online`, `podcast`, `newsletter`, `social`, `other` | No |
| `reach.area` | Words | No |
| `reach.audience` | Words | No |
| `reach.size` | A whole number from nothing up | No |
| `reach.read_on` | A day | No |
| `found` | A group | No |
| `found.way` | One of `they-came`, `referral`, `introduction`, `event`, `search`, `public-list`, `agency`, `other` | Yes |
| `found.where` | Words | No |
| `found.referred_by` | The id of a `people` | No |
| `found.introduced_by` | The id of a `relationship` | No |
| `gains` | A group | No |
| `gains.us` | Words | No |
| `gains.them` | Words | No |
| `keep_until` | A day | No |
| `candidate` | A group | No |
| `candidate.requisition` | The id of a `job-requisition` | No |
| `candidate.applied_on` | A day | No |
| `candidate.skills` | A list, each the id of a `skill` | No |
| `candidate.wants` | Words | No |
| `candidate.worked_here_before` | Yes or no | No |
| `candidate.choice` | One of `chosen`, `in-reserve`, `refused`, `withdrew` | No |
| `candidate.reason` | Words | No |
| `candidate.told_on` | A day | No |
| `candidate.ask_again_for` | Words | No |

### `ranking`

| Field | What it takes | A record must carry it |
|---|---|---|
| `name` | Words | Yes |
| `ranks` | One of `market-opportunity`, `it-opportunity`, `outcome`, `project`, `risk`, `opportunity`, `maintenance-task`, `other` | Yes |
| `model` | The id of a `prioritization-model` | Yes |
| `scored_on` | A day | Yes |
| `judges` | A list of groups | No |
| `judges[].person` | The id of a `people` | No |
| `judges[].role` | The id of a `role` | No |
| `method` | A group | No |
| `method.technique` | One of `figures`, `scenarios`, `site-visit`, `expert-panel`, `judgement` | Yes |
| `items` | A list of groups, at least 1 | Yes |
| `items[].id` | An id, in the form every id has | Yes |
| `items[].name` | Words | Yes |
| `items[].record` | Words | No |
| `items[].why` | Words | No |
| `items[].scores` | A list of groups | No |
| `items[].scores[].criterion` | An id, in the form every id has | Yes |
| `items[].scores[].score` | A number | Yes |
| `items[].scores[].why` | Words | No |
| `items[].scores[].evidence` | A list, each words | No |
| `items[].cost` | A group | No |
| `items[].cost.value` | A number | Yes |
| `items[].cost.currency` | An ISO 4217 currency code | Yes |
| `items[].work_days` | A number from nothing up | No |
| `items[].ready_by` | A day | No |
| `items[].moved` | A group | No |
| `items[].moved.place` | A whole number from 1 up | Yes |
| `items[].moved.why` | Words | Yes |
| `items[].moved.by` | The id of a `people` | Yes |
| `means` | A group | No |
| `means.budget` | The id of a `budget` | No |
| `means.money` | A group | No |
| `means.money.value` | A number | Yes |
| `means.money.currency` | An ISO 4217 currency code | Yes |
| `means.work_days` | A number from nothing up | No |
| `replaces` | The id of a `ranking` | No |
| `decision` | The id of a `decision-record` | No |

### `employee-communication`

| Field | What it takes | A record must carry it |
|---|---|---|
| `title` | Words | Yes |
| `period` | A group | Yes |
| `period.starts` | A day | Yes |
| `period.ends` | A day | No |
| `aim` | Words | Yes |
| `serves` | A group | No |
| `serves.project` | The id of a `project` | No |
| `serves.change_request` | The id of a `change-request` | No |
| `serves.services` | A list, each the id of a `service` | No |
| `serves.goals` | A list, each the id of a `goal` | No |
| `groups` | A list of groups | No |
| `groups[].id` | An id, in the form every id has | Yes |
| `groups[].name` | Words | Yes |
| `groups[].units` | A list, each the id of a `org-unit` | No |
| `groups[].roles` | A list, each the id of a `role` | No |
| `channels` | A list of groups | No |
| `channels[].id` | An id, in the form every id has | Yes |
| `channels[].name` | Words | Yes |
| `channels[].way` | One of `in-person`, `meeting`, `course`, `visit`, `email`, `chat`, `app`, `website`, `paper`, `post`, `notice-board`, `other` | Yes |
| `channels[].read_by` | A list, each an id, in the form every id has | No |
| `channels[].keeper` | The id of a `people` | No |
| `messages` | A list of groups | No |
| `messages[].id` | An id, in the form every id has | Yes |
| `messages[].groups` | A list, each an id, in the form every id has | Yes |
| `messages[].says` | Words | Yes |
| `messages[].reason` | Words | No |
| `messages[].channel` | An id, in the form every id has | No |
| `messages[].speaker` | The id of a `people` | No |
| `messages[].writer` | The id of a `people` | No |
| `messages[].checker` | The id of a `people` | No |
| `messages[].moment` | One of `before`, `during`, `after` | No |
| `messages[].send_on` | A day | No |
| `messages[].repeats` | One of `once`, `daily`, `weekly`, `monthly`, `quarterly`, `yearly` | No |
| `messages[].help` | Words | No |
| `replaces` | The id of a `employee-communication` | No |

### `service-run`

| Field | What it takes | A record must carry it |
|---|---|---|
| `case` | The id of a `support-case` | No |
| `shipment` | The id of a `shipment` | No |
| `parts_used` | A list of groups | No |
| `parts_used[].item` | The id of a `inventory-item` | Yes |
| `parts_used[].quantity` | A number from nothing up | Yes |
| `status` | Its owner's to say | No |
| `due` | Its owner's to say | No |
| `due_end` | Its owner's to say | No |
| `performers` | Its owner's to say | No |
| `started_at` | Its owner's to say | No |
| `ended_at` | Its owner's to say | No |
| `shortfall` | A group | No |
| `shortfall.what` | Its owner's to say | No |
| `shortfall.cause` | Its owner's to say | No |
| `confirmed_by` | Its owner's to say | No |
| `confirmed_on` | Its owner's to say | No |

### `prioritization-model`

| Field | What it takes | A record must carry it |
|---|---|---|
| `ranks` | One of `market-opportunity`, `it-opportunity`, `outcome`, `project`, `risk`, `opportunity`, `maintenance-task`, `other` | No |
| `set_on` | A day | No |
| `criteria` | A list of groups, at least 1 | Yes |
| `criteria[].goal` | The id of a `goal` | No |
| `criteria[].id` | An id, in the form every id has | Yes |
| `criteria[].definition` | Words | Yes |
| `criteria[].weight` | A number from nothing up | Yes |
| `criteria[].scale` | A group | Yes |
| `criteria[].scale.lowest` | A whole number | Yes |
| `criteria[].scale.highest` | A whole number | Yes |
| `criteria[].anchors` | A list of groups, at least 1 | Yes |
| `criteria[].anchors[].score` | A whole number | Yes |
| `criteria[].anchors[].means` | Words | Yes |
| `set_by` | Words | Yes |

## Shared changes other threads handed over

The build record lists them in one table, `shared_changes`: forty-two changes to things no single thread owns, each with who asked, the pull request it comes from and where it is written down.
None is built or specified further here, and a row says "not checked here" where this page took another thread's word.

What arrived after the first version of this page:

| From | What it asks | On |
|---|---|---|
| Marketing and Sales, 1854 | A statechart or an entry with a reason for four types with a status: `customer-account`, `partner-agreement`, `customer-contract`, `partner-course` | `graph-coverage.json` |
| Marketing and Sales, 1853 | A person can give a field a new record must have, a wait has a time limit, and an option can be added to a decided question. Not checked here. | the runner and `packages/naive/src/engine/decisions.ts` |
| Marketing and Sales, 1853 | A yes that changes one package changes that package and not the whole price list. Not checked here. | `packages/naive/src/engine/decisions.ts` |
| Human Capital, 1840 | `found.reward_due`, `candidate.application`, `candidate.stage` | `relationship` |
| This page, from 1834, 1789 and 1845 | One shared shape and test for "a record type asked for" in place of each thread's own copy, when the types are written | `needed-record-types.ts` |
Six types that Assets waits on and does not own were checked for an owner's draft.

| Type | Owner's draft | Where |
|---|---|---|
| `asset-book-record` | Yes, as no type | Finance (1842) and Assets (1838) both make it fields of `fixed-asset` |
| `variance-explanation` | Yes | Finance, 1842 |
| `supplier-check` | Yes, as no type | Supply Chain (1836) makes it fields of `supplier` |
| `freight-document` | Yes, as no type | Supply Chain (1836) makes it fields of `shipment`, because it is a document |
| `ehs-event` | Yes | Capabilities, 1847. Human Capital's 1840 does not name it. |
| `obligation-assessment` | Yes | Risk and Compliance, 1834 |

Fourteen shared drafts that Assets, Human Capital and External Relationships name still have no owner's draft. The table's last row lists them. `ranking` and `employee-communication` were among them and are specified here now.

## What was agreed on each choice

Torian agreed all fourteen on 2026-12-26, each at its recommended option. The specification is written to those options.

1. **Where the order for a service visit lives.** (a) No new type: the order on the service case, as the Customer Service view says, and each visit a `service-run`. (b) `service-order` as drafted, with its visits inside. (c) A small `service-order` for the order alone, and `service-run` for the visits. Recommended: (a). The view already gives the order to the case, and (b) writes later events into an earlier one.
2. **Who owns `service-run`.** (a) The venture, because 6.3.4.2, 6.3.4.3 and 4.4.5.3 would write it beside 5.3.3 and 5.3.4. (b) Service Delivery, as its view and its draft say, with Customer Service and Supply Chain asking for a run by request. Recommended: (a), because those activities do the visit themselves. Under (a) its `offer` and `system` stop being required for a run that names a case or a shipment. It changes Service Delivery's test in pull request 1775, so that thread is told first.
3. **`returned-item` or more fields on what exists.** (a) The type, one record for each unit. (b) A serial, a lot, a received count and an end on `return-authorisation.lines[]`, with an `inspection` of a new kind for each look. Recommended: (a). A unit has its own serial, its own looks and its own end, and a line has a quantity.
4. **`consent` and the guest's consent.** (a) One kind of fact: the type takes the shape the tables proved, a guest's answer later becomes a `consent` whose purpose is recording, and until then the type's table takes another name. (b) Two things for good: the type is renamed, for example to `contact-permission`. Recommended: (a). An auditor asks one question, who said yes to what, and one type answers it.
5. **Who owns `customer-account`.** Its one specification is pull request 1854's, which takes the place of `customer` and keeps `account` for a login. (a) The venture, with 6.3.1 of Customer Service writing `contact_points[]` beside the thirteen activities of Marketing and Sales. (b) Marketing and Sales, as 1854 files it, with 6.3.1 asking by request. Recommended: (a). 6.3.1 takes the holder's details itself when a product is registered, and a request for every registration puts a second step where the customer is waiting. It changes the catalog 1854 files the type in and adds a writer there, so that thread is told first.
6. **Where the cost of a people program is stated.** (a) On the program, as Human Capital asks. (b) On a `budget` line, which is Capabilities' register's answer and cannot name a program today. Recommended: (a), with the budget line naming the program later.
7. **Where the level of government lives.** (a) On `relationship`, as External Relationships asks, beside the other facts that hold for one role only. (b) On `party`, because it is true of the body in every role. Recommended: (a) for now. `party` names a body and nothing more, and no register shows one body in two roles.
8. **Where "how the relationship stands now" lives.** (a) On External Relationships' `relationship-assessment`, one dated judgement, with `relationship` keeping only how strong it needs to be. (b) On `relationship.standing`, as the draft had it and as two contents of Marketing and Sales read it. Recommended: (a). A judgement is an event, and writing it onto a master record loses the earlier ones.
9. **`ranking` and `prioritization-model`.** (a) Two halves of one thing: the model a reference record with the criteria, and a ranking one round of scoring that names its model. (b) `ranking` as drafted, criteria inside, and no `prioritization-model`, which is the second option of Strategy's own first choice. (c) Two separate things: the model for Strategy's initiatives only, and a ranking with its own criteria for everyone else. Recommended: (a). Criteria are set before anything is scored and read by every later round, and 8.2.2.1 sets criteria that two other activities score with. Under (b) or (c) the `criteria` fields come back into `ranking` and the cases asked of `prioritization-model` leave the frozen test.
10. **Who owns `prioritization-model`.** (a) The venture, because 11 activities of IT, 3.1.2.3 and 10.2.2.1 set criteria beside Strategy's 1.3.3.1. (b) Strategy, as pull request 1845 specifies it, with every other function keeping its criteria somewhere else. Recommended: (a). It changes the owner in Strategy's frozen test, so that thread is told first. This test leaves the owner to it.
11. **Where an initiative's scores live.** (a) On a `ranking` of initiatives, as for every other function. (b) On `strategic-initiative.scores[]` and `rank`, as Strategy's page has it. Recommended: (a). A score is one judge's claim on one day, writing it onto a master record loses the earlier rounds, and a rank is worked out. It changes nothing in either frozen test, because Strategy's page leaves those two fields outside its specification.
12. **`ranking` beside `decision-record.candidates[]`.** (a) Its own type, which names the decision made from it. (b) A score, a cost and a day on each candidate. Recommended: (a). A candidate is a proposed body or patch of the record a decision decides, and a ranking also orders things nobody proposes to change and can stand with no decision. IT's ask for `candidates[].serves` stays a separate change.
13. **Who owns `employee-communication`.** (a) The venture, because IT's 8.1.3.5 and 8.6.2.6 and six activities of Capabilities each draw up a plan beside Human Capital's 7.8.1. (b) Human Capital, whose process group 7.8 is employee communication, with the others asking by request, as Marketing and Sales' 3.2.6.4 already does. Recommended: (a). Those activities write the plan for their own change themselves. Under (b) the owner in the frozen test becomes human-capital and fourteen contents of IT and Capabilities are held through a request.
14. **A plan, or only messages.** (a) `employee-communication` is the plan, a master record with its planned lines, and each message written and sent is an `internal-message`. (b) No plan type: one record for each message from planned to sent, and the plan is a document made from them, which is how Capabilities' thread reads its own `change-plan`. Recommended: (a). The aim, the groups and the ways belong to no single message, Human Capital's register names `employee-communication.aim` and `messages[]` field by field, and a record that is planned, rewritten and then sent is no event. Under (b) the type here goes and `internal-message` is specified in its place.
