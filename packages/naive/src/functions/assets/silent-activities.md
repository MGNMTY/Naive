# What each silent Assets activity should write

The agreed specification (Torian, December 26, 2026), which these programs follow. [`ask-and-decide.ts`](./ask-and-decide.ts) is the part they share.
[`silent-activities.ts`](./silent-activities.ts) is the specification itself, and [`silent-activities-runs.ts`](./silent-activities-runs.ts) holds the records each run must leave, word for word.

| Test | What it shows | Today |
|---|---|---|
| [`silent-activities-test.ts`](./silent-activities-test.ts) | It runs each real activity alone on a test business. Its tasks write through the door, and every field of every record is compared: with each input good, missing, not good enough, taken back and changed, and after a person has answered. | passes |
| [`silent-activities-run-test.ts`](./silent-activities-run-test.ts) | The test above lets a right build pass and finds each of nine wrong ones, by its own fault. The builds are stand-ins. | passes |
| [`silent-activities-specification-test.ts`](./silent-activities-specification-test.ts) | The specification names real types, fields and values. | passes |

The model and the person are stand-ins, so a run proves what is done with an answer and not that a real model would give it.
A change to an input is put in the files, and the test starts the process again itself. That the change would start it is held only by the trigger the program declares.
While a decision is open the run stays open, and today a change to an input does not wake it. A person has to send it round again, and the test does that.

The register found 23 activities that write no record. 14 of them could, with record types that exist today.

## How such an activity runs

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> open: every input it waits on is there, good and not taken back
  open --> waiting: an input it waits on is taken back
  open --> asked: it writes a request, adds to the maintenance plan or opens a work order
  open --> put_to_a_person: it opens a decision
  put_to_a_person --> done: a person answers, and the answer needs nothing more
  put_to_a_person --> asked: a person answers loan or replace, so a request follows
  asked --> done: the exit check finds each record whole
  done --> waiting: an input it reads changes, so the process starts again
  done --> [*]
