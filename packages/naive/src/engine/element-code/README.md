# element-code

Up: [engine](../README.md)

## What this is

The hand-written code steps of the 13 functions, gathered in one place so they outlive the old workflow modules.
A code step is Effect code that settles a step by rule: a body decides a step whose engine is `code`, and a test
decides whether a step to consider is needed at all. Code decides and a model only answers, so this code is kept while
the workflow content written before the master design is deleted (plan row D2 of the five-step pass of 2026-12-15).

Each file ends in `CODE_STEPS`, one entry per step that uses a body or a test: the APQC element it serves (the step's
activity, else the workflow's process, else `null` for an intake or review that names neither), the workflow and step it
came from, its kind and the function itself. The element programs attach each entry to a task or a step under its
element; that attachment is not built (plan row B4). Today the old workflow modules under
`functions/<id>/workflows/` import these functions, so behaviour is unchanged.

## Where things are

| Path | Holds |
|---|---|
| [`types.ts`](./types.ts) | `CodeStep`: the element, the workflow and step it came from, `body` or `test`, and the function |
| [`assets.ts`](./assets.ts) | 1 code step |
| [`capabilities.ts`](./capabilities.ts) | 5 code steps |
| [`customer-service.ts`](./customer-service.ts) | 9 code steps |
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

- Each function's `functions/<id>/workflows/<id>-code-test.ts` runs its bodies and tests on an in-memory business and,
  where it has one, on the coaching example venture. `node test.ts` runs them.

## How it connects

- Called by: the workflow modules in `functions/<id>/workflows/`, through [`../workflow-module.ts`](../workflow-module.ts).
- Calls: [`../workflow-facts.ts`](../workflow-facts.ts), [`../due.ts`](../due.ts), the record store through `VentureFs`
  and the business clock.
- Reads records only. No code step writes.
