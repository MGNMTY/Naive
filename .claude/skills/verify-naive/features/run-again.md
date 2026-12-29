# Run a process again from one of its steps

A founder ends a process at a question, and runs it again from a step they name. The business is on a real Postgres, and the program is killed on the way.

## Sub-features

- `ended`: ending a run says how to run it again, with its id. So does a run that is done.
- `steps`: naming no step lists the steps and says which ones that run did not finish.
- `again`: a new run starts from the step, and asks what it lacks.
- `killed`: what is left says that it is a rerun, and starting the process goes on with it.
- `refused`: the founder's assistant, a step the process does not have, and a second request while one is open.

## How to get to it (user POV)

- Type `naive process end <question> --by <you>`, then the command it prints.

## Driving it with run-use.ts

Preconditions: Postgres is installed on this machine. The play starts one of its own and removes it.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/run-again.use.ts`. Exit 0.
- **End state.** Two rows in `run`: the first is over, and the second is open and names the first.

## Gotchas

- No AI model is set up in a play, so no step of 1.1.1 is ever finished and nothing is taken over. That a finished step is taken over is held by `process-test.ts`, with saved answers in place of the model, and by `rerun-on-postgres-test.ts`, with a made-up process that needs no model.
