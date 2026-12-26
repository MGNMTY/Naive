# What Finance's silent activities should write

A proposal, not agreed yet.
83 of Finance's 206 activities and processes write no record that exists on main.
Their elements name something no record type holds, such as "credit decision" or "receivables".
This folder says, for each of the 83, which record type that already exists it should write, field by field, and what it does when something it reads is not as it should be.
No element and no program is changed here: what an activity writes is its design, and a person agrees that first.

## What was found

| The activity | How many | What it means |
|---|---|---|
| states a fact and should write it | 49 | It makes a choice (21), asks another part of the business for something (28), or records what was said, signed or found |
| works out figures and states nothing new | 34 | Its result follows from records others wrote, so storing it would keep a second copy that goes stale |

One activity can write two or three types, so the counts overlap.
[Finance's design page](../../../../../../docs/master/C2-9-finance-apqc-9-0/README.md) already says what most of the 83 produce, and the specification follows it.
Where an activity should write something neither the page nor its element names, the write carries `beyondTheDesign` with the reason, and the test refuses one without it.
There are 18 of those, on 13 activities.

## How one activity goes

```mermaid
flowchart LR
  R[A record it reads] --> S{What state is it in?}
  S -- good --> W[Do the work]
  S -- "missing: nobody looked, being made, looked and none, does not apply, may not be seen" --> A[The answer for that reason]
  S -- not good enough, changed, taken back --> A
  A -- go on without it, or another source --> W
  A -- "wait or ask its maker, with a time limit" --> L{Did it come in time?}
  L -- yes --> S
  L -- no --> T[Stop, go on, or ask a person, as the answer says]
  A -- stop --> E[Write nothing and say why]
  A -- start again --> W
  W --> F{Does it state a new fact?}
  F -- yes --> O[Write the record]
  F -- no --> C[Show the figures, store nothing]
```

The states and answers are the ones EE-543 set.
A result that was already approved or sent is never overwritten: the new version waits beside it.

## The files

- `shape.ts` is the shape of one specification, and the helpers that state an answer.
- `9.1.ts` to `9.11.ts` hold the specifications, one file for each process group.
- [`silent-activities.ts`](../../../checks/silent-activities.ts) finds what is wrong with a specification: an activity left out, a field no schema defines, a value from a record it does not read, or a wait with no limit.
- [`silent-activities-test.ts`](../../../checks/silent-activities-test.ts) runs that check and breaks each rule once. It passes.
- [`silent-activities-acceptance-test.ts`](../../../checks/silent-activities-acceptance-test.ts) has one test for each of the 83 and fails for every one of them until the elements and programs are built.
  It reads the element and the program and does not run the process.

```sh
node packages/naive/src/checks/silent-activities-test.ts
node packages/naive/src/checks/silent-activities-acceptance-test.ts
```

## What a person has to choose

The specification states the first answer of each, so nothing waits.

1. **Agreements with a customer who cannot pay** (9.2.4.3, 9.2.4.6).
   Write the signed agreement, the new dates on the bill, and the loan when old bills become one.
   Or keep only the choice and the request for legal help, as the page has it.
2. **What was said** (9.2.4.4, 9.2.5.4, 9.6.1.9, 9.7.2.8).
   Keep the meeting, or the call with the supplier or bank, as a record.
   Or keep only the choice it led to.
3. **What is wrong with a bill** (9.6.1.7, 9.7.2.8).
   Write it on the bill, with how it was settled.
   Or only show it.
4. **An asset nobody can find** (9.3.3.8).
   Write a finding that somebody has to answer.
   Or only ask Assets to correct its register.
5. **How a finished project turned out** (9.4.2.5).
   Write the result on the decision that approved it, and ask for a review where it fell short.
   Or only show the return.
6. **Choosing a bank or broker** (9.7.4.2).
   Write the choice.
   Or only ask for the relationship to be recorded.
7. **Tax** (9.9.1.1, 9.9.2.3, 9.9.2.7).
   Write the tax rules as a policy beside the decision, ask for the foreign return to be filed, and keep the answer on the authority's notice.
   The page has the decision, the drawn-up return and the founder's answer, and says nothing of where they are kept.
8. **The customs code** (9.11.3).
   Ask for it on the inventory item, which is the thing that crosses the border.
   The page asks for it on the product.

## What it cannot say yet

- 12 record types these activities need are drafted or thin and not agreed. `waitsFor` names them, such as the credit review and the collection case.
- `delegation`, `stakeholder-update`, `partner` and `board` have no element that writes them, so a request for one has nobody to answer it.
- `customer` has no field for its credit status, and `inventory-item` has none for its tariff code, so requests from 9.2.1.7 and 9.11.3 have nowhere to land.
- No decision class covers credit, collections, adjustments or a currency hedge, so those decisions name no class.
