# D11. Build readiness (the preflight)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository and GitHub Actions |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: TLA+ models [`models/build/Build.tla`](../daedalus/models/build/Build.tla) (derived.cfg: 156 states), [`models/claim/Claim.tla`](../daedalus/models/claim/Claim.tla) (design.cfg: 108 states), and [`models/build-spec/BuildSpec.tla`](../daedalus/models/build-spec/BuildSpec.tla) (BuildSpec.cfg: 14 states); bug configs in Runtime view |
| Evidence | [`models/build/`](../daedalus/models/build/Build.tla); [`models/claim/`](../daedalus/models/claim/Claim.tla); [`models/build-spec/`](../daedalus/models/build-spec/BuildSpec.tla); tests `packages/naive/src/engine/kinds/build-test.ts`, `packages/daedalus/scripts/preflight-test.ts`, `packages/daedalus/scripts/preflight-frozen-test.ts`, `packages/daedalus/scripts/tla-test.ts`, `packages/daedalus/scripts/check-registries-test.ts`, `packages/naive/src/engine/kinds/claim-test.ts`, `packages/daedalus/scripts/claims-test.ts` |
| Encoded as schema | yes: the build record and the five-step entry as Effect Schema in `packages/daedalus/scripts/preflight.ts` |
| Implemented | partly: the `build` kind (`packages/naive/src/engine/kinds/build.ts`), the preflight (`packages/daedalus/scripts/preflight.ts`) with gates 4 to 6 and the pinned TLC runner (`packages/daedalus/scripts/tla.ts`); its job (`.github/workflows/preflight.yml`, not yet required), the registry check (`packages/daedalus/scripts/check-registries.ts`); claims: the `claim` kind (`packages/naive/src/engine/kinds/claim.ts`) and the claim command (`packages/daedalus/scripts/claims.ts`), whose merge check runs as `node packages/daedalus/scripts/preflight.ts --claims` and which the job does not run yet |
| Sources | Torian 2026-12-15 (EE-339); EE-342, EE-346, EE-348, EE-361, EE-415 to EE-417 |
| Fold pass | new 2026-12-15, verified by Torian 13:14Z with all three recommendations; rewritten as a gate table per his 13:32Z decision |
| Serves | Every code pull request, merge group, and outside builder claiming an open build in this repository (FD1, FD4) |
| Binds | [Programs](../B15-programs/README.md), [The build method as a program](../daedalus/build-method-program/README.md), [Roadmap state](../D12-roadmap-state/README.md), [The build method in Effect](../D14-the-build-method-in-effect/README.md), [Standards coverage](../daedalus/standards-coverage/README.md) |

## Stakeholders and concerns

- **Torian (founder and owner):** No code merges unless its realized views are verified on main, every touched path has a five-step verdict, every cited decision is in force, and frozen build-spec tests cannot be weakened by a builder.
- **Outside builders (Cursor, Hermes, local models):** Need one atomic claim mechanism (`claims.ts take`) so two agents never build the same item, one frozen build package with clear gates, and bounded context packs.
- **Verifiers and GitHub merge queue:** Need deterministic, pure readiness evaluation at the exact merge-group commit with no cached status that can go stale.

## Context

Build readiness is the repository-specific binding of the build method's pre-merge gates. Every code pull request passes through `preflight.ts` against `origin/main` (and through GitHub's merge queue on merge groups). The preflight reads only base-branch truth (views, five-step entries, decisions, shrink-only baselines) plus the pull request's build record and diff, and derives the `build` node's readiness state on every run.

```mermaid
flowchart LR
  Base["origin/main (views, five-step, decisions, baselines)"] --> Preflight["preflight.ts (gates 1-6, --claims)"]
  PR["Pull request (build record, diff, trailers)"] --> Preflight
  Refs["Git refs (refs/claims/*)"] --> Claims["claims.ts (queue, take, release, expire)"]
  Claims --> Preflight
  Preflight --> Queue["GitHub merge queue (.github/workflows/preflight.yml)"]
  Checks["Daedalus docs & contract checks (EE-346, EE-348, EE-416)"] --> Queue
```

