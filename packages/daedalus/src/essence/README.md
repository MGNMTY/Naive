# essence

Up: [daedalus](../../README.md)

## What this is

A build written as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item, a Software System Element, a Task and its Bugs, each with the standard's states and the standard's checklist, in the standard's own words (EE-788). What is ours is the answer to each item. None is left out: a fact decides it, or a reviewer or a named person judges it (EE-789). It works no fact out. The six gates stay in [the build kind](../../../naive/src/engine/kinds/build.ts), and every other fact is brought by the caller.

## Where things are

| Path | Holds |
|---|---|
| [`the-standard.ts`](./the-standard.ts), [`the-standard-test.ts`](./the-standard-test.ts) | `ESSENCE`, the state names, state descriptions and checklist items of the four things as Annex A of the standard gives them, never reworded. [`NOTICE.md`](./NOTICE.md) carries the standard's copyright notice and terms |
| [`build-things.ts`](./build-things.ts) | `REQUIREMENT_ITEM`, `SOFTWARE_SYSTEM_ELEMENT`, `TASK` and `BUG`, the four definitions; `BuildFacts` and `BugFacts`, what is known of a build and of a failing check; `thingsOf`, the state of each thing and every checkpoint still in the way; `itemsOf`, every item with how it stands and what says so; `JUDGED`, the items code cannot decide; `UNANSWERED`, the items nothing answers yet. Pure |
| [`build-things-test.ts`](./build-things-test.ts) | Each gate holds a build back at the state it belongs to, what is checked after ready has a state, the three facts a new build must answer, a build planned before that rule is not asked them, each new answer holds its item back when its fact is lacking, and each thing's generated chart lands on its state |
| [`plan-build-test.ts`](./plan-build-test.ts) | A build that is only a plan needs no acceptance test, and its Task is done when it is merged (EE-742) |
| [`facts.ts`](./facts.ts), [`facts-test.ts`](./facts-test.ts) | `factsOf`, what is seen of one real build turned into the facts its things are judged on, with nothing guessed; `ASKED_FROM`, the first day a plan line may carry for its build to be asked the three new facts; `ITEMS_FROM`, the same day for what a record says beside its specification (EE-789); `judgementOf`, a judgement as it is written, or why it is refused; `judgedOf`, which ones count; `linesOf` and `itemLinesOf`, what a person reads. Pure |
| [`activities.ts`](./activities.ts) | `ACTIVITIES`, what is done on a build and on a bug, in the shape Essence gives an activity (EE-791): who does it, the states that must be reached before it may start, the states that complete it, and a way of doing it. `WORK_PRODUCTS`, the two artifacts whose level of detail an activity waits for. Names and words only |
| [`to-do.ts`](./to-do.ts), [`to-do-test.ts`](./to-do-test.ts) | `standingOf`, where a build stands; `toDo`, the standard's guidance function; `guidance`, that list with what its activities wait for; `toDoLines`, what a person reads. Pure |
| [`evidence.ts`](./evidence.ts), [`evidence-test.ts`](./evidence-test.ts) | `evidenceOf`, what git shows of a build at the head: the code its commits change, who uses it, which views and READMEs name it, which rules have no test, what is still a stub, who built it, and the digest of each text somebody may judge |
| [`build-things.design.ts`](./build-things.design.ts) | The design: what must be true in each aspect, and the run that proves each. [`build-things.use.ts`](./build-things.use.ts) is the command used as a builder would, and [`build-things.recording.md`](./build-things.recording.md) what that showed |
| [`state-test.ts`](./state-test.ts) | What the command asks GitHub, against a scripted process: the last run of each check counts, and a failed read gives no fact |
| [`state.ts`](./state.ts) | What the command reads beside git: `onGitHub` asks GitHub for the last run of each check on a pull request's pushed head, the verdict, the merge and the claim, and a failed read gives no fact. `alsoOnGitHub` asks where the verifier's report can be opened, whether the head joins main, what it waits on and whether the tests passed on the joined commit |
| [`rank.ts`](./rank.ts), [`rank-test.ts`](./rank-test.ts) | `rankOf`, a build's rank worked out from the views it realizes (EE-742), and `inTurn`, the order that follows from it. Pure |
| [`line.ts`](./line.ts) | The waiting line, read from GitHub: every open pull request with a build record, the ready first, then rank, then the lower number, each other one with what it waits on (EE-744). Its tests: [`line-test.ts`](./line-test.ts) the order, [`line-ready-test.ts`](./line-ready-test.ts) decisions, plan lines and bases, [`line-brought-test.ts`](./line-brought-test.ts) a decision or plan line a pull request brings itself (EE-777), [`line-checks-test.ts`](./line-checks-test.ts) the required checks and the verdict, [`line-held-test.ts`](./line-held-test.ts) a `hold` label, a conflict and a pull request set to merge by itself, [`line-queued-test.ts`](./line-queued-test.ts) the merge queue |
| [`watch.ts`](./watch.ts), [`watch-test.ts`](./watch-test.ts), [`watch-log-test.ts`](./watch-log-test.ts) | Each change of a build's state, recorded once with the time it was seen, in `<git folder>/daedalus/states.jsonl` beside the recorded runs (EE-727). Each copy of the repository has its own log |
| [`../../scripts/essence-line.ts`](../../scripts/essence-line.ts) | The command that prints the waiting line |
| [`../../scripts/essence-state.ts`](../../scripts/essence-state.ts) | The command: it runs the preflight for the six gates, reads each build record a change carries, asks GitHub when given a pull request, and prints the state of each thing with every checkpoint in the way. It sits with the kit's scripts, beside the preflight it runs. [`essence-read.ts`](../../scripts/essence-read.ts) reads one build for it |
| [`../../scripts/judge.ts`](../../scripts/judge.ts) | The command that writes on a build's record what a reviewer or a named person judged of it. It refuses the builder |

## Run and test

- `node packages/daedalus/scripts/essence-state.ts --base origin/main --head HEAD --pr <number>` prints where the builds of a change stand. Without `--pr` it does not ask GitHub and says so. With it, each change of state since the last look is recorded. With `--items` it prints every checklist item of a build's three things with its answer; no command prints a Bug's items yet. With `--to-do` it prints what may be done on the build now, and what each of the other activities waits for. A verdict of FAIL still reads as `Verify it`, because the list does not read what the verifier found.
- `node packages/daedalus/scripts/judge.ts <build>` lists the items to judge, and with `--item`, `--by`, `--holds` and `--because` writes one judgement. It proves nothing about who made it: the reviewer of the change reads that.
- `node packages/daedalus/scripts/essence-line.ts` prints every open pull request that carries a build record, in turn, with what each one waits on.
- `node --test packages/daedalus/src/essence/build-things-test.ts packages/daedalus/src/essence/facts-test.ts packages/daedalus/src/essence/state-test.ts packages/daedalus/src/essence/evidence-test.ts packages/daedalus/src/essence/to-do-test.ts` runs the tests, and `node test.ts` runs them with every other.

## How it connects

- Called by: a person or an agent at the command line. No check and no workflow calls it yet.
- Calls: [the preflight](../../scripts/preflight.ts) for the six gates, git and `gh api` through the process service, [`packages/statechart/src/alpha.ts`](../../../statechart/src/alpha.ts) for the state of a thing. The order of the gates is the list `STATUSES` in [`build-things.ts`](./build-things.ts).
