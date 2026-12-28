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
| [`state.ts`](./state.ts) | What the command reads beside git: `onGitHub` asks GitHub for the last run of each check on a pull request's pushed head, the verdict, the merge and the claim, and a failed read gives no fact. |
| [`../../scripts/essence-state.ts`](../../scripts/essence-state.ts) | The command: it runs the preflight for the six gates, reads each build record a change carries, asks GitHub when given a pull request, and prints the state of each thing with every checkpoint in the way. It is a tool of this repository and sits with the kit's scripts, because the preflight it runs is not shipped in the package. |

## Run and test

- `node packages/daedalus/scripts/essence-state.ts --base origin/main --head HEAD --pr <number>` prints where the builds of a change stand. Without `--pr` it does not ask GitHub and says so.
- `node --test packages/daedalus/src/essence/build-things-test.ts packages/daedalus/src/essence/facts-test.ts packages/daedalus/src/essence/state-test.ts` runs the tests, and `node test.ts` runs them with every other.

## How it connects

- Called by: a person or an agent at the command line. No check and no workflow calls it yet.
- Calls: [the preflight](../../scripts/preflight.ts) for the six gates, git and `gh api` through the process service, [`packages/statechart/src/alpha.ts`](../../../statechart/src/alpha.ts) for the state of a thing, and [the build kind](../../../naive/src/engine/kinds/build.ts) for the order of the gates.

## Not built

- No check or workflow runs the command, the Build readiness view still names its own seven states, and a build's rank is not worked out (not built).
- A build record has no field for buy or build, for the outside systems it talks to, or anything that ranks it (not built).
