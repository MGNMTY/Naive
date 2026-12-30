# Chase an unpaid bill

A founder has a bill that is overdue and paid in part. Process 9.2.4 opens a question, what to do next about it, with what is still owed as a reason. It also calls a meeting on overdue accounts and asks what was said there.

## Sub-features

- `question`: the question names the bill, the day it was due and what is still owed, and offers the first step, a reminder, because nothing the customer said is on record. Works.
- `later-receipt`: a receipt that comes in while the process waits for the founder changes what the open question says. Does not work: the question keeps the old amount.
- `answer`: the founder chooses, and the question is decided in their name. Works.

## How to get to it (user POV)

- Record a bill and a receipt, type `naive process 9.2.4`, then `naive decisions`.

## Driving it with run-use.ts

Preconditions: none.

- **Play it.** The use and its recording are in the folder of process 9.2.4, in `packages/naive/src/functions/finance/`. Run `run-use.ts` on `chase-an-unpaid-bill.use.ts` there. Exit 1 today: 1 of 11 steps fails, the one that reads the question after the second receipt.
- **End state.** The last step shows the question decided, with the step the founder chose.

## Gotchas

- The words of the reasons are saved answers that stand in for a model.
- With no receipt on record the process asks for one first, and a no leaves the bill waiting, because Naive can't yet be told that nobody paid.