## Black box

### Purpose

Prevent unverified, undesigned, undecided, or conflicting code changes from merging into `main` by deriving build readiness purely from base-branch records, enforcing frozen acceptance specs for outside builders, coordinating single-owner build claims, and keeping context packs within token budgets.

### Function

- **Gate 1 to 3 readiness evaluation (the `build` kind):** Check that every realized view is on `main` and verified (gate 1: `unplanned`), every changed code path is covered by a five-step entry whose `delete` verdicts are satisfied (gate 2: `designed`), and every cited decision is `in-force` (gate 3: `passed`); otherwise the build is `ready`.
- **Exemptions:** Docs-only changes (`isDocsPath`, including `isDocsData`: `doc-claims.lock.json`, standards catalog records and docs-check shrink-only lists per EE-461) and dependency-pin-only changes (`package.json`, `package-lock.json`, `tools/repos/`) are exempt from build records. Plan data (JSON under `docs/master/` or `docs/decisions/`, plus `isDocsData`) is docs for preflight but runs tests in CI (`isPlanData`). Docs pull requests that edit a view's status lines are not exempt once EE-342's citation resolver is built.
- **Build specs (gates 4 to 6):** For open builds handed to outside builders, require a pinned TLA+ model checked by TLC (gate 4), a person-agreed build spec with skeleton commit and frozen test paths (gate 5), and zero builder edits to frozen test files (gate 6).
- **Build contracts (EE-348):** Every node kind declares its machine table, events, guards, invariants, and error tags in a JSON contract checked by `check-design-docs-contracts.ts`.
- **Rules that were skills (EE-346):** Mechanical checks (view headers, platform words, binding terms, runtime views, bug paths, model pins, gap tables, not-built ledger, citations, view sections, context budgets) run as deterministic code checks with shrink-only baselines.
- **Claims (the `claim` kind):** Atomic create-only Git ref leases (`refs/claims/<build>`) via `claims.ts` (`queue`, `take`, `release`, `expire`, `show`) ensure at most one agent holds a build at a time, with expiry so abandoned claims return to the queue.
- **Lost sentences:** A pull request that rewrites a view names every sentence it takes away, with a reason, under the body's heading `Lost sentences` ([the gate](lost-sentences.md)).
<<<<<<< HEAD
- **The first commit comes before the code:** A new build whose failing test was committed after its code is refused (EE-698).
  The preflight reads three signs in git: the two commits are two seconds apart or less, finished code was taken out and put back, or no code follows the first commit on its own line ([`first-commit.ts`](../../../packages/daedalus/scripts/first-commit.ts)).
  Work whose code existed on 2026-12-28 at 04:38Z merges when its record names EE-698 and says how it was made.
  Where its commits were made again since, the record names the commit or pull request that holds the older code, and the reviewer looks there.
  It does not prove that a test was written first: work cut into commits some minutes apart shows no sign.
=======
>>>>>>> local-first-commit
- **Nothing lost:** A change deletes a decision in force only when a decision in force names it in `supersedes`, and undoes a recent commit of main only when a commit message says `Undoes: <sha> <why>`. The preflight checks both on the pull request and in the merge queue ([`preflight-lost.ts`](../../../packages/daedalus/scripts/preflight-lost.ts)).
- **Context budget (EE-415 to EE-417):** Keep living docs and open-build context packs within byte and token budgets enforced by `check-context-budgets.ts` and a shrink-only `context-budgets.json` baseline.

### Authority

- Only a person moves a build toward `ready` by merging verified views, five-step entries, and `in-force` decisions onto `main`, or by signing `agreed_by` on a build spec.
- A pull request cannot verify its own view, add its own five-step line, or enact its own decision because preflight reads those exclusively from the base commit.

