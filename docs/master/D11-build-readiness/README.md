# D11. Build readiness (the preflight)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository and GitHub Actions |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/build/Build.tla`](../models/build/Build.tla), TLC (derived.cfg: no error, 156 states; cached.cfg: bug path below) |
| Evidence | [`models/build/`](../models/build/Build.tla); tests `packages/naive/src/engine/kinds/build-test.ts`, `scripts/preflight-test.ts` |
| Encoded as schema | yes: the build record and the five-step entry as Effect Schema in `scripts/preflight.ts` |
| Implemented | partly: the `build` kind (`packages/naive/src/engine/kinds/build.ts`) and the preflight (`scripts/preflight.ts`) |
| Sources | Torian 2026-12-15 13:03Z (design on main, then five steps, then decisions, then build), 13:08Z (preflight, encode lessons in structure), 13:11Z (shape B), 13:32Z (merge queue, gate table); EE-339; skills master-design and master-build |
| Fold pass | new 2026-12-15, verified by Torian 13:14Z with all three recommendations; rewritten as a gate table per his 13:32Z decision |
| Placement | This view describes how the Naive platform's own repository is built, which is the IT function's work (APQC 8.0, software engineering). It stays in D until C2.8 is re-derived, then moves there. |

## What it is

A build is any pull request that changes code. Before it may merge, the master-build gates must hold: the views it realizes are on main and verified, a five-step entry covers every code path it touches, and every decision it cites is in force. The build is a node kind on the one machine, `build`. Its state is derived from records on every read and is never stored. The preflight is the check that asks the machine for the state of a pull request's build, at the commit it is about to merge.

Two kinds of pull request are not builds and are exempt: docs-only (the classification `scripts/ci-paths.ts` already makes) and dependency pins (every changed file is a `package.json`, `package-lock.json` or a file under `repos/`).

## The records it reads

Everything a gate reads comes from main at the base commit. Only the build record and the changed paths come from the pull request, so a pull request cannot make itself ready by adding its own view, five-step line or decision. Those land on main first, in their own pull request.

1. **The build record**, one per pull request, written by the author in it: `docs/master/builds/<id>.json` with `id`, `realizes` (view ids such as `D11`), `five_step` (an entry id) and `decisions` (EE ids).
2. **The views** in `docs/master/` at the base, by id. A view is verified when its header's Fold pass row says `verified by`.
3. **The five-step entry** at the base: `docs/master/five-step/<id>.json`, with `id`, `date` and `lines`. Each line has `paths` (a glob, `*` within one folder and `**/` across folders), `verdict` (`keep`, `merge`, `delete`, or `add` for a path the design names that does not exist yet) and `why`. A line covers a path when its glob matches it.
4. **The decisions** at the base: `docs/decisions/EE-<NNN>.json` with status `in-force`.
5. **The changed paths**: the diff between the base and the head being checked. Paths `isDocsPath` accepts need no five-step line.

## States: the first unmet gate

The state is a function of the records, so it is a table and not a chart. Gates are read in order, and the state is the first one that fails.

| Order | Gate | Edge the kind reads | Fails as |
|---|---|---|---|
| 1 | every realized view is on main and verified | `requires` (each view) | unplanned |
| 2 | every changed code path is covered by a five-step line | `contains` (each path) | designed |
| 3 | every cited decision is in force | `cites` (each decision) | passed |
| none fail | | | ready |

A pull request that changes code and carries no build record is `unplanned`. It is a derived kind, like the route: no events, and no person acts on it. A person moves it only by acting on what it reads: merging a view, writing a five-step line, deciding.

## Where it runs: the merge queue

The preflight runs on `pull_request`, so the author sees the state early, and on `merge_group`, which is the run that counts. In a merge queue GitHub builds a temporary commit of main plus the queued pull requests and runs the required checks on it, so the check sees the changed paths and main exactly as they will merge. A group can hold several pull requests: the check reads every build record the group adds or changes, and a code path needs a line in the five-step entry of one of them.

The queue waits on every required check, so the other three report on the group commit too. `test` runs on the files the group changes against main. `docs-required` passes because each queued pull request passed it on its head. `verifier` copies the verdict on the queued pull request's head (`.github/workflows/verifier.yml`, job `group`). The queue itself and `preflight` as a required check are ruleset settings Torian turns on (Torian 2026-12-15 14:52Z: both together).

Without a queue, a required check passes on a head built against an older main and keeps its green after main moves, which is the bug below.

## The rule TLC checked

`MergedOnlyWhenReady`: a merged build had its views on main and unchanged, every path covered, and no open decision.

Bug path (`cached.cfg`, readiness stored when last computed): the view merges, the five-step entry covers the one path, the person decides, readiness is computed as ready, then the pull request touches a second path, and it merges on the stored "ready". The design refuses this by deriving readiness at the commit being merged on every run; `derived.cfg` holds the rule over every reachable state.

## Runtime view: an author opens a build

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Author (agent), cloud session | master design on main | `docs/master/builds/<id>.json` in the pull request | `build/<id>`: unplanned |
| 2 | Preflight, GitHub Actions on `pull_request` | build record and changed paths at the head; views, five-step entry and decisions at the base | nothing | `build/<id>`: derived state |
| 3 | Preflight | the derived state | status `preflight` on the head commit; it names the first unmet gate and what fails it | passes only when `ready` |
| 4 | Person (Torian), the thread | the open decision | `EE-<NNN>.json` in force, merged to main | `build/<id>`: passed, then ready on the next run |
| 5 | Merge queue, GitHub | the group commit | status `preflight` on the group commit (`merge_group`) | ready again, or out of the queue |
| 6 | Merge, GitHub | required checks incl. `preflight` | squash on main | `build/<id>`: merged |

Failure path: the author pushes a commit that touches `packages/naive/src/engine/kinds/` and no five-step line covers it. Step 2 derives `designed`, step 3 fails and names the uncovered path and the gate. Fix: add the five-step line in a design pull request to main first, or drop the path.

## Lessons encoded in the same build

1. A new file under `packages/naive/src/checks/` makes `scripts/quick-check.ts` run every test that lists check files (bypass guard, `naive check`'s list), so a local run catches what CI caught on 2026-12-15.
2. The `passed` gate is the lesson "look at what exists before writing": a path no five-step line covers is a path nobody looked at.

## Decided (Torian 2026-12-15, EE-339)

1. `preflight` becomes a required check on main (13:14Z).
2. Only docs-only and dependency-pin pull requests are exempt (13:14Z).
3. A business's own software builds (APQC 8.x) do not get this kind now; the IT function's re-derivation takes it up (13:14Z).
4. The preflight runs in a GitHub merge queue (`merge_group`), and this view is a gate table (13:32Z).

Not built: the preflight job, the merge queue, `preflight` as a required check, and the quick-check rule.
