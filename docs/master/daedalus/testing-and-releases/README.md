# Testing and releases

Up: [Daedalus](../README.md)

A broken build tool silently defects everything built with it or stalls merges without anyone knowing why. Daedalus is therefore tested as a phase of its own ([EE-359](../../../decisions/EE-359.json)) and consumed only as pinned releases ([EE-368](../../../decisions/EE-368.json)), with three inheritance rules keeping downstream main branches green ([EE-371](../../../decisions/EE-371.json)). The implementation lives in [`packages/daedalus/src/testing`](../../../../packages/daedalus/src/testing/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard, with Effect platform bindings in the white box |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Naive platform; black box independent of the Effect platform; white box specific to the Effect platform, GitHub Actions and `packages/daedalus` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation (core testing, release tagging and CI pin are built); architecture definition for published package and release migrations |
| Verification method | analysis: [models/health-run](../models/health-run/README.md) (TLC holds in 230 distinct states; 3 bug configs break) and [models/inherit](../models/inherit/README.md) (TLC holds in 95 distinct states; 3 bug configs break); test: canary corpus and `testing-test.ts` |
| Evidence | [HealthRun.tla](../models/health-run/HealthRun.tla), [Inherit.tla](../models/inherit/Inherit.tla), [`packages/daedalus/corpus/checks.json`](../../../../packages/daedalus/corpus/checks.json), [`packages/daedalus/src/testing/testing-test.ts`](../../../../packages/daedalus/src/testing/testing-test.ts) |
| Encoded as schema | yes (`Pin` in [`release.ts`](../../../../packages/daedalus/src/testing/release.ts), corpus case schemas in [`case.ts`](../../../../packages/daedalus/src/testing/case.ts)) |
| Implemented | mostly built (`packages/daedalus/src/testing/`, `daedalus-health.yml`, `daedalus-release.yml`, `test.yml`, `company/daedalus.json`). Published package and release codemods/migrations are not built |
| Sources | [EE-359](../../../decisions/EE-359.json), [EE-368](../../../decisions/EE-368.json), [EE-371](../../../decisions/EE-371.json), [EE-392](../../../decisions/EE-392.json), [EE-405](../../../decisions/EE-405.json), [EE-406](../../../decisions/EE-406.json), [EE-449](../../../decisions/EE-449.json), [EE-450](../../../decisions/EE-450.json) |
| Fold pass | rewritten 2026-12-19 to the 13 sections of [EE-406](../../../decisions/EE-406.json) from the earlier summary; Torian approved its recommendations on 2026-12-19 at 11:32Z, recorded as EE-449 and EE-450 |
| Serves | FD1 (stateful objects on one graph), FD2 (work as Effect programs) and FD3 (who decides), [A0](../../A0-architecture-drivers/README.md) |

## Stakeholders and concerns

- **Torian (founder and owner).** A silent tool defect must be caught before it ships or within one health cycle, and a new Daedalus rule must never turn Naive's main branch red without an explicit upgrade pull request.
- **Builders and spec writers.** They need deterministic CI verdicts from a pinned release, clear reporting when a check falls back to the branch because the pin predates it, and shrink-only lists that never grow outside an upgrade pull request.
- **Downstream repositories consuming Daedalus.** They need immutable semantic-versioned releases (`daedalus-v<version>`), a single pin field (`daedalusVersion` in root `daedalus.manifest.json`, [EE-478](../../../decisions/EE-478.json)), and eventually a published package plus release codemods so upgrades fix violations rather than only listing them.

## Context

This view realizes [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) process 6.2.2 (Infrastructure management) and 6.3.8 (Quality assurance) inside Daedalus's groundwork ([groundwork and who runs it](../groundwork-and-who-runs-it/README.md)).

```mermaid
flowchart LR
  dev["Developer or agent PR"]
  ci["Per-PR CI (test.yml)"]
  pin["Repository pin (daedalusVersion in daedalus.manifest.json)"]
  tag["Released kit tag (daedalus-vX.Y.Z)"]
  corpus["Canary corpus (known-good + known-bad)"]
  health["Scheduled health run (nightly / every 20 merges)"]
  issues["GitHub issues (one per silent check)"]

  dev -- "opens PR" --> ci
  ci -- "reads" --> pin
  pin -- "checks out worktree" --> tag
  ci -- "runs checks and" --> corpus
  health -- "seeds bad input into" --> tag
  health -- "opens / comments / closes" --> issues
```

Inside this view: the canary corpus, the scheduled health run, release tagging (`daedalus-v<version>`), the consumer pin (`daedalusVersion` in root `daedalus.manifest.json`, with `company/daedalus.json` as Naive's legacy alias), last-release-only per-PR execution with `kit.ts` fallback reporting, the three inheritance rules ([EE-371](../../../decisions/EE-371.json)), the planned published package and release codemods/migrations, and the whole-system verification items in [whole-system verification](../whole-system-verification/record.md), which this view owns ([EE-474](../../../decisions/EE-474.json)).

Outside this view: individual architecture rules and checks ([rule registry](../rule-registry/README.md)), capability maturity rungs ([consumer readiness](../consumer-readiness/README.md)), and the six-stage build method workflow ([build method as a program](../build-method-program/README.md)).

## Black box

### Purpose

Ensure every Daedalus check is continuously proved to fire on bad inputs and pass on good inputs, and ensure every consumer repository runs an immutable pinned release so new rules never surprise main.

### Function

| Capability | Input | Output | Rule |
|---|---|---|---|
| Run the canary corpus | repository tree and `packages/daedalus/corpus/` cases | pass or failing case report | every known-good case must pass, every known-bad case must exit non-zero and print its expected finding, and every model bug config must break its invariant; a case marked `kept_for` is left to the run over every model |
| Run the scheduled health run | `main` at pinned release tag, nightly or every 20 merges | GitHub issue plan (open, comment or close) | a check counts as sound only when it passes on `main` and fails on its seeded bad input printing its finding; crashes without the finding count as unhealthy |
| Cut a Daedalus release | push to `main` carrying a new semver in `packages/daedalus/package.json` | immutable git tag `daedalus-v<version>` | cut once per version when no tag exists yet ([SemVer](ref:semver)) |
| Select kit provenance per check | pinned release version, check id | `release` or `branch` with reason | runs from the pinned tag worktree when the pin is at or above the check's `since` version; otherwise runs from the branch and logs why, except the release's verdict on a change to the kit, which is left out |
| Judge a change to the kit | a change that touches `packages/daedalus`, the pinned release | pass, or each rule of the release that refuses it | the release runs its own rules about a repository on the checkout, with the checkout's lists; a rule changed on purpose is named in `last-release.json` with its decision, for that release alone ([EE-797](../../../decisions/EE-797.json)) |
| Enforce inheritance on upgrades | PR diff, pin change, shrink-only lists | pass or refusal | only a PR that bumps the Daedalus pin (`daedalusVersion`, or `company/daedalus.json` while Naive's legacy alias stands) may add entries to a shrink-only list; every other PR may only shrink it ([EE-371](../../../decisions/EE-371.json)) |
| Publish package and release codemods | release tag, migration scripts | published package and codemod runner | not built (roadmap item `daedalus-release-migrations` and EE-368 point 3) |
| Pack the kit | the source tree | one compiled tarball | it holds what its commands and rules reach and no more; a code file of Naive that is not on the list in `packages/daedalus/scripts/pack.ts` stops the pack ([EE-790](../../../decisions/EE-790.json)) |
| Run installed in another repository | the installed package, that repository | the same verdicts, or why a rule does not apply | its settings and lists are read from its own `.daedalus/` folder, never from Naive's ([ports](../../../../packages/daedalus/src/ports/README.md#installed-in-another-repository)) |
| Run the pre-build whole-system verification | the Daedalus views at one `main` commit | findings list and one verdict, pass or blocked, naming the commit and the checked views | items WSV-1 to WSV-4 of [whole-system verification](../whole-system-verification/record.md); blocking classes and order per [EE-477](../../../decisions/EE-477.json); the verdict is the entry condition on `build` for feature builds ([EE-475](../../../decisions/EE-475.json)) |

### Authority

| Action | Who may act | Rule |
|---|---|---|
| Run canary corpus and per-PR checks | CI system or any developer/agent locally | read-only verification; cannot waive a failing check |
| Open, comment on or close a health-run issue | `daedalus-health.yml` automation | strictly one open issue per unhealthy check (`OneIssue`) |
| Cut a release tag (`daedalus-v<version>`) | `daedalus-release.yml` on `main` push | triggered only by a merged version bump in `packages/daedalus/package.json` |
| Bump the Daedalus pin (`daedalusVersion`, or `company/daedalus.json` while Naive's legacy alias stands) and add new-rule violations to shrink-only lists | upgrade PR reviewed and merged through the merge queue | only an upgrade PR may grow a shrink-only list (`OnlyUpgradeGrowsList`) |
| Publish external package or run a destructive release migration | person-approved release workflow | not built |

### Behavior

Two statecharts govern this view:

1. **Health run lifecycle ([HealthRun.tla](../models/health-run/HealthRun.tla)):** each check is classified as `sound`, `silent`, `broken` or `crash`. A schedule fires nightly, manually, or on every 20th merge; every check runs against both `main` (baseline) and its seeded known-bad case; `issuePlan` opens at most one issue per unhealthy check, comments while it stays unhealthy, and closes the issue on the first sound run. Invariants: `TypeOK`, `NoFalseHealth`, `OneIssue` (holds in 230 distinct states).
2. **Release inheritance ([Inherit.tla](../models/inherit/Inherit.tla)):** a consumer pins a released version `v`. Normal PRs run against `v` and may only shrink lists. An upgrade PR bumps the pin to `v'`, runs `v'` against the tree, and adds any new-rule findings to the shrink-only list in that same PR so `main` stays green at `v'`. Invariants: `PinIsReleased`, `MainGreenAtPin`, `CIGreen`, `OnlyUpgradeGrowsList` (holds in 95 distinct states).

### Structure

| Artifact | Path or identity | Role |
|---|---|---|
| Consumer pin | `daedalusVersion` in root `daedalus.manifest.json` ([EE-478](../../../decisions/EE-478.json)) | Pins the repository to a released Daedalus version. [`company/daedalus.json`](../../../../company/daedalus.json), holding `{ about, version }`, is Naive's legacy alias until an upgrade pull request migrates it |
| Release tag | `git tag daedalus-v<major>.<minor>.<patch>` | Immutable snapshot of the released build kit |
| Canary corpus | `packages/daedalus/corpus/checks.json` and `corpus/cases/*.json` | Known-good, known-bad and TLA+ model cases exercising every Daedalus check |
| Health issue plan | derived per run in `health.ts` | Maps each check's status and open GitHub issues to `open`, `comment`, `close` or `noop` |
| Release codemod bundle | planned per release | Automated migrations shipped alongside a new Daedalus release (not built) |
| Whole-system verification record | `docs/master/daedalus/whole-system-verification/` (`record.md`) | The one authoritative list of whole-system verification items, their step tables, the exit rule and the verdicts |

### Derivation

- **Check soundness** is derived from two runs: `baselineOk && badCaseFailedWithExpectedFinding`. A crash without the expected finding never counts as firing (`NoFalseHealth`).
- **Health schedule due** is derived from commit count modulo 20 or nightly cron (`due` in `health.ts`).
- **Kit provenance** (`release` vs `branch`) is derived from `company/daedalus.json`, the checked-out tag worktree and `CHECKS[id].since` in `kit.ts`.
- **Issue action** (`open` / `comment` / `close` / `noop`) is derived from the check's health result and the current list of open issues carrying that check's label.

### Effects

- Checks out the pinned release tag as a temporary git worktree during CI (`test.yml` and `daedalus-health.yml`).
- Creates git tags (`daedalus-v<version>`) on `main` pushes (`daedalus-release.yml`).
- Opens, comments on and closes GitHub issues for unhealthy checks (`github.ts`).
- Runs checks against `--root <repo>` so the released kit reads this repository's own shrink-only lists.

### Observation

- Every CI run prints whether each check ran from `release` or `branch` and why (`kit.ts`).
- The canary runner reports pass/fail per case, duration (`shard-seconds.ts`), and corpus coverage (`coverage.ts`).
- Health runs leave a durable audit trail on GitHub issues (opened on first failure, commented on repeat failure, closed on recovery).

## White box

### Purpose

Keep Daedalus self-testing and consumer-isolated in `packages/daedalus/src/testing/` so tool bugs fail loudly in the canary or health run and never silently corrupt downstream builds. Binding: [EE-359](../../../decisions/EE-359.json) and [`packages/daedalus/src/testing/README.md`](../../../../packages/daedalus/src/testing/README.md).

### Function

Pure judging, issue planning and provenance selection live in `case.ts` (`judge`), `health.ts` (`due`, `issuePlan`), `kit.ts` (`kitRun`, `CHECKS`) and `release.ts` (`Pin`, `tagOf`), driven by the Effect runner in `runner.ts` and CLI entry in `cli.ts`. Binding: `packages/daedalus/src/testing/case.ts`, `packages/daedalus/src/testing/health.ts`, `packages/daedalus/src/testing/kit.ts`, `packages/daedalus/src/testing/release.ts`, `packages/daedalus/src/testing/runner.ts`, `packages/daedalus/src/testing/cli.ts`.

### Authority

GitHub Actions workflows hold the only write permissions for tagging (`daedalus-release.yml`) and health issue management (`daedalus-health.yml`), while `preflight.ts` enforces that non-upgrade PRs only shrink registered baselines. Binding: `.github/workflows/daedalus-release.yml`, `.github/workflows/daedalus-health.yml`, and `packages/daedalus/scripts/preflight.ts`.

### Behavior

The two TLA+ models pin the exact code functions that implement each action: `due`, `judge`, `runCase`, `issuePlan`, `carryOut` for health runs, and `Pin` + `kit.ts` + `test.yml` for release inheritance. Binding: [HealthRun.tla](../models/health-run/HealthRun.tla) and [Inherit.tla](../models/inherit/Inherit.tla).

### Structure

| Part | Path | Status |
|---|---|---|
| Canary corpus and runner | `packages/daedalus/corpus/checks.json`, `packages/daedalus/src/testing/runner.ts`, `case.ts`, `coverage.ts` | built |
| Scheduled health run | `.github/workflows/daedalus-health.yml`, `packages/daedalus/src/testing/health.ts`, `github.ts` | built |
| Release tagger | `.github/workflows/daedalus-release.yml`, `packages/daedalus/src/testing/release.ts` | built |
| Consumer pin and per-PR runner | `company/daedalus.json`, `.github/workflows/test.yml`, `packages/daedalus/src/testing/kit.ts` | built: the placement, deletions and canary checks run from the pinned release |
| The last release on a change to the kit | `packages/daedalus/src/testing/last-release.ts`, `last-release.json` | built; it runs from the pinned release on every pull request that changes the kit, and not in the merge queue |
| Published npm/registry package | none yet | not built (EE-368, point 3) |
| Release codemods and migrations | none yet | not built (roadmap item `daedalus-release-migrations`) |

Binding: `packages/daedalus/src/testing/testing-test.ts` and `packages/daedalus/corpus/checks.json`.

### Derivation

All decision logic (`judge`, `due`, `issuePlan`, `kitRun`, `tagOf`) is pure and tested on in-memory inputs in `testing-test.ts`, `kit-test.ts` and `release-pin-test.ts`. Binding: `packages/daedalus/src/testing/testing-test.ts`, `packages/daedalus/src/testing/kit-test.ts`, and `packages/daedalus/src/testing/release-pin-test.ts`.

### Effects

Subprocess execution of checks and TLC runs through Effect programs in `runner.ts`, GitHub API calls through `github.ts`, and schema decoding of `company/daedalus.json` and corpus cases through `Schema`. Binding: `tools/repos/effect/packages/effect/src/Effect.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`, `packages/daedalus/src/testing/runner.ts`, and `packages/daedalus/src/testing/github.ts`.

### Observation

`cli.ts` prints structured verdicts and `kit.ts` logs provenance (`release` vs `branch` and reason) on every invocation; `shard-seconds.ts` tracks test shard timing. Binding: `packages/daedalus/src/testing/cli.ts` and `packages/daedalus/src/testing/shard-seconds.ts`.

## Relationships

| From | Edge | To | What it means |
|---|---|---|---|
| this view | realizes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) 6.2.2 and 6.3.8 in [groundwork and who runs it](../groundwork-and-who-runs-it/README.md) | supplies release infrastructure and continuous quality assurance for Daedalus |
| this view | feeds | [consumer readiness](../consumer-readiness/README.md) | `kitRun` supplies provenance fact 1 (`release` vs `branch`), and corpus cases supply the `canaried` rung |
| this view | gates | [the build method as a program](../build-method-program/README.md) | every pstack pin upgrade must pass the canary corpus before landing ([EE-369](../../../decisions/EE-369.json)) |
| this view | uses | [the rule registry](../rule-registry/README.md) | every registered rule owes a known-good and known-bad corpus case before promotion |
| this view | realizes | roadmap item `daedalus-release-migrations` | owns codemods and migrations shipped with a release |
| this view | owns | [whole-system verification](../whole-system-verification/record.md) | holds items WSV-1 to WSV-5, the exit rule and the verdicts |
| this view | verify (whole-system) | the views each item checks | WSV-1 and WSV-2 (gray-box scenario traces), WSV-3 (black-box correspondence rule), WSV-5 (gray-box integration test) |

## Runtime view

### Daedalus releases a rule that Naive's main already breaks

Trigger: a new Daedalus release `v2` adds a rule that Naive's `main` violates, while Naive is pinned at `v1`. The full sequence and bug paths are also mirrored in [the build method in Effect](../../D14-the-build-method-in-effect/README.md#runtime-view-daedalus-releases-a-rule-naive-breaks).

```mermaid
sequenceDiagram
  participant D as Daedalus release
  participant M as Naive main (pin v1)
  participant U as Upgrade PR (pin v2)
  participant CI as Per-PR CI

  D->>D: tag daedalus-v2 with new rule
  Note over M: main stays green; CI still checks out v1
  U->>CI: bump company/daedalus.json to v2 + list existing violations
  CI->>CI: run v2 against upgrade PR tree
  CI-->>U: pass (new violations listed in same upgrade PR)
  U->>M: merge upgrade PR
  Note over M: main is green at v2; later PRs may only shrink the list
```

### The pre-build gate blocks feature builds

1. Before Build #1, the spec-level items WSV-1 to WSV-3 run on the Daedalus views at one `main` commit, and WSV-4 gives the verdict by the exit rule.
2. A blocking finding leaves the verdict blocked, so no feature build's `method-run` leaves `agree` for `build`, and Build #1 does not start, until the finding is fixed in the specs or a person accepts it as a known risk by message id or EE id.
3. A passing verdict unlocks Build #1, the walking skeleton, whose integration test WSV-5 includes at least one smoke case against a real temporary git repository.
4. Feature Build #2 starts only after Build #1 passes. A later change to any checked view makes the verdict stale, and the gate runs again.

### Verification cadence across lifecycle phases

The V-Model pairs each design level with the check that proves it: component design with unit tests, interfaces with integration tests, architecture with system verification, and requirements with acceptance validation. Mapped onto the four lifecycle phases of [groundwork and who runs it](../groundwork-and-who-runs-it/README.md#lifecycle-phases-inception-elaboration-construction-transition), it sets how heavy the checks are at each point, so a feature build does not repeat the one-time Elaboration work.

| When | Checks | How often |
|---|---|---|
| Elaboration | Architecture Verification, the design audit that shows the specs do not contradict each other (the pre-build whole-system verification gate); the Walking Skeleton proof, including WSV-5 against a real temporary git repository; and CI gate readiness, so later builds do not stall on broken gates | once, before feature builds |
| Construction | on every pull request: automated CI checks, `preflight`, unit and integration tests, the independent `verifier`, and a deliberate-break proof for each new gate or contract | every pull request; the full Elaboration overhead is not repeated after each feature build |
| Release or cross-cutting boundary | Whole-System Verification, a refresh of the [WSV record](../whole-system-verification/record.md), before a major release or when a cross-cutting boundary or invariant changes | at those boundaries only |
| Transition | release pinning, and Acceptance Validation on a real external consumer repository, the `proven` rung of [consumer readiness](../consumer-readiness/README.md) | once per release that reaches a consumer |

### Failure scenarios (from TLC bug configs)

- **Inherit model ([models/inherit](../models/inherit/README.md)):**
  1. `inherit/latest.cfg` breaks `CIGreen` in 1 step: CI checks against the newest Daedalus instead of the pin, so a new rule turns `main` red with no Naive change.
  2. `inherit/nogate.cfg` breaks `MainGreenAtPin` in 2 steps: the upgrade PR is checked at the old pin, merges, and leaves `main` red at its new pin.
  3. `inherit/grow.cfg` breaks `OnlyUpgradeGrowsList` in 1 step: an ordinary Naive PR breaks a rule and adds it to the shrink-only list instead of fixing it.
- **Last-release model ([models/last-release](../models/last-release/README.md)):** `last-release/itself.cfg` breaks `NoSilentLoosening`: the changed rule judges its own change. `last-release/nolist.cfg` breaks `AnAgreedChangeLands`: nothing can name a rule changed on purpose. `last-release/kept.cfg` breaks `NamedOnlyWhileRefused`: a rule stays named after it needs to be.
- **Health-run model ([models/health-run](../models/health-run/README.md)):**
  4. `health-run/nobaseline.cfg` breaks `NoFalseHealth` in 4 steps: without checking `main` first, a broken check that fails on everything counts as firing.
  5. `health-run/crashcounts.cfg` breaks `NoFalseHealth` in 4 steps: a check that crashes on its known-bad input counts as firing because it exited non-zero without printing its finding.
  6. `health-run/nodedupe.cfg` breaks `OneIssue` in 8 steps: a check that stays silent across two health runs opens a duplicate issue.

## Models

| Model | Configs | TLC result |
|---|---|---|
| [models/health-run](../models/health-run/README.md) | `design.cfg`, `nobaseline.cfg`, `crashcounts.cfg`, `nodedupe.cfg` | `design.cfg` holds (`TypeOK`, `NoFalseHealth`, `OneIssue`) in 230 distinct states; each bug config breaks its invariant |
| [models/inherit](../models/inherit/README.md) | `design.cfg`, `latest.cfg`, `nogate.cfg`, `grow.cfg` | `design.cfg` holds (`PinIsReleased`, `MainGreenAtPin`, `CIGreen`, `OnlyUpgradeGrowsList`) in 95 distinct states; each bug config breaks its invariant |
| [models/last-release](../models/last-release/README.md) | `design.cfg`, `itself.cfg`, `nolist.cfg`, `kept.cfg` | `design.cfg` holds (`NoSilentLoosening`, `AnAgreedChangeLands`, `NamedOnlyWhileRefused`) in 65 distinct states; each bug config breaks its invariant |

## Quality

Read against [ISO/IEC 25010](ref:iso-iec-25010).

| Characteristic | Target | How it is verified |
|---|---|---|
| Reliability | zero silent checks undetected past 24 hours or 20 merges; zero duplicate health issues | `HealthRun.tla` (`NoFalseHealth`, `OneIssue`) and nightly `daedalus-health.yml` |
| Compatibility | consumer main never breaks from an unpinned upstream Daedalus release | `Inherit.tla` (`PinIsReleased`, `MainGreenAtPin`, `CIGreen`, `OnlyUpgradeGrowsList`) and `kit-test.ts` |
| Maintainability | adding a check's canary case adds one JSON file under `packages/daedalus/corpus/cases/` with no runner edits | `coverage.ts` and `testing-test.ts` |
| Performance efficiency | per-PR corpus runs stay within CI shard time budgets | `shard-seconds.ts` |

## Standards

| Standard | How this view uses it |
|---|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | This page is an architecture view conforming to the 13 sections of [EE-406](../../../decisions/EE-406.json) |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Realizes 6.2.2 (Infrastructure management) and 6.3.8 (Quality assurance) |
| [ISO/IEC 25010](ref:iso-iec-25010) | Supplies the quality characteristics in the Quality section |
| [SemVer](ref:semver) | Version format (`major.minor.patch`) enforced by `Pin` in `release.ts` and tags `daedalus-v<version>` |
| [TLA+](ref:tla-plus) | Formal verification of `HealthRun.tla` and `Inherit.tla` under TLC |

## Decisions

| Decision | What it settles for this view | Enforcer |
|---|---|---|
| [EE-359](../../../decisions/EE-359.json) | Daedalus is tested as a phase of its own via the canary corpus and the scheduled health run (nightly or every 20 merges), and CI runs the pinned release | `packages/daedalus/src/testing/runner.ts`, `daedalus-health.yml` |
| [EE-368](../../../decisions/EE-368.json) | Daedalus is consumed only as releases through `company/daedalus.json`, with a published package planned for external repositories | `packages/daedalus/src/testing/release.ts`, `daedalus-release.yml` |
| [EE-371](../../../decisions/EE-371.json) | Three inheritance rules: CI runs at the pin, the upgrade PR lists existing violations of new rules, and only an upgrade PR may grow a shrink-only list | `packages/daedalus/scripts/preflight.ts`, `packages/daedalus/src/testing/kit.ts` |
| [EE-797](../../../decisions/EE-797.json) | The last release runs its rules about a repository on a change to the kit, and a rule changed on purpose is named with its decision for that release alone | `packages/daedalus/src/testing/last-release-test.ts` |
| [EE-392](../../../decisions/EE-392.json) | Daedalus is one package (`packages/daedalus`) | `packages/daedalus/src/placement.ts` |

| [EE-449](../../../decisions/EE-449.json) | `packages/daedalus` is published as `@mgnmty/daedalus` on GitHub Packages first, from `daedalus-release.yml` on the `daedalus-v<version>` tag with npm provenance, and mirrored to public npm only when an outside business asks to pin it; publishing needs a `--dry-run` tarball check and a canary corpus pass on the exact release commit, and runs only from a signed release tag on `main` | `needs-judgment` until the published package workflow and its safeguards are built |
| [EE-450](../../../decisions/EE-450.json) | Every migration shipped with a Daedalus release is a pure, idempotent Effect transform under `packages/daedalus/src/migrations/<version>/`, with a `--dry-run` flag and a canary case proving the migrated tree passes the new rule | `needs-judgment` until the release codemod runner is built |

Torian approved these two decisions on 2026-12-19 at 11:32Z, on the recommendations in pull request #988.

Torian agreed to the next decision on 2026-12-30.

| Decision | What it settles for this view | Enforcer |
|---|---|---|
| [EE-790](../../../decisions/EE-790.json) | Daedalus is a package a repository installs, proved in a repository other than Naive's; Torian is asked before the first version is published | `packages/daedalus/src/ports/package-test.ts` for the package; `needs-judgment` for asking before the first version |

| [EE-474](../../../decisions/EE-474.json) | Whole-system verification items are `verify` edges to sets of views, stored once in `whole-system-verification/`, which this view owns | `needs-judgment` |
| [EE-478](../../../decisions/EE-478.json) | The canonical release pin is `daedalusVersion` in root `daedalus.manifest.json`; `company/daedalus.json` is Naive's legacy alias until an upgrade pull request migrates it | `needs-judgment` until the `daedalusVersion` field and its reader are built |
| [EE-477](../../../decisions/EE-477.json) | Blocking finding classes, person-only known-risk acceptance, and the order spec-level gate, Build #1, feature Build #2 | `needs-judgment` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A new Daedalus release changes rules while consumers stay pinned at their old release until an explicit upgrade PR lands ([Inherit.tla](../models/inherit/Inherit.tla)) |
| 2 | answered | Shrink-only lists are read from the consumer repository at `--root` on every run, so the released kit always reads current lists ([Black box: Effects](#effects)) |
| 3 | answered | Health runs start on a cron schedule, manual dispatch or every 20th merge; release tags start on a merged version bump (`due` in `health.ts`, `daedalus-release.yml`) ([Black box: Authority](#authority)) |
| 4 | answered | A missing pin or a pin older than a check's `since` version falls back explicitly to the branch and prints why rather than misjudging the tree ([Black box: Function](#function)) |
| 5 | answered | If a person does not fix a silent check before the next health run, `issuePlan` comments on the existing issue instead of opening a second ([HealthRun.tla](../models/health-run/HealthRun.tla), `OneIssue`) |
| 6 | answered | Duplicate release pushes for an already-tagged version are no-ops in `daedalus-release.yml`, and repeated health failures deduplicate onto one issue ([Black box: Behavior](#behavior)) |
| 7 | answered | A check that passes on bad input or crashes without its finding is caught by `judge` in the canary corpus and nightly health run ([HealthRun.tla](../models/health-run/HealthRun.tla), `NoFalseHealth`) |
| 8 | answered | Per-PR corpus runtime is bounded and tracked per CI shard by `shard-seconds.ts`, and health runs are bounded to nightly or every 20 merges ([White box: Observation](#observation)) |
| 9 | open | Publishing a package version to an external npm registry is irreversible; publishing safeguards and dry-run release verification are not built |
| 10 | answered | Concurrent PRs each check out their own temporary git worktree for the pinned tag, and `issuePlan` deduplicates by check label ([Black box: Effects](#effects)) |
| 11 | answered | A cancelled CI or health run leaves no partial tag or mutated pin; tags are cut only after merge to `main` ([Black box: Authority](#authority)) |
| 12 | answered | Authority per action is fixed in [Black box: Authority](#authority): CI runs checks, workflows tag and file health issues, and upgrade PRs go through normal review |

## Open work

2. **Published package for external repositories.** Publish `packages/daedalus` to a package registry with immutable semver versions and provenance so outside repositories can pin it. Not built (EE-368, point 3).
3. **Release codemods and migrations (`daedalus-release-migrations`).** Ship optional codemods alongside a Daedalus release so an upgrade PR can fix new-rule violations automatically instead of only adding them to shrink-only lists. Not built (roadmap item `daedalus-release-migrations`).
4. **Whole-system verification.** Build the static cross-view contract check (WSV-3), the gate reader (WSV-4), and the walking skeleton smoke case against a real temporary git repository (WSV-5); add `whole-system-verification` to the record folders that `check-view-sections.ts` skips. None of these is built.

### Folded out of this view

Nothing was deleted from the prior summary: the seven-row status table and the "How Naive inherits the standard" section were expanded into the 13 sections above.
