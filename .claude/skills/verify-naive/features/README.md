# What a founder can do, and how to play it

Read this before you play anything, then open the feature's file.

Every play starts from an empty folder and needs only `npm install`. It runs from the root of the checkout.

| Feature | Play | On today's main |
|---|---|---|
| [Start a business](./start-a-business.md) | `start-a-business.use.ts` | works |
| [Answer what a process asks](./answer-a-question.md) | `answer-a-question.use.ts` | works |
| [Compute a metric](./compute-a-metric.md) | `compute-a-metric.use.ts`, in `packages/naive/test/founder/capabilities/` | works |
| [Compare two months](./compare-two-months.md) | `compare-two-months.use.ts`, in `packages/naive/test/founder/capabilities/` | works |
| [Close a bug](./close-a-bug.md) | `close-a-bug.use.ts`, in `packages/naive/test/founder/records/` | works |
| [Run a process again](./run-again.md) | `rerun.use.ts`, in `packages/naive/src/engine/program/` | works |
| [Answer with the records on Postgres](./answer-on-postgres.md) | `answer-on-postgres.use.ts`, in the folder of process 1.1.1 | works |
| [Plan what a service is delivered on](./plan-a-service.md) | `plan-a-service.use.ts`, in the folder of process group 5.3 | works, with a real AI model |
| [Put a service live and run it](./run-a-service.md) | `run-a-service.use.ts`, in the folder of process group 5.3 | works |
| [Invite a person to an interview](./invite-a-person.md) | `invite-a-person.use.ts`, in the folder of process 1.1.2 | not built: 6 of 7 steps fail |
| Start anywhere on the first day | `start-anywhere.use.ts`, in the folder of the functions | All 8 steps as they should be |
| Be told what Supply Chain lacks | `ask-for-what-is-missing.use.ts`, in the folder of the Supply Chain function | All 3 steps as they should be |
| Ask the write command what a record needs | `write-says-what-it-needs.use.ts`, in the folder of the interfaces | All 5 steps as they should be |
| Draft the strategy before there is a test plan | `draft-before-the-test-plan.use.ts`, in the folder of Strategy | All 10 steps as they should be |
| Start anywhere, with the records on Postgres | `start-on-postgres.use.ts`, beside the tables | All 10 steps as they should be. Local Postgres, with the business put there first |
| Start with any part of the work on people | `start-with-people.use.ts`, in the folder of Human Capital | All 6 steps as they should be |
| Pay a bill once, issue an entry that balances, hold a changed budget | `keep-the-books-right.use.ts`, in the folder of Finance | All 12 steps as they should be |
| [Chase an unpaid bill](./chase-an-unpaid-bill.md) | `chase-an-unpaid-bill.use.ts`, in the folder of process 9.2.4 | 10 of 11 steps as they should be. A receipt that comes in while the process waits does not reach the open question |
| Settle a warranty claim, from the customer's message to the last check | `settle-a-warranty-claim.use.ts`, in the folder of Customer Service | All 20 steps as they should be |
| [Get a pricing strategy to choose](./choose-a-pricing-strategy.md) | `choose-a-pricing-strategy.use.ts`, in the folder of process 3.2.3 | 14 of 15 steps as they should be. The answer about the product does not take its status. Local Postgres, with the business put there first |

A feature that is not in this table was never played. Say so, and do not report it as verified because another one was.
