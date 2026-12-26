# What Finance's silent activities should write

A proposal, not agreed yet.
83 of Finance's 206 activities and processes write no record that exists on main.
Their elements name something no record type holds, such as "credit decision" or "receivables".
This folder says, for each of the 83, which record type that already exists it should write, field by field, and what it does when something it reads is not as it should be.
No element and no program is changed here: what an activity writes is its design, and a person agrees that first.

## What was found

| The activity | How many | What it means |
|---|---|---|
| states a fact and should write it | 49 | It opens a question for a person or adds to one (21), asks another part of the business for something (33), or records what was said or found |
| works out figures and states nothing new | 34 | Its result follows from records others wrote, so storing it would keep a second copy that goes stale. The run says each figure |

One activity can write two or three types, so the counts overlap.
[Finance's design page](../../../../../../docs/master/C2-9-finance-apqc-9-0/README.md) already says what most of the 83 produce, and the specification follows it.
Where an activity should write something neither the page nor its element names, the write carries `beyondTheDesign` with the reason, and the test refuses one without it.
There are 17 of those, on 13 activities.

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
- `example.ts` is the shape of a worked example, and `examples/` holds one for each of the 83: a small made up business, what the activity leaves there, and what it does with each input missing, not good enough, changed and taken back.
- [`silent-activities.ts`](../../../checks/silent-activities.ts) finds what is wrong with a specification: an activity left out, a field no schema defines, a value from a record it does not read, or a wait with no limit.
- [`silent-activity-examples-for-tests.ts`](../../../checks/silent-activity-examples-for-tests.ts) finds what is wrong with an example: a state never tried, a record no schema allows, or a field or figure that no state shows.
- [`silent-activities-test.ts`](../../../checks/silent-activities-test.ts) runs both and breaks their rules. It passes.
- [`run-one-activity-for-tests.ts`](../../../checks/run-one-activity-for-tests.ts) runs one activity through the real program, router and files, with a stand-in for the model and for the person, and compares the whole business after every run.
- [`run-one-activity-test.ts`](../../../checks/run-one-activity-test.ts) builds three activities as stand-ins and shows that a right build passes and that each kind of wrong build fails. It passes.
- [`silent-activities-acceptance-test.ts`](../../../checks/silent-activities-acceptance-test.ts) runs each of the 83 on its example. It fails for every one of them until the elements and programs are built.

```sh
node packages/naive/src/checks/silent-activities-test.ts
node packages/naive/src/checks/run-one-activity-test.ts
node packages/naive/src/checks/silent-activities-acceptance-test.ts
node packages/naive/src/checks/silent-activities-acceptance-test.ts 9.2.1.3
```

## What a build has to do to pass

- Leave exactly the records the example has, whole, and no other.
- Say each figure on a line of the run, as the figure's words, a colon and its value as JSON, and store none.
- Take from the model only what the specification leaves to it. The stand-in offers made up values for every other field.
- Leave to a person what only a person can say, and ask for it.
- Leave alone what a person has answered or approved, when an input changes afterwards.

## Who writes what

A decision is only opened here, with `answer` saying what its answer rests on.
Today a person settles every decision.
Naive answers inside the business's own limits once those limits exist (EE-542).

One function owns each record type, so where a fact belongs on another function's record, such as a contract, a policy or a customer call, the activity asks its owner with a request.
The router refuses a direct write of an audit finding, a policy or an authority's notice from Finance.

## What goes beyond the design page, and what settles it

17 writes on 13 activities are not on the page.
None of them is a question of its own, because one of two things settles each.
A person agrees them together with the rest, and the page then changes to match.

| What is written | Activities | What settles it |
|---|---|---|
| the request to record a signed agreement, the new dates on the bill, and the loan that old bills become | 9.2.4.3, 9.2.4.6 | the activity's own document holds them |
| the meeting | 9.2.4.4, 9.2.5.4 | the activity's own document holds what each side said |
| the request to record a call with the supplier or bank | 9.6.1.7, 9.6.1.9, 9.7.2.8 | the activity's own document holds what each side said |
| what is wrong with a bill | 9.6.1.7, 9.7.2.8 | the activity's own document holds it |
| the request to record an asset nobody can find | 9.3.3.8 | the activity's own document holds it, with the explanation |
| how a finished project turned out, on the decision that approved it | 9.4.2.5 | the activity's own document holds what happens now |
| the question which bank or broker to use | 9.7.4.2 | the activity's own document holds who approved it and when |
| the request for the tax rules as a policy, and for the answer on the authority's notice | 9.9.1.1, 9.9.2.7 | the activity's own document holds them |
| the request to file the foreign return | 9.9.2.3 | the return at home is sent on to be filed the same way |

"The activity's own document" is its row in [`document-contents.json`](../document-contents.json), which was researched from real documents of that kind.
A record is a fact the business asserts, so a fact such a document holds is written as a record, by the function that owns it.

The customs code (9.11.3) is asked for on the product, as the page has it.

## What it cannot say yet

- Which of the five reasons an input is missing for: the Naive platform does not tell them apart, so a missing input is tried only as one nobody has made, and the other four answers are words for now.
- That a wait ends after its days: the runner has no time limit on a wait.
- Whether a model would give the right words: a stand-in answers for it.
- A stand-in build wrote meetings (9.2.4.4, 9.2.5.4) and timesheets (9.5.1.2) only with help, because the router lets a function write a record type only where its programs are listed as writing it. A real build has to list them.
- How a wrong bank charge was settled (9.7.2.8) and what a counter saw (9.3.3.8) have no field on main.
- Five things these activities need are not there yet, and `waitsFor` names them: the condition of an asset and the contract of an employee, which other functions drafted, the bill a call or letter is about, how the cost of an asset is spread, and more on a bank account.
- 16 of these activities can use a record type or a field built on 2026-12-26, such as the credit review. The elements name the types they write, and nothing here says yet what fills each field.
- `delegation`, `stakeholder-update`, `partner` and `board` have no element that writes them, so a request for one has nobody to answer it.
- `customer` has no field for its credit status, and `product` has none for its tariff code, so requests from 9.2.1.7 and 9.11.3 have nowhere to land.
- No decision class covers credit, collections, adjustments or a currency hedge, so those decisions name no class.
