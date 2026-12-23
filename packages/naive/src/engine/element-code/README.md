# element-code

Up: [engine](../README.md)

## What this is

The hand-written code steps of the 13 functions, gathered in one place so they outlived the old workflow modules.
A code step is Effect code that settles a step by rule: a body decides a step whose engine is `code`, and a test
decides whether a step to consider is needed at all. Code decides and a model only answers, so this code was kept when
the workflow content written before the master design was deleted (plan row D2 of the five-step pass of 2026-12-15).

Each file ends in `CODE_STEPS`, one entry per step that uses a body or a test: the APQC element it serves (the step's
activity, else the workflow's process, else `null` for an intake or review that names neither), the workflow and step it
came from, its kind and the function itself. The element programs attach each entry by those keys (plan row B4,
[`../program/`](../program/README.md)): a test to its activity's `when`, a body as a rule task, and one that names a
process to that program's `unplaced` list. The entries that name no element, the intakes' and reviews' steps, wait on
the intake and review mapping and are listed in [`programs.json`](../../checks/programs.json).

`CodeStep`, the shape of a rule, and `codeStep`, the lookup a program attaches one by, are in [`../program/code.ts`](../program/code.ts).
[`../../functions/code-steps.ts`](../../functions/code-steps.ts) lists every rule of the 13 functions, so the engine imports none of them.
Customer service no longer has a file here: its rules are in its own element folders ([its README](../../functions/customer-service/README.md)).

## Where things are

| Path | Holds |
|---|---|
| [`assets.ts`](./assets.ts) | 1 code step |
| [`capabilities.ts`](./capabilities.ts) | 5 code steps |
| [`external-relationships.ts`](./external-relationships.ts) | 4 code steps |
| [`finance.ts`](./finance.ts) | 17 code steps |
| [`human-capital.ts`](./human-capital.ts) | 4 code steps |
| [`it.ts`](./it.ts) | 9 code steps |
| [`marketing-and-sales.ts`](./marketing-and-sales.ts) | 8 code steps |
| [`products.ts`](./products.ts) | 4 code steps |
| [`risk-and-compliance.ts`](./risk-and-compliance.ts) | 10 code steps |
| [`service-delivery.ts`](./service-delivery.ts) | 5 code steps |
| [`strategy.ts`](./strategy.ts) | 15 code steps |
| [`supply-chain.ts`](./supply-chain.ts) | 6 code steps |

## Run and test

- Each function's `<id>-test.ts` beside its code runs its bodies and tests on an in-memory business and, where it has
  one, on the coaching example venture, and checks that every `CODE_STEPS` entry runs a function the file exports
  under that function's own steps, with no step and kind named twice. `node test.ts` runs them, or one at a time:
  `node packages/naive/src/engine/element-code/assets-test.ts`,
  `node packages/naive/src/engine/element-code/capabilities-test.ts`,
  `node packages/naive/src/engine/element-code/customer-service-test.ts`,
  `node packages/naive/src/engine/element-code/external-relationships-test.ts`,
  `node packages/naive/src/engine/element-code/finance-test.ts`,
  `node packages/naive/src/engine/element-code/human-capital-test.ts`,
  `node packages/naive/src/engine/element-code/it-test.ts`,
  `node packages/naive/src/engine/element-code/marketing-and-sales-test.ts`,
  `node packages/naive/src/engine/element-code/products-test.ts`,
  `node packages/naive/src/engine/element-code/risk-and-compliance-test.ts`,
  `node packages/naive/src/engine/element-code/service-delivery-test.ts`,
  `node packages/naive/src/engine/element-code/strategy-test.ts` (with the competitor review's rules) and
  `node packages/naive/src/engine/element-code/supply-chain-test.ts`.
- Finance's two asset steps run what the exported `assetsRecorded` builds, so `finance-test.ts` checks those two
  entries by what they return rather than by export.

## How it connects

- Called by: the programs in `functions/<id>/programs/`, through [`../program/run.ts`](../program/run.ts).
- Calls: [`../workflow-facts.ts`](../workflow-facts.ts), [`../due.ts`](../due.ts), the record store through `VentureFs`
  and the business clock.
- Reads records only. No code step writes.