Not built: the preflight reading `verified by` citations and resolving them (EE ids against `docs/decisions/`, message ids against a store of the person's messages a check can read), and the end of the exemption for docs pull requests that change a view's status lines (EE-342).

The preflight checks `agreed_by` for its form only, an EE id or a message id: resolving it against the decision log or the person's messages is not built.
- Trust: every agent pushes with Torian's one GitHub token, so a claim stops accidents, not an agent that lies. A trailer is text any agent can write, and a ref is a push any agent can make. Real identity needs one GitHub App or token per harness, so authorship tells agents apart (not built).
- Design and docs edits are not claimable today: a docs-only change is exempt from build records, so two threads can edit one view at once. Claims for views, `refs/claims/view-<id>`, are the follow-up (not built).

### Behavior

#### Build readiness table (derived, never stored)

| Order | Gate | Edge the kind reads | Fails as |
|---|---|---|---|
| 1 | every realized view is on main and verified | `requires` (each view) | unplanned |
| 2 | every changed code path is covered by a five-step line | `contains` (each path) | designed |
| 3 | every cited decision is in force | `cites` (each decision) | passed |
| 4 | build spec TLA+ model passes TLC (design holds, bug configs break) | `verified_by` | spec-unverified |
| 5 | build spec has `agreed_by` and skeleton commit, and is the text that agreement was given to | `agreed_by` | spec-unagreed |
| 6 | every frozen file and every acceptance test, listed or not, is as the skeleton has it, or is the clean git merge of the skeleton and main | `freezes` | frozen-edited |
| none fail | | | ready |

#### Claim lifecycle (model checked by `Claim.tla`)

A claim moves from `free` to `held` via atomic create-only push (`git push --force-with-lease=refs/claims/<build>:`) and back to `free` on `release`, `expire` (past TTL), or merge. Two builders racing on `free` see one push succeed and the other refused; a builder may never hold a claim without matching the pull request's branch and trailer when `--claims` runs.

### Structure

| Record | Path | Holds |
|---|---|---|
| Build record | `docs/master/daedalus/builds/<id>.json` (for D11/D12/D14) or `docs/master/builds/<id>.json` | `id`, `realizes[]`, `five_step`, `decisions[]`, `design` (the path of its `*.design.ts` module) or `no_design` (why it has none), which the preflight asks of every new build that is not a plan (EE-564), optional `spec` (gates 4 to 6: `model`, `skeleton`, `frozen[]`, `agreed_by`, `version`) |
| Five-step entry | `docs/master/five-step/<id>.json` | `id`, `date`, `lines[]` (`paths` glob, `verdict`: `keep | merge | delete | add`, `why`) |
| Decision record | `docs/decisions/EE-<NNN>.json` | `id`, `status` (`in-force`), `affects[]`, `enforcer` |
| Claim ref payload | `refs/claims/<build>` (annotated tag/commit blob) | `build`, `agent`, `branch`, `claimed_at`, `expires_at` |
| Shrink-only baselines | `docs/master/no-spec-builds.json`, `packages/daedalus/src/checks/*.json` | grandfathered findings that may only decrease |

Not built (owner F-master): the two build record fields, the rubric data and the dependency audit.

### Derivation

- Build state (`unplanned | designed | passed | ready`) is a pure function of base-commit records and the pull request diff, never cached on the build record (`Build.tla`: `derived.cfg` holds in 156 states; `cached.cfg` breaks when a decision is withdrawn or a view changes after a cached pass).
- Queue eligibility and context-pack token counts in `claims.ts queue` are derived live from open draft PRs, `refs/claims/*`, and the referenced files.

### Effects

- `preflight.ts` is read-only over Git objects and repository files.
- `claims.ts take`, `release`, and `expire` perform atomic Git ref updates against `origin` (`refs/claims/*`).
- CI executes `preflight.ts` and `node test.ts` on pull requests and GitHub merge groups (`.github/workflows/preflight.yml`).

### Observation

- `preflight.ts` prints each failed gate, failing path or missing decision, and exits non-zero on failure.
- `claims.ts queue` prints every open build with its context-pack token size and free/held status, plus every shrink-only baseline's remaining count.
- `check-design-docs.ts`, `check-view-sections.ts`, `check-context-budgets.ts`, and `check-registries.ts` report structured per-gate counts and support `--json`.

## White box

### Purpose

Bind build readiness, frozen build specs, atomic claims, and mechanical docs checks to pure Effect programs and Effect `Schema` contracts in `packages/daedalus/` and `packages/naive/src/engine/kinds/` so local runs, outside builders, and GitHub Actions execute identical checks. Binding: `packages/daedalus/scripts/preflight.ts`, `packages/naive/src/engine/kinds/build.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Function

- `packages/naive/src/engine/kinds/build.ts` implements the pure `build` node kind and gate evaluation (gates 1 to 6).
- `packages/daedalus/scripts/preflight.ts` reads base and head trees, classifies changed paths via `packages/daedalus/scripts/ci-paths.ts` (`isDocsPath`, `isPlanData`), resolves build records via `packages/daedalus/src/builds.ts`, verifies deletion verdicts via `packages/daedalus/src/deletions.ts`, and invokes `packages/daedalus/scripts/tla.ts` for pinned TLC 1.7.4 checks.
- `packages/naive/src/engine/kinds/claim.ts` and `packages/daedalus/scripts/claims.ts` implement the `claim` kind and Git ref lease operations.
- `packages/daedalus/src/checks/check-design-docs.ts`, `check-design-docs-contracts.ts`, `check-view-sections.ts`, `check-context-budgets.ts`, and `packages/daedalus/scripts/check-registries.ts` enforce EE-346, EE-348, and EE-416. Binding: `packages/daedalus/scripts/preflight.ts`, `packages/daedalus/scripts/ci-paths.ts`, `packages/daedalus/src/builds.ts`, `packages/daedalus/src/deletions.ts`, `packages/daedalus/scripts/claims.ts`, `packages/daedalus/scripts/tla.ts`.

### Authority

- Base-commit reads in `packages/daedalus/scripts/preflight.ts` use `git show <base>:<path>` so head-branch edits to views, five-step files, or decisions cannot bypass gates 1 to 3.
- Gate 6 diffs frozen paths against the skeleton commit recorded in the build spec, allowing merges from `main` while rejecting builder edits to frozen tests.
  When `main` changed a frozen file, the head must hold exactly what git makes by merging the skeleton and `main`: a conflict, a dropped test or any other difference is the builder's edit.
- Every acceptance test is frozen, whether or not the spec's `frozen` list names it (`packages/daedalus/scripts/preflight-agreed-test.ts`).
  A build that only writes tests for rules the code already keeps lists as its acceptance test one that fails until each of those rules has a test, because the written tests pass from the start and gate 6 needs one that failed.
- Gate 5 compares the spec with the first text that named a skeleton under the same `agreed_by`: a spec amended after that needs a new agreement, and one put back does not.

Not built: the preflight job running the claim check (`--claims`, with `--hold` when the pull request carries the label), because it fails every pull request whose build no agent has claimed; the claim check in a merge group, whose head is GitHub's merge commit and so on no claim's branch; the stacked refusal in the take command, which does not know which builds a build follows; deleting the ref of a merged claim; the ruleset on `refs/claims/*`; and the expiry workflow that runs `expire` every hour.

Binding: `packages/daedalus/scripts/preflight.ts`, `packages/daedalus/scripts/claims.ts`.

### Behavior

- `Build.tla` (`derived.cfg` holds, 156 states; `cached.cfg` breaks) proves that deriving readiness at merge time prevents stale approvals after a decision is superseded or a view changes.
- `Claim.tla` (`design.cfg` holds, 108 states; `noatomic.cfg` and `noguard.cfg` break) proves mutual exclusion under concurrent takes and branch/claim matching at merge.
- `BuildSpec.tla` (`BuildSpec.cfg` holds, 14 states; `BuildSpecNoFreeze.cfg` breaks in 5 steps; `BuildSpecNoVersion.cfg` breaks in 6 steps) proves frozen tests and spec-version binding prevent builders from weakening acceptance criteria. Binding: `docs/master/daedalus/models/build/Build.tla`, `docs/master/daedalus/models/claim/Claim.tla`, `docs/master/daedalus/models/build-spec/BuildSpec.tla`.

### Structure

- Build records and five-step entries are decoded with Effect `Schema` in `packages/daedalus/scripts/preflight.ts`.
- Claim payloads and states are modeled with Effect `Schema` in `packages/naive/src/engine/kinds/claim.ts`.

Not built (owner F-master): the README table generator, and the rules that read other sources: an error tag against the code's tagged errors, a predicate's existence, a derived example as a test, a changed record schema's version, a term against the B17 catalog, and gap table rows 8 and 9 of the kind.

Binding: `packages/daedalus/scripts/preflight.ts`, `packages/naive/src/engine/kinds/claim.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Derivation

- `packages/naive/src/engine/kinds/build.ts` computes readiness purely from `(buildRecord, views, fiveStep, decisions, diff, frozenCheck)` with zero stored status field.
- `packages/daedalus/scripts/preflight-baselines.ts` verifies that no modified shrink-only baseline grew relative to `origin/main`, and that no entry joined or moved back in a baseline held entry by entry (`moves`), except on a Daedalus upgrade pull request that raises the version pin or a pull request that adds a person-signed baseline-reset decision (EE-371).
- `packages/daedalus/src/checks/check-context-budgets.ts` derives byte sizes of living docs and enforces `context-budgets.json` shrinking. Binding: `packages/naive/src/engine/kinds/build.ts`, `packages/daedalus/scripts/preflight-baselines.ts`, `packages/daedalus/src/checks/check-context-budgets.ts`.

### Effects

- File and Git subprocess reads execute through Effect services (`VentureFs` in `packages/naive/src/core/effect/fs.ts` and Git helpers in `packages/daedalus/scripts/preflight.ts` and `claims.ts`), wired via `Context.Tag` and `Layer` so `build-test.ts`, `preflight-test.ts`, `preflight-frozen-test.ts`, and `claims-test.ts` run deterministically on temporary repos and in-memory fixtures.
- Failures use typed Effect errors (`CannotRun` in `packages/naive/src/core/effect/errors.ts`, built on `Data.TaggedError`). Binding: `packages/naive/src/core/effect/fs.ts`, `packages/naive/src/core/effect/errors.ts`, `tools/repos/effect/packages/effect/src/Context.ts`, `tools/repos/effect/packages/effect/src/Layer.ts`, `tools/repos/effect/packages/effect/src/Data.ts`.

### Observation

- All checks run through `runMain` (`packages/naive/src/core/effect/run.ts`) with `Effect.fn` spans and consistent exit codes (0 pass, 1 finding, 2 unreadable input).
- `.github/workflows/preflight.yml` surfaces preflight output on every pull request and merge group. Binding: `packages/naive/src/core/effect/run.ts`, `.github/workflows/preflight.yml`, `tools/repos/effect/packages/effect/src/Effect.ts`.

## Relationships

- **[Programs](../B15-programs/README.md):** Defines the person-wait loop (section 8.5, `PersonWait.tla`) for decisions blocking a build, live-run impact on merge (section 8.1), and the single retire act (section 8.7, `Retire.tla`).
- **[The build method as a program](../daedalus/build-method-program/README.md):** Defines the build-method stages whose outputs become gates 1 to 6 here.
- **[Roadmap state](../D12-roadmap-state/README.md):** Reads the same build records and claim refs (`roadmap-state.ts --claims`) to derive item progress.
- **[The build method in Effect](../D14-the-build-method-in-effect/README.md):** Hosts the runtime view mirror of Daedalus's TLA+ models and Effect bindings.
- **[Standards coverage](../daedalus/standards-coverage/README.md):** Supplies the coverage and citation checks run alongside preflight.

## Runtime view

### Flow 1: an author opens a build

1. The author opens a pull request touching code with a build record in `docs/master/builds/<id>.json` (or `docs/master/daedalus/builds/<id>.json`).
2. GitHub Actions runs `preflight.ts --base origin/main`. Preflight reads views, five-step entries, and decisions from `origin/main`, verifies gates 1 to 3 (and gates 4 to 6 if a build spec is present), and verifies any shrink-only baselines only shrank.
3. On merge queue entry, GitHub runs preflight again against the merge-group commit so a base-branch change (such as a withdrawn decision) cannot slip through on a stale cached pass (`Build.tla`: `cached.cfg` bug path refused).

### Flow 2: two agents want the same build

```mermaid
sequenceDiagram
  actor A as Agent A
  actor B as Agent B
  participant G as GitHub (refs/claims/<build>)
  A->>G: git push --force-with-lease=refs/claims/<build>:
  B->>G: git push --force-with-lease=refs/claims/<build>:
  G-->>A: accepted (claim held)
  G-->>B: rejected (ref already exists, noatomic.cfg refused)
  B->>G: claims.ts queue -> take next free build
```

Failure path (`noguard.cfg`): if the merge check does not verify that the pull request's branch and trailer match the active claim holder, a second agent's branch can merge over another agent's live claim. Running `preflight.ts --claims` enforces the branch-to-claim guard.

### Flow 3: a local model builds against a frozen spec

```mermaid
sequenceDiagram
  box Local
    participant L as Local model (builder)
  end
  box GitHub
    participant PR as Build pull request
    participant PF as Preflight
  end
  box Outside
    participant P as Person
  end
  P->>PR: agrees build spec (gates 4-5), commits skeleton and frozen tests
  L->>PR: fills implementation bodies until frozen tests pass
  PR->>PF: runs gate 6 (diff frozen paths vs skeleton)
  alt builder edited a frozen test file
    PF-->>PR: fail gate 6 (BuildSpecNoFreeze.cfg refused)
  else spec version bumped after tests written
    PF-->>PR: fail version check (BuildSpecNoVersion.cfg refused)
  else all gates pass
    PF-->>PR: ready
  end
```

### Flow 4: two pull requests reach one view

Built in [`catch-up.ts`](../../../packages/daedalus/scripts/catch-up.ts), which the preflight runs: [two gates before work starts](gates-before-work.md#16-runtime-view-an-agent-starts-a-build-on-the-programs-view) walks the run. Failure path (`cu-open-only.cfg`, `cu-newer-only.cfg`): an older pull request on another topic pushes a change that reaches a view a newer one already holds. With the gate run only at opening, or owed only by the newer one, both merge and neither read the other. The catch-up gate runs on every push of either, so the older one's push fails until one of the two bodies answers the other (EE-629).

### Flow 5: the healer repairs a red check on a build's pull request

Not built. Designed in [Healing and learning](../daedalus/healing-and-learning/README.md) (EE-494), model [models/heal](../daedalus/models/heal/README.md): a rule routes the failure, a fixer or a model writes a patch, the failing check runs on it, and the healer pushes it pinned to that head; the preflight, the verifier and the required checks then judge it like any push. A frozen file is never patched. Failure paths: `heal/stale.cfg` breaks when the branch moves after verify and the fix lands on a head it never ran on; `heal/frozen.cfg` breaks when a patch edits a frozen test; `heal/unverified.cfg`, `heal/rerunloop.cfg`, `heal/modelfirst.cfg` and `heal/agentpromotes.cfg` each break one guard.

### Flow 6: a pull request lands right the first time

The andon and the station fields are `not built`. Designed in [Quality management](../daedalus/quality-management/README.md) (EE-505), model [models/qms](../daedalus/models/qms/README.md): the local station runs every rule whose station is local against a fresh main, the push meets CI and the verifier, and the queue merges only while main is green. Failure paths: `qms/noparity.cfg` breaks when the local station skips a rule CI runs and CI finds the defect after the push; `qms/stalemain.cfg` breaks the same way when the author checked against a stale main; `qms/noandon.cfg` breaks when the queue merges while main is red. `qms/design.cfg` holds.

### Flow 7: a pull request quotes Torian

1. The verifier agent (`verifier-agent.yml`) finds nothing wrong, and only the quotes of a decision record are left, which it cannot open. It sets the head's `verifier` status to pending, and only then reads the `quotes` status.
2. A second Claude, in a session that wrote none of the commits, opens each cited message in the project. `quotes.ts` compares the words, and the second Claude posts what it prints as a comment.
3. `verifier.yml` turns the comment into the `quotes` status of that head, and only then reads the `verifier` status. If that one waits for the quotes, it becomes a success or a failure.
4. Failure, in the order `quotes/readfirst.cfg` finds: the agent looks for the quotes and sees none, the comment lands and sees no verdict that waits, and then the agent says it waits. Nobody looks again, so the pull request never merges. Writing first and reading second refuses that order.
5. Failure, in the order `quotes/norecheck.cfg` finds: one side reads the first comparison, a second comparison lands and is settled, and then the first side writes what it read. Reading again after the write refuses it.
6. End state: the verdict says what the last comparison said. A pull request without that comparison stays pending and cannot merge.

## Models

| Model | Configs and results |
|---|---|
| [`models/build/Build.tla`](../daedalus/models/build/Build.tla) | `derived.cfg` holds (156 states); `cached.cfg` breaks when a decision or view changes after a cached pass |
| [`models/claim/Claim.tla`](../daedalus/models/claim/Claim.tla) | `design.cfg` holds (108 states); `noatomic.cfg` breaks mutual exclusion; `noguard.cfg` breaks branch-to-claim match |
| [`models/build-spec/BuildSpec.tla`](../daedalus/models/build-spec/BuildSpec.tla) | `BuildSpec.cfg` holds (14 states: `MergedMeetsSpec`); `BuildSpecNoFreeze.cfg` breaks in 5 steps; `BuildSpecNoVersion.cfg` breaks in 6 steps |
| [`models/catch-up/CatchUp.tla`](../daedalus/models/catch-up/CatchUp.tla) | `cu-design.cfg` holds (154 states: `NoBlindPair`); `cu-open-only.cfg` and `cu-newer-only.cfg` break in 5 steps. The gate it models is designed on [two gates before work starts](gates-before-work.md) |
| [`models/quotes/Quotes.tla`](../daedalus/models/quotes/Quotes.tla) | `quotes/design.cfg` holds: a verdict that waits for the quotes never passes unread and ends as the last comparison says (EE-661); `quotes/readfirst.cfg` breaks, because the verdict waits for ever; `quotes/norecheck.cfg` breaks, because it keeps an older comparison's answer. In words: [the ship scripts](../../../packages/daedalus/scripts/ship/README.md) |
| [`models/heal/Heal.tla`](../daedalus/models/heal/Heal.tla) | `heal/design.cfg` holds (3,603 states); `heal/unverified.cfg`, `heal/frozen.cfg`, `heal/rerunloop.cfg`, `heal/modelfirst.cfg`, `heal/stale.cfg` and `heal/agentpromotes.cfg` each break one rule. Designed in [Healing and learning](../daedalus/healing-and-learning/README.md) |
| [`models/qms/QMS.tla`](../daedalus/models/qms/QMS.tla) | `qms/design.cfg` holds (57 states); `qms/noparity.cfg` and `qms/stalemain.cfg` break `RightFirstTime`; `qms/noandon.cfg` breaks `NoMergeWhileRed`. Designed in [Quality management](../daedalus/quality-management/README.md) |

## Quality

- **Zero stale readiness:** Derived on every read from base-commit truth (`Build.tla`).
- **Deterministic pinned verification:** TLC runs against a pinned TLA+ jar (`tla.ts`) with reproducible exit codes.
- **Monotonic baselines:** Every shrink-only list (`preflight-baselines.ts`) may only decrease, except on a Daedalus upgrade pull request or under a person-signed baseline-reset decision (EE-371).
- **Bounded context:** Living docs and builder context packs stay within EE-416 byte and token limits.

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010):2022 (architecture description views and headers validated by `check-view-header.ts` and `check-view-sections.ts`).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288):2023 (verification, configuration management, and release readiness gates).

## Decisions

- **EE-339** (Torian, 2026-12-15): build readiness derived from base-commit records, exempting docs-only and dependency-pin PRs, enforced on the merge queue.
- **EE-342:** `verified by` requires a resolvable EE or message id; docs PRs changing status lines are not exempt.
- **EE-346:** mechanical skill rules encoded as checks with shrink-only baselines.
- **EE-348:** build contracts declaring every node kind.
- **EE-361:** Daedalus build records under `docs/master/daedalus/builds/`, unique ids across both build folders.
- **EE-415 to EE-417:** context budgets for living docs and open-build context packs.
- **EE-461** (Torian, 2026-12-19): `isDocsData` (`doc-claims.lock.json`, standards catalog records and docs-check shrink-only baselines) is docs for preflight (`isDocsPath`) and plan data for CI (`isPlanData`).
- **EE-462** (Torian, 2026-12-19): view-level claims for concurrent spec writers reuse the atomic create-only Git ref protocol (`Claim.tla`) under `refs/claims/view-<id>`.
- **EE-485** (Torian, 2026-12-21): the catch-up gate and the gap table on every page, designed on [two gates before work starts](gates-before-work.md).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | [Black box: Structure](#structure): a build is created when a code PR adds a build record; a claim is created by atomic `claims.ts take` |
| 2 | answered | [Black box: Behavior](#behavior): preflight reads views, five-step entries, and decisions only from `origin/main` |
| 3 | answered | [Black box: Derivation](#derivation): state is derived on every read; base-branch changes take effect immediately |
| 4 | answered | [Black box: Behavior](#behavior): no build record is `unplanned`; a missing view, five-step line, or decision fails its gate in order |
| 5 | answered | a build waiting on a decision stays `passed`; the decision it waits on is a person step with a deadline, a reminder, the delegate holder, and then level 0, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) (model [`PersonWait.tla`](../B15-programs/models/person-wait/PersonWait.tla)). Nothing merges on its own |
| 6 | answered | [Black box: Behavior](#behavior): the state is a function of the records at a commit, so a second run gives the same answer |
| 7 | answered | tests `build-test.ts` and `preflight-test.ts`; [Models](#models) |
| 8 | not applicable | the preflight reads a few files at two commits and their diff and calls no model or outside service |
| 9 | answered | [White box: Observation](#observation): merge happens only through the queue with `preflight` required; what a merged program change does to live runs is [B15](../B15-programs/README.md) 8.1 |
| 10 | answered | [Runtime view](#runtime-view): a merge group of several pull requests is checked as one commit |
| 11 | answered | a merged build stays `merged` (it is history); a view or decision it cites is retired or superseded only by the one retire act, refused while live references remain unless a migration act moves them, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends) (model [`Retire.tla`](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | [Black box: Authority](#authority) and [Decisions](#decisions): verified counts only with an id a check resolves; docs pull requests that change status lines are not exempt (EE-342) |

## Open work

- **The two gates before work starts (EE-485):** the catch-up gate and the page gap table, with their conditions and builds in order, on [their page](gates-before-work.md).
- **Require `preflight.yml` and enable `--claims` in CI:** Make `.github/workflows/preflight.yml` required on `main`, enable `--claims` with `--hold` and merge-group handling, add `refs/claims/*` ruleset, auto-delete merged claim refs, and schedule hourly `claims.ts expire`.
- **Resolve `verified by` and `agreed_by` citations (EE-342):** Verify EE ids against `docs/decisions/` and message ids against the conversation store, and end the docs-only exemption for status-line edits.
- **Per-harness GitHub App identity and view claims (EE-462):** Separate agent tokens for real claim authorship, and add `refs/claims/view-<id>` for concurrent spec writers.
