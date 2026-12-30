# Get a pricing strategy to choose

A founder asks process 3.2.3 for a pricing strategy on Postgres. Naive draws up the rules, adds target prices and reasons, and opens one choice for the founder.

## Sub-features

- `rules`: Naive drafts one or more sets of pricing rules. Works.
- `on-sale`: the founder says that a product is on sale. Not possible in the answer to the question about the product. The command that writes a record does it, first as being made and then as on sale.
- `choice`: the choice is open, with target prices and reasons, and the founder sees it.

## How to get to it (user POV)

- Type `naive process 3.2.3`, and answer what it asks.

## Driving it with run-use.ts

Preconditions: none. The play makes the tables and its founder itself, because no command does.

- **Play it.** The use and its recording are in `packages/naive/src/functions/marketing-and-sales/3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/`. Run `run-use.ts` on `choose-a-pricing-strategy.use.ts` there. Exit 1 today: 1 of 15 steps fails, the one that says in its answer that the product is on sale.
- **End state.** The last step shows one open choice with one set of rules, one target and two reasons.

## Gotchas

- The words of the rules, targets and reasons are saved answers that stand in for a model.
