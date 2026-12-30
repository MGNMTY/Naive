# essence

Up: [daedalus](../../README.md)

## What this is

A build written as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item, a Software System Element, a Task and its Bugs, each with the standard's states and a checklist of the standard's items in our own words. It works no fact out. The six gates stay in [the build kind](../../../naive/src/engine/kinds/build.ts), and every other fact is brought by the caller.

## Where things are

| Path | Holds |
|---|---|
| [`build-things.ts`](./build-things.ts) | `REQUIREMENT_ITEM`, `SOFTWARE_SYSTEM_ELEMENT`, `TASK` and `BUG`, the four definitions; `BuildFacts` and `BugFacts`, what is known of a build and of a failing check; `thingsOf`, the state of each thing and every checkpoint still in the way; `LEFT_OUT`, the items of the standard a build is not asked, each with its reason. Pure |
| [`build-things-test.ts`](./build-things-test.ts) | Each gate holds a build back at the state it belongs to, what is checked after ready has a state, the three facts a new build must answer, a build planned before that rule is not asked them, and each thing's generated chart lands on its state |
| [`plan-build-test.ts`](./plan-build-test.ts) | A build that is only a plan needs no acceptance test, and its Task is done when it is merged (EE-742) |
| [`facts.ts`](./facts.ts), [`facts-test.ts`](./facts-test.ts) | `factsOf`, what is seen of one real build turned into the facts its things are judged on, with nothing guessed; `ASKED_FROM`, the first day a plan line may carry for its build to be asked the three new facts; `linesOf`, what a person reads. Pure |
| [`build-things.design.ts`](./build-things.design.ts) | The design: what must be true in each aspect, and the run that proves each. [`build-things.use.ts`](./build-things.use.ts) is the command used as a builder would, and [`build-things.recording.md`](./build-things.recording.md) what that showed |
| [`state-test.ts`](./state-test.ts) | What the command asks GitHub, against a scripted process: the last run of each check counts, and a failed read gives no fact |
| [`state.ts`](./state.ts) | What the command reads beside git: `onGitHub` asks GitHub for the last run of each check on a pull request's pushed head, the verdict, the merge and the claim, and a failed read gives no fact. |
| [`rank.ts`](./rank.ts), [`rank-test.ts`](./rank-test.ts) | `rankOf`, a build's rank worked out from the views it realizes (EE-742), and `inTurn`, the order that follows from it. Pure |
| [`line.ts`](./line.ts) | The waiting line, read from GitHub: every open pull request with a build record, the ready first, then rank, then the lower number, each other one with what it waits on (EE-744). Its tests: [`line-test.ts`](./line-test.ts) the order, [`line-ready-test.ts`](./line-ready-test.ts) decisions, plan lines and bases, [`line-brought-test.ts`](./line-brought-test.ts) a decision or plan line a pull request brings itself (EE-777), [`line-checks-test.ts`](./line-checks-test.ts) the required checks and the verdict, [`line-held-test.ts`](./line-held-test.ts) a `hold` label, a conflict and a pull request set to merge by itself, [`line-queued-test.ts`](./line-queued-test.ts) the merge queue |
| [`watch.ts`](./watch.ts), [`watch-test.ts`](./watch-test.ts), [`watch-log-test.ts`](./watch-log-test.ts) | Each change of a build's state, recorded once with the time it was seen, in `<git folder>/daedalus/states.jsonl` beside the recorded runs (EE-727). Each copy of the repository has its own log |
| [`../../scripts/essence-line.ts`](../../scripts/essence-line.ts) | The command that prints the waiting line |
| [`../../scripts/essence-state.ts`](../../scripts/essence-state.ts) | The command: it runs the preflight for the six gates, reads each build record a change carries, asks GitHub when given a pull request, and prints the state of each thing with every checkpoint in the way. It sits with the kit's scripts, beside the preflight it runs. |

## Run and test

- `node packages/daedalus/scripts/essence-state.ts --base origin/main --head HEAD --pr <number>` prints where the builds of a change stand. Without `--pr` it does not ask GitHub and says so. With it, each change of state since the last look is recorded.
- `node packages/daedalus/scripts/essence-line.ts` prints every open pull request that carries a build record, in turn, with what each one waits on.
- `node --test packages/daedalus/src/essence/build-things-test.ts packages/daedalus/src/essence/facts-test.ts packages/daedalus/src/essence/state-test.ts` runs the tests, and `node test.ts` runs them with every other.

## How it connects

- Called by: a person or an agent at the command line. No check and no workflow calls it yet.
- Calls: [the preflight](../../scripts/preflight.ts) for the six gates, git and `gh api` through the process service, [`packages/statechart/src/alpha.ts`](../../../statechart/src/alpha.ts) for the state of a thing. The order of the gates is the list `STATUSES` in [`build-things.ts`](./build-things.ts).
