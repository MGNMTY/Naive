# What Finance's silent activities write

An activity is called silent here when it named something no record type holds, such as "credit decision" or "receivables", so it wrote nothing.
This folder says, for 73 of Finance's activities, which record type each one writes, field by field, and what it does when something it reads is not as it should be.
The elements and programs of all 73 are built to it, in the folders of the process groups beside this one.
What they share is in Finance's own folder: `records-of-a-run.ts` reads records, `figures-and-words.ts` says figures and holds a model's words to them, `asks-for-records.ts` asks another owner for a record, and `open-questions.ts` puts a question to a person.

## What each kind of activity leaves

| The activity | How many | What it means |
|---|---|---|
| states a fact and writes it | 45 | It asks another part of the business for something (32), opens a question for a person or adds to one (19), or records what was said or found |
| works out figures and states nothing new | 28 | Its result follows from records others wrote, so storing it would keep a second copy that goes stale. The run says each figure |

One activity can write two or three types, so the counts overlap.
[Finance's design page](../../../../../../docs/master/C2-9-finance-apqc-9-0/README.md) says what most of them produce, and the specification follows it.
Where an activity writes something neither the page nor its element named, the write carries `beyondTheDesign` with the reason, and the test refuses one without it, unless the test itself lists it as named by the page or a decision.

## The ten that are left

`LEFT` in [`index.ts`](./index.ts) names each one and what it needs first.
All ten rest on what a person earns or when a person was away, so they wait for a rule on who may see that.

| Left | What it needs |
|---|---|
| the hours a person worked, leave, overtime and the share of paid time (9.5.1.2 to 9.5.1.5) | a rule for who may see a person's leave |
| the payroll tax plan, its upkeep, the yearly pay statement and the tax return (9.5.3.1, 9.5.3.2, 9.5.3.4, 9.5.3.5) | a rule for who may see what a person earns, and the record types that keep it |
| what a product and an activity cost (9.1.3.4, 9.1.5.6) | the same rule, because both costs rest on pay |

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
A result that was already approved or sent is never overwritten.
Where something new has to be asked, it waits beside the answer; otherwise the answer stands and the run says what has changed.

## The files

- [`what-an-activity-writes.ts`](./what-an-activity-writes.ts) is the shape of one specification and of its worked example, with the helpers that state an answer.
- `9.1.ts` to `9.11.ts` hold the specifications, one file for each process group.
- `examples/` holds a worked example for each of the 73: a small made up business, what the activity leaves there, and what it does with each input missing, not good enough, changed and taken back.
- [`silent-activities-for-tests.ts`](./silent-activities-for-tests.ts) finds what is wrong with a specification: an activity neither specified nor left, a field no schema defines, a value from a record it does not read, or a wait with no limit.
- [`silent-activity-examples-for-tests.ts`](./silent-activity-examples-for-tests.ts) finds what is wrong with an example: a state never tried, a record no schema allows, or a field or figure that no state shows.
- [`silent-activities-test.ts`](./silent-activities-test.ts) runs both and breaks their rules.
- [`run-one-activity-for-tests.ts`](./run-one-activity-for-tests.ts) runs one activity on the real runner and door, in a program that holds that activity alone, on files or on a real Postgres, with a stand-in for the model and for the person, and compares the whole business after every run.
- [`run-one-activity-test.ts`](./run-one-activity-test.ts) and [`run-one-finance-activity-test.ts`](./run-one-finance-activity-test.ts) build activities as stand-ins and show that a right build passes and that each kind of wrong build fails.
- [`silent-activities-acceptance-test.ts`](./silent-activities-acceptance-test.ts) runs each of the 73 on its example.
- [`silent-activities-on-postgres-test.ts`](./silent-activities-on-postgres-test.ts) runs the same 73 on a real Postgres, in three processes that each start their own.
- [`every-activity-is-run-test.ts`](./every-activity-is-run-test.ts) fails when the parts in which the suite runs those two tests leave an activity out or name it twice.
- [`silent-activities-beside-other-forecasts-test.ts`](./silent-activities-beside-other-forecasts-test.ts) runs the ones that read a forecast in a business where other functions keep forecasts too.

```sh
node packages/naive/src/functions/finance/silent-activities/silent-activities-test.ts
node packages/naive/src/functions/finance/silent-activities/silent-activities-acceptance-test.ts
node packages/naive/src/functions/finance/silent-activities/silent-activities-acceptance-test.ts 9.2.1.3
node packages/naive/src/functions/finance/silent-activities/silent-activities-on-postgres-test.ts
```

## What a build has to do to stay green

- Leave exactly the records the example has, whole, and no other.
- Say each figure on a line of the run, as the figure's words, a colon and its value as JSON, and store none.
- Take from the model only what the specification leaves to it. The stand-in offers made up values for every other field.
- Leave to a person what only a person can say, and ask for it.
- Leave alone what a person has answered or approved, when an input changes afterwards.

## Who writes what

A decision is only opened here, with `answer` saying what its answer rests on.
Today a person settles every decision.
Naive answers inside the business's own limits once those limits exist (EE-542).

Where a fact belongs on another function's record, such as a contract, a policy or a customer call, the activity asks that function with a request.
Each one about a record is named after it ([`request-id.ts`](../../../engine/program/request-id.ts), EE-609, EE-600), and one for a period carries the period's last day, so a filing day that moves names no second request.
The router refuses a direct write of an audit finding, a policy or an authority's notice from Finance.

## What goes beyond the design page, and what settles it

17 writes on 13 activities were not on the page when the specification was written.
None of them is a question of its own, because one of two things settles each.
The page now says what each of the 13 writes.

| What is written | Activities | What settles it |
|---|---|---|
| the request to record a signed agreement, the new dates on the bill, and the loan that old bills become | 9.2.4.3, 9.2.4.6 | the activity's own document holds them |
| the meeting | 9.2.4.4, 9.2.5.4 | the activity's own document holds what each side said |
| the request to record a call with the supplier or bank | 9.6.1.7, 9.6.1.9, 9.7.2.8 | the activity's own document holds what each side said |
| what is wrong with a bill | 9.6.1.7, 9.7.2.8 | the activity's own document holds it |
| the request to record an asset nobody can find | 9.3.3.8 | the activity's own document holds it, with the explanation |
| how a finished project turned out, on the decision that approved it | 9.4.2.5 | the activity's own document holds what was reached beside what was promised |
| the question which bank or broker to use | 9.7.4.2 | the activity's own document holds who approved it and when |
| the request for the tax rules as a policy, and for the answer on the authority's notice | 9.9.1.1, 9.9.2.7 | the activity's own document holds them |
| the request to file the foreign return | 9.9.2.3 | the return at home is sent on to be filed the same way |

"The activity's own document" is its row in [`document-contents.json`](../document-contents.json), which was researched from real documents of that kind.
A record is a fact the business asserts, so a fact such a document holds is written as a record, by the function that owns it.

The customs code (9.11.3) is asked for on the product, as the page has it.

## What it cannot say yet

- Which of the five reasons an input is missing for: Naive does not tell them apart, so a missing input is tried only as one nobody has made, and the other four answers are words for now.
- That a wait ends after its days: the runner has no time limit on a wait.
- Whether a model would give the right words: a stand-in answers for it.
- What the count of the assets found (9.3.3.8): it is kept as an asset condition, and this activity does not read one.
- Whether what a request asked for was done, where the activity reads no record of it. Such a request counts as done once somebody answers it.
