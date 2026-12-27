# What a founder can do, and how to play it

Read this before you play anything, then open the feature's file.

Every play starts from an empty folder and needs only `npm install`. It runs from the root of the checkout.

| Feature | Play | On today's main |
|---|---|---|
| [Start a business](./start-a-business.md) | `start-a-business.use.ts` | works |
| [Answer what a process asks](./answer-a-question.md) | `answer-a-question.use.ts` | works |
| [Invite a person to an interview](./invite-a-person.md) | `invite-a-person.use.ts`, in the folder of process 1.1.2 | not built: 6 of 7 steps fail |
| [Get a pricing strategy to choose](./choose-a-pricing-strategy.md) | `choose-a-pricing-strategy.use.ts`, in the folder of process 3.2.3 | stops after the rules on Postgres: 5 of 14 steps fail |
| [Say how sales are measured](./say-how-sales-are-measured.md) | `say-how-sales-are-measured.use.ts`, in the folder of process 3.4.4 | the process finishes on Postgres, and the founder is not shown the choice: 1 of 5 steps fails |

A feature that is not in this table was never played. Say so, and do not report it as verified because another one was.
