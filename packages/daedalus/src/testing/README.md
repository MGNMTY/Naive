# testing

Up: [daedalus](../../README.md)

## What this is

The build kit's testing phase (EE-359). A broken build tool silently defects everything built with it, so the kit is tested on its own: a canary corpus runs on every change before it merges, and a health run proves on a schedule that every check on main still fires. The loop is modelled in [`docs/master/models/health-run`](../../../../docs/master/models/health-run/HealthRun.tla) (below, "The model").

- A **check entry** names a check the kit reaches. The existing checks are reached through [`corpus/checks.json`](../../corpus/checks.json), never copied, until roadmap step 8 moves them into the kit.
- A **case** is one input to one check and the verdict it must reach: a past pull request kept as known-good or known-bad, a model's config, or a seed. A known-bad case names the finding the check must print (`says`), so a crash that exits non-zero does not count as firing.
- **Coverage** is derived from the tree on every run: each entry has a known-good and a known-bad case, and every `check-*.ts` file and every model is in the corpus or in [`corpus/baseline.json`](../../corpus/baseline.json), which may only shrink.
- **Last release only**: CI runs the released kit pinned in [`company/daedalus.json`](../../../../company/daedalus.json), never the branch under test. A release is the tag `daedalus-v<version>`.

## Where things are

| Path | Holds |
|---|---|
| [`case.ts`](./case.ts) | The check entry and case schemas, and the pure rules: `judge`, `readExit`, `readTlc`, `argvOf` |
| [`coverage.ts`](./coverage.ts) | `coverage`: every gap between the corpus, the baseline and the tree |
| [`health.ts`](./health.ts) | `due` (nightly, by hand, and on the push that crosses each 20th merge) and `issuePlan` (one issue per check that did not fire) |
| [`runner.ts`](./runner.ts) | Effect programs: `loadCorpus`, `readTree`, `applyEdit`, `runCase`, `runCorpus` |
| [`github.ts`](./github.ts) | The health run's issues, through `gh api` |
| [`release.ts`](./release.ts) | The pin's schema and `tagOf` |
| [`cli.ts`](./cli.ts) | The entry point: `canary`, `health`, `due` |
| [`../../corpus/`](../../corpus/checks.json) | The check entries, the cases (one file per pull request, model or seed) and the baseline |

## Run and test

- `node packages/daedalus/src/testing/cli.ts canary [--root <dir>]`: runs every case against the checkout at `--root` and checks coverage. It prints one line per case and exits 1 when a case misses its verdict or a gap is found. `node test.ts` runs it, so it runs on every pull request.
- `node packages/daedalus/src/testing/cli.ts health --root <dir> --repo <owner/name> --run <url>`: the same, then opens, comments on or closes one `daedalus-health` issue per check.
- `node packages/daedalus/src/testing/cli.ts due --event <schedule|workflow_dispatch|push> [--before <n> --after <n>]`: prints `due=true` or `due=false`.
- `node packages/daedalus/src/testing/testing-test.ts` tests the pure rules and the edits; `node test.ts` runs it.

Each case with edits runs in its own git worktree under `.git/daedalus/`, so the checkout under test is never written. Node does not strip types under `node_modules`, so the worktrees live under `.git`, where node still finds the checkout's `node_modules`.

## The model

[`HealthRun.tla`](../../../../docs/master/models/health-run/HealthRun.tla) models the health run ([D14](../../../../docs/master/D14-the-build-method-in-effect/README.md)). On a schedule it runs every check of the corpus on main, on each check's known-good and known-bad cases, and keeps one open issue for each check that did not fire. A person may fix a check between runs; the next run closes its issue. A check is one of four kinds: sound (passes on main, fails on its known-bad case naming the finding), silent (passes on both), broken (fails on both) or crash (exits non-zero on its known-bad case without the finding).

| Config | Result |
|---|---|
| `design.cfg` | holds: `TypeOK`, `NoFalseHealth` and `OneIssue` in 230 distinct states |
| `nobaseline.cfg` | breaks `NoFalseHealth` in 4 steps: with no known-good case, a check that fails on main and on its known-bad case counts as firing |
| `crashcounts.cfg` | breaks `NoFalseHealth` in 4 steps: a check that crashes on its known-bad case counts as firing because it exited non-zero |
| `nodedupe.cfg` | breaks `OneIssue` in 8 steps: a check that stays silent for two runs gets a second issue |

So every check entry needs a known-good case (`coverage`), a known-bad case must print the finding it names (`says`, read by `judge`), and a run comments on a check's open issue instead of opening another (`issuePlan`). The corpus runs every config (`corpus/cases/model-health-run.json`); `node scripts/tla.ts docs/master/models/health-run <cfg>` runs one, and `view.mjs` labels the states for pstack's statechart.

## How it connects

- Run by: [`test.ts`](../../../../test.ts) (the canary), [`daedalus-health.yml`](../../../../.github/workflows/daedalus-health.yml) (nightly and every 20 merges, from the released kit), [`daedalus-release.yml`](../../../../.github/workflows/daedalus-release.yml) (cuts the tag).
- Calls: the checks in [`corpus/checks.json`](../../corpus/checks.json), TLC through [`scripts/tla.ts`](../../../../scripts/tla.ts)'s pinned jar, and `git` and `gh` through `NaiveProcess`.
