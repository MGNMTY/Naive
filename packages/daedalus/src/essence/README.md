# essence

Up: [daedalus](../../README.md)

## What this is

A build written as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item, a Software System Element, a Task and its Bugs, each with the standard's states and a checklist of the standard's items in our own words. It works no fact out. The six gates stay in [the build kind](../../../naive/src/engine/kinds/build.ts), and every other fact is brought by the caller.

## Where things are

| Path | Holds |
|---|---|
| [`build-things.ts`](./build-things.ts) | `REQUIREMENT_ITEM`, `SOFTWARE_SYSTEM_ELEMENT`, `TASK` and `BUG`, the four definitions; `BuildFacts` and `BugFacts`, what is known of a build and of a failing check; `thingsOf`, the state of each thing and every checkpoint still in the way; `LEFT_OUT`, the items of the standard a build is not asked, each with its reason. Pure |
| [`build-things-test.ts`](./build-things-test.ts) | Each gate holds a build back at the state it belongs to, what is checked after ready has a state, the three facts a new build must answer, a build recorded before that rule is not asked them, and each thing's generated chart lands on its state |
| [`facts.ts`](./facts.ts), [`facts-test.ts`](./facts-test.ts) | `factsOf`, what is seen of one real build turned into the facts its things are judged on, with nothing guessed; `ASKED_FROM`, the day from which a new build is asked the three new facts; `linesOf`, what a person reads. Pure |
| [`build-things.design.ts`](./build-things.design.ts) | The design: what must be true in each aspect, and the run that proves each. [`build-things.use.ts`](./build-things.use.ts) is the command used as a builder would, and [`build-things.recording.md`](./build-things.recording.md) what that showed |
| [`state-test.ts`](./state-test.ts) | What the command asks GitHub, against a scripted process: the last run of each check counts, and a failed read gives no fact |
| [`state.ts`](./state.ts) | The command: it runs the preflight for the six gates, reads each build record a change carries, asks GitHub when given a pull request, and prints the state of each thing with every checkpoint in the way |

## Run and test

- `node packages/daedalus/src/essence/state.ts --base origin/main --head HEAD --pr <number>` prints where the builds of a change stand. Without `--pr` it does not ask GitHub and says so.
- `node --test packages/daedalus/src/essence/build-things-test.ts packages/daedalus/src/essence/facts-test.ts packages/daedalus/src/essence/state-test.ts` runs the tests, and `node test.ts` runs them with every other.

## How it connects

- Called by: a person or an agent at the command line. No check and no workflow calls it yet.
- Calls: [the preflight](../../scripts/preflight.ts) for the six gates, git and `gh api` through the process service, [`packages/statechart/src/alpha.ts`](../../../statechart/src/alpha.ts) for the state of a thing, and [the build kind](../../../naive/src/engine/kinds/build.ts) for the order of the gates.

## Not built

- No check or workflow runs the command, the Build readiness view still names its own seven states, and `line.ts` prints the whole waiting line in turn from GitHub (`line-test.ts`), the ready first and each other one with what it waits on (EE-744, `line-ready-test.ts`), and one that waits on none of those with the required checks and the verifier's verdict of its head, so ready means ready to merge (`line-checks-test.ts`), and it names a `hold` label, a merge conflict with main, and a pull request already set to merge by itself (`line-held-test.ts`), and a pull request the merge queue is testing (`line-queued-test.ts`), though it does not see one the queue holds without a branch yet, and nothing gives a turn from it (not built).
- A build record has no field for buy or build, or for the outside systems it talks to (not built). Its rank is worked out in `rank.ts` from the views it realizes, and `state.ts` prints it (EE-742, `rank-test.ts`).
- `watch.ts` records each change of a build's state once, with the time it was seen, in `<git folder>/daedalus/states.jsonl` beside the recorded runs; `state.ts --pr` records what it sees (EE-727, `watch-test.ts`, `watch-log-test.ts`). Each copy of the repository has its own log: a history every copy shares, and anything that starts work when a state is reached, are not built.