```

A missing input that the activity can do without never holds it up. Where its words can say so, they say what was not known.
An activity writes only a record Assets owns, a decision or a request. It asks the owner for any other record. The door refuses an Assets write of a corrective action, a filing, an obligation or an audit. It would take a requirement, a market study or a financial instrument from a task that declares it, and we still ask there, so that one function decides what goes in the record.

## The 14 that are specified

| Activity | What it does | Writes | Waits for | Reads when there |
|---|---|---|---|---|
| 10.1.1.1 | It asks Strategy to record each thing a place must do, traced to the goal behind it. | `request` | goal | strategic-initiative, team-plan |
| 10.1.1.2 | It asks Marketing and Sales for a study of rents, supply and planning rules where the business could work. | `request` | requirement | lease |
| 10.2.1.1 | It adds each large thing to buy, lease or build to the maintenance plan's list of planned purchases. | `maintenance-plan` | maintenance-plan, goal | budget, fixed-asset |
| 10.2.1.3 | It puts to a person how a purchase that cash does not cover is paid for, and asks Finance for the loan when that is the answer. | `decision-record`, `request` | maintenance-plan, budget | none |
| 10.2.2.1 | It puts to a person how a build is contracted: one builder for all of it, or separate trades. | `decision-record` | maintenance-plan | supplier, risk, lease |
| 10.3.1.2 | It writes what the maintenance forecast takes for granted into the maintenance plan. The forecast itself is computed and never stored. | `maintenance-plan` | maintenance-plan, fixed-asset | work-order |
| 10.3.2.7 | It asks Risk and Compliance for a corrective action when a maintenance target is missed. | `request` | maintenance-plan, metric, metric-reading | work-order, contract |
| 10.4.1.2 | It puts to a person whether an old item is kept, repaired, replaced or done without, and asks for a planned purchase when it is replaced. | `decision-record`, `request` | fixed-asset | work-order, maintenance-plan |
| 10.4.9 | It asks Risk and Compliance to file each return an authority wants about the business's assets and waste. | `request` | obligation | fixed-asset, waste-manifest, lease |
| 10.4.10.3 | It asks Risk and Compliance to register the duty to keep watching a place after the business has left it. | `request` | permit | lease, obligation |
| 10.4.11.2 | It asks Risk and Compliance to register each rule that holds for a hazardous material the business keeps. | `request` | hazardous-substance | obligation |
| 10.4.11.4 | It asks Risk and Compliance for an audit of how hazardous materials and waste are kept. | `request` | obligation, hazardous-substance | waste-manifest |
| 10.4.11.5 | It opens a work order to inspect where hazardous material is kept. What is due to leave is computed and never stored. | `work-order` | hazardous-substance | work-order |
| 10.4.11.6 | It puts to a person how a hazardous material leaves, and to whom. | `decision-record` | hazardous-substance | supplier |

## The 9 that are left

| Activity | Why | The type it needs | In short |
|---|---|---|---|
| 10.2.1.2 | it computes, and rightly stores nothing | none | How far each project is from its plan is worked out from project records. Why it is off is Finance's drafted variance-explanation. |
| 10.4.1.1 | it computes, and rightly stores nothing | none | Age and life left are worked out from the asset register each time they are read. |
| 10.1.2.1 | the type it needs came later | `workplace-layout` | Before that no record held the rooms a business needs. |
| 10.2.2.2 | the type it needs came later | `construction-plan` | Before that no record said what must be true for a stage of a build to count as finished. |
| 10.2.2.4 | the type it needs came later | `construction-plan` | Before that no record held what a finished thing must do. |
| 10.2.2.5 | the type it needs came later | `construction-plan` | Before that no record held what each piece of work takes. |
| 10.2.3.1 | the type it needs came later | `construction-plan` | Before that no record held the pieces of work and their order. |
| 10.2.3.2 | the type it needs came later | `construction-plan` | It can ask Supply Chain for a requisition today, but what to ask for is in the construction plan. |
| 10.4.6 | the type it needs came later | `part-disposition` | Before that no record held one part taken from one asset. |

## What this changed in the elements

- 10.1.1.1 and 10.1.1.2 write a request; their elements still list the owed `property-strategy` beside it. A need is a requirement, the market is a market study, and the choice is a decision.
- 10.2.1.1 writes the maintenance plan's list of planned purchases, which holds them today; its element still lists the owed `capital-plan` beside it.
- 10.3.2.7 reads the metric and its reading. The maintenance target names the metric, and its own words cannot be compared by code.
- 10.4.10.3 reads the permit and the lease. Before that it read only the obligation it is meant to ask for.

## Gap table

Two rows are open because Torian has not answered them. Neither is guessed at here.

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../../../../../docs/master/B15-programs/README.md)) |
| 2 | open | when an activity runs again, a changed input rewrites its draft, its open decision or its request nobody answered. What it does to a record a person approved is not settled, and not built. It is one open choice for every process, under "Open: a record that a person already approved" in the page on running again ([pull request 1809](https://github.com/MGNMTY/Naive/pull/1809)) |
| 3 | answered | a change to a field the specification names starts it ([how it runs](#how-such-an-activity-runs)). 10.2.1.1 and 10.3.1.2 write the plan they read, and only fields they do not wait on |
| 4 | answered | it waits, or goes on and says what was not known ([the 14](#the-14-that-are-specified)) |
| 5 | open | not built: nobody answers a request yet, so 10.1.1.2 waits for a requirement that 10.1.1.1 can only ask for |
| 6 | answered | the id comes from what the record is about, so a second arrival writes the same record ([rule 3](./silent-activities.ts)) |
| 7 | answered | a request must cite the records it was made from, and an activity is not done while its decision is open: a person answers it, puts it off or withdraws it ([the test](./silent-activities-test.ts)) |
| 8 | answered | the program's own budget of model calls and its number of tries ([the programs view](../../../../../docs/master/B15-programs/README.md)) |
| 9 | not applicable | nothing leaves the business: each activity asks another function, or a person |
| 10 | answered | a write carries the version it read, and the second is refused ([the tables test](./on-its-own-tables-test.ts)) |
| 11 | answered | what it had written stays as a draft or an open question, and the runner answers finished steps from its journal. No test here kills an activity halfway |
| 12 | answered | code opens a decision and only a person answers it. A work order and a maintenance plan wait as a draft for a person's yes ([the 14](#the-14-that-are-specified)) |

## For Torian to choose

Planned purchases sit in the maintenance plan today, and a `capital-plan` type was drafted for them on December 23. This specification keeps them in the maintenance plan.
