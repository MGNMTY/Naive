# testing

Up: [daedalus](../../README.md)

## What this is

The build kit's testing phase (EE-359). A broken build tool silently defects everything built with it, so the kit is tested on its own: a canary corpus runs on every change before it merges, and a health run proves on a schedule that every check on main still fires. The loop is modelled in [`docs/master/daedalus/models/health-run`](../../../../docs/master/daedalus/models/health-run/README.md).

- A **check entry** names a check the kit reaches. The existing checks are reached through [`corpus/checks.json`](../../corpus/checks.json), never copied, until roadmap step 8 moves them into the kit.
- A **case** is one input to one check and the verdict it must reach: a past pull request kept as known-good or known-bad, a model's config, or a seed. A model's case names the module as a third argument when the folder holds several and the config's name does not say which. A known-bad case names the finding the check must print (`says`), so a crash that exits non-zero does not count as firing. A `replace` edit may carry `or`, where its file is once it has moved: CI runs the last release's cases, so a change that moves the file passes only when that release already knows both places.
- **Coverage** is derived from the tree on every run: each entry has a known-good and a known-bad case, and every `check-*.ts` file under [`../checks/`](../checks/), [`checks/`](../../../naive/src/checks/README.md) and [`platform/`](../../../naive/src/platform/README.md) and every model is in the corpus or in [`corpus/baseline.json`](../../corpus/baseline.json), which may only shrink. No model is left in the baseline: `unspoken` in [`every-model.ts`](./every-model.ts) asks for a case for every config beside a TLA+ module, wherever its folder is (EE-762). The entries, cases and baseline that coverage is held to are read from the checkout under test when it has a corpus (`coverageCorpus`), so a pull request that adds a check and its entry passes under a released kit that knows neither; a consumer with no corpus is held to the kit's. The cases that run are always the kit's own.
- **Last release only**: CI runs the released kit pinned in [`company/daedalus.json`](../../../../company/daedalus.json), never the branch under test. A release is the tag `daedalus-v<version>`. [`kit.ts`](./kit.ts) names, per check, the first release that may judge a repository with it; an older pin runs that check from the branch and the run says why.

## Where things are

