# Say how sales are measured

A founder with nothing on record runs process 3.4.4 on Postgres. It asks for a sales goal and opens a choice between two ways to measure sales.

## Sub-features

- `drafted`: the process finishes and keeps both records. Works.
- `seen`: the founder sees the open choice. Fails today: `naive decisions` reads the folder only.

## How to get to it (user POV)

- Type `naive process 3.4.4`, then `naive decisions`.

## Driving it with run-use.ts

Preconditions: none. The play makes the tables and its founder itself, because no command does.

- **Play it.** The use and its recording are in `packages/naive/src/functions/marketing-and-sales/3.4-develop-sales-strategy/3.4.4-establish-sales-goals-and-measures/`. Run `run-use.ts` on `say-how-sales-are-measured.use.ts` there. Exit 1 today: the last of 5 steps fails.
- **End state, once built.** The last step lists the choice `sales-measures`.

## Gotchas

- The words of the goal and the choices are saved answers that stand in for a model.