| Path | Holds |
|---|---|
| [`case.ts`](./case.ts) | The check entry and case schemas, and the pure rules: `judge`, `readExit`, `readTlc`, `lineOf`, `memoryNow`, `argvOf` |
| [`coverage.ts`](./coverage.ts) | `coverage`: every gap between the corpus, the baseline and the tree |
| [`health.ts`](./health.ts) | `due` (nightly, by hand, and on the push that crosses each 20th merge) and `issuePlan` (one issue per check that did not fire) |
| [`runner.ts`](./runner.ts) | Effect programs: `loadCorpus`, `readTree`, `applyEdit`, `runCase`, `runCorpus` |
| [`diff-coverage.ts`](./diff-coverage.ts) | Which functions a change adds or edits, and which of them a test ran, read from Node's own coverage ([the commit gate](../../../../docs/master/D11-build-readiness/commit-gate.md), EE-787) |
| [`every-model.ts`](./every-model.ts) | The rule `daedalus:tlc` over the whole repository (EE-762): `modelConfigs` finds every config, `checkEveryModel` runs TLC on each and gives one finding for a config that misses the verdict its case gives, that has no case, or that TLC cannot run. When TLC can run none, the rule could not run |
| [`github.ts`](./github.ts) | The health run's issues, through `gh api` |
| [`release.ts`](./release.ts) | The pin's schema and `tagOf` |
| [`kit.ts`](./kit.ts) | Which check runs from the released kit and which from the branch under test (EE-371): the three checks, the first release that may judge a repository with each, and the argv for one run. Pure |
| [`owed-by-build.ts`](./owed-by-build.ts) | `owedByBuild`: the rule that holds an open build's frozen acceptance tests in the green list (D11). A skeleton body fails with the error `not built (<build>)`, and the step holds only while every failing test failed by exactly that thrown error; every test passing holds too. A failed assertion, any other throw or a crash is red. `readTap` reads what `node --test --test-reporter=tap` printed into the failures and the crash the rule judges, and gives a failed assertion its error's name in front, so an assertion message cannot stand in for the thrown error. A crash is output with no closing counts, no test at all, a cancelled test, a count of failures that differs from the failures shown, a failure that is not the test's own code throwing (a timeout, a failed hook, a test inside a suite or another test), an exit code, a failing test marked TODO, or anything the runner says outside a test, which includes what a test prints. So an open build's acceptance tests are flat and print nothing. `owedByBuildTap(build)` is the two together, the matcher a step of [`test.ts`](../../../../test.ts) takes for an open build; no build is open today, so no step takes it. Pure, and it imports nothing, so the root test runner reads it |
| [`cli.ts`](./cli.ts) | The entry point: `canary`, `health`, `due` |
| [`shard-seconds.ts`](./shard-seconds.ts) | `SHARD_SECONDS`: a planning weight in seconds for each step of `node test.ts`, an estimate, which the runner packs its eight shards with, four steps at a time on each and a canary by itself. Data, no code. It sits here, not beside the kit's command-line tools, so that the root test runner reading it does not make the top-level `test.ts` an importer of `packages/daedalus/scripts` (EE-361) |
| [`read-trace.ts`](./read-trace.ts) | The read trace (EE-504): a preload that records the repository files a Node process reads and the folders it lists, under the step that started it. It patches `node:fs`, the one place outside Effect by necessity. With `DAEDALUS_TRACE_MODULES=1` it also records the modules the process loads, which a requirement's recorded run needs (EE-558, [`runs.ts`](../../scripts/runs.ts)); the step reads leave it off |
| [`step-reads-map.ts`](./step-reads-map.ts) | The map's pure part (EE-504): its shape, `readsOf` and `selects`, the rule the quick check selects steps by. It imports nothing |
| [`step-reads.ts`](./step-reads.ts) | Step reads (EE-504): `fold` turns read traces into a map (each path once, each step's read files and listed folders as indexes), `selects` says whether a change selects a step, and the entry point folds, publishes to `refs/daedalus/step-reads` and fetches. CI publishes the map after its traced run of main, every four hours and whenever main runs the suite (EE-759); the quick check's `--reads` fetches it and selects by it beside its naming rule, which is how CI plans a pull request's run (EE-515) |
| [`../../corpus/`](../../corpus/checks.json) | The check entries, the cases (one file per pull request, model or seed) and the baseline |

## Run and test

- `node packages/daedalus/src/testing/cli.ts canary [--root <dir>]`: runs every case against the checkout at `--root`, but those kept for the run over every model (`kept_for`, EE-762), and checks coverage. It prints one line per case it runs and exits 1 when a case misses its verdict or a gap is found. `node test.ts` runs it, so it runs on every pull request.
- `node packages/daedalus/src/testing/cli.ts health --root <dir> --repo <owner/name> --run <url>`: the same, then opens, comments on or closes one `daedalus-health` issue per check.
- `node packages/daedalus/src/testing/cli.ts due --event <schedule|workflow_dispatch|push> [--before <n> --after <n>]`: prints `due=true` or `due=false`.
- `node packages/daedalus/src/testing/release-pin-test.ts` holds the pin to a released version, no newer than the package.
- `node packages/daedalus/src/testing/kit-test.ts` tests which check runs from the released kit and which from the branch; `node test.ts` runs it.
- `node packages/daedalus/src/testing/owed-by-build-test.ts` tests the rule on runs written by hand and on what node really prints for small test files in a temporary folder (the thrown error, an assertion that carries the same words, another throw, each kind of crash). Then, for each open build it lists whose skeleton is in the checkout, it runs the root test runner's own step: as it stands the step holds, and with bodies that answer wrongly, swapped in by a module hook so no file of the repository is written, it is red. A build whose skeleton is not in the checkout is skipped by name; `node test.ts` runs it.
- `node packages/daedalus/src/testing/every-model-test.ts` tests which configs are found and what counts as a finding, with a stand-in process, and that every config of this repository has a case; `node test.ts` runs it.
- `node packages/daedalus/src/testing/testing-test.ts` tests the pure rules and the edits; `node test.ts` runs it.
- `node packages/daedalus/src/testing/runner-at-once-test.ts` tests what cases running at once share and what they do not, with a stand-in process; `node test.ts` runs it.
- `node packages/daedalus/src/testing/git-housekeeping-test.ts` tests that a case's commit leaves another case's half-made worktree alone, with the real git; `node test.ts` runs it.
- `node packages/daedalus/src/testing/git-half-made-worktree-test.ts` tests what this machine's git does to a half-made worktree when a commit starts its housekeeping: git 2.54 and later remove it, earlier ones keep it; `node test.ts` runs it.
- `node packages/daedalus/src/testing/canary-says-why-test.ts` tests that a case that cannot run says what ended it, still fails and runs once, with real processes that are killed; `node test.ts` runs it.
- `node packages/daedalus/src/testing/moved-files-test.ts` tests a case whose file moved; `node test.ts` runs it.
- `node packages/daedalus/src/testing/changed-lists-test.ts` tests that the case of a requirement cycle applies when an element's list of records changes; `node test.ts` runs it.
- `node packages/daedalus/src/testing/counted-cases-test.ts` refuses a case that repeats a count of today's tree, because a released kit runs it on trees whose counts have moved; `node test.ts` runs it.
- `node packages/daedalus/src/testing/step-reads-test.ts` tests the selection and the fold, and traces a real run of the view sections test to show a new Daedalus view selects it; `node test.ts` runs it. `node test.ts --trace-reads <file> [--only <text>]` writes a trace, and `node packages/daedalus/src/testing/step-reads.ts --fold <file> --out <map>` folds it.

The canary runs four cases at once and prints them in the corpus's order. Cases share git's list of worktrees and the download of the TLC jar, so those are taken one at a time. The runner's git commands start none of git's own housekeeping, which since git 2.54 removes a worktree another case is halfway through adding. Each TLC run has its own temporary folder, because TLC unpacks its standard modules there under fixed names ([`tlcArgs` in case.ts](./case.ts)).

A case that cannot run fails, is run once, and says why on its own line, before what the check printed: the signal that ended it or its exit code, the machine's free memory just after, and how many processes the kernel has ended for want of memory since the machine started (`lineOf` and `memoryNow` in [case.ts](./case.ts)). A count above 0 on a fresh runner means memory ran out; a signal with a count of 0 means something else stopped the check.

Each case with edits runs in its own git worktree under `.git/daedalus/`, so the checkout under test is never written. Node does not strip types under `node_modules`, so the worktrees live under `.git`, where node still finds the checkout's `node_modules`.

## How it connects

- Run by: [`test.ts`](../../../../test.ts) (the canary and the three checks of a pull request, from the kit [`test.yml`](../../../../.github/workflows/test.yml) checks out at the pinned tag), [`daedalus-health.yml`](../../../../.github/workflows/daedalus-health.yml) (nightly and every 20 merges, from the released kit), [`daedalus-release.yml`](../../../../.github/workflows/daedalus-release.yml) (cuts the tag).
- Calls: the checks in [`corpus/checks.json`](../../corpus/checks.json), TLC through [`packages/daedalus/scripts/tla.ts`](../../../../packages/daedalus/scripts/tla.ts)'s pinned jar, and `git` and `gh` through `Process`.
