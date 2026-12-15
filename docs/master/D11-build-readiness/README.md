# D11. Build readiness (the preflight)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository and GitHub Actions |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/build/Build.tla`](../models/build/Build.tla), TLC (derived.cfg: no error, 156 states; cached.cfg: bug path below) |
| Evidence | [`models/build/`](../models/build/Build.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | Torian 2026-12-15 13:03Z (design on main, then five steps, then decisions, then build), 13:08Z (preflight, encode lessons in structure), 13:11Z (shape B); skills master-design and master-build |
| Fold pass | new 2026-12-15, verified by Torian 13:14Z with all three recommendations |

## What it is

A build is any pull request that changes code. Before it may merge, the master-build gates must hold: the views it realizes are on main, a five-step entry covers every path it touches, and every decision it cites is decided. Shape B: the build is a node kind on the one machine, `build`, and its state is derived from records on every read, never stored. The preflight check is the CI door that asks the machine for the state of the pull request's build.

Docs-only pull requests are not builds and are exempt (the same classification CI already makes in `scripts/ci-paths.ts`).

## The records it reads

1. **The build record**, one per pull request, written by the author in the same pull request: `docs/master/builds/<id>.json` with `realizes` (view ids), `five_step` (the entry id) and `decisions` (EE ids). Its schema is a record type module like any other.
2. **The views** in `docs/master/` on main, by id, with their header (stage, fold pass).
3. **The five-step entry**: `docs/master/five-step/<id>.json`, one line per artifact (path pattern, keep, merge or delete, why). It covers a path when some line's pattern matches it.
4. **The decisions**: `docs/decisions/EE-<NNN>.json`, status `decided`.
5. **The pull request's changed paths at its head commit.**

## States

```mermaid
stateDiagram-v2
  [*] --> unplanned
  unplanned --> designed: every view it realizes is on main and verified
  designed --> passed: its five-step entry covers every path it touches
  passed --> decided: every decision it cites is decided
  decided --> ready
  ready --> designed: the pull request touches a path no line covers
  ready --> unplanned: a view it realizes changes on main
  passed --> unplanned: a view it realizes changes on main
```

It is a derived kind (like the route and the element): no events, no person acts on it. A person moves it only by acting on what it reads: merging a view, writing a five-step line, deciding.

## The rule TLC checked

`MergedOnlyWhenReady`: a merged build had its views on main and unchanged, every path covered, and no open decision.

Bug path (`cached.cfg`, readiness stored when last computed): the view merges, the five-step entry covers the one path, the person decides, readiness is computed as ready, then the pull request touches a second path, and it merges on the stored "ready". The design refuses this by deriving readiness at the head commit on every read; `derived.cfg` holds the rule over every reachable state.

## Runtime view: an author opens a build

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Author (agent), cloud session | master design on main | `docs/master/builds/<id>.json` in the PR | `build/<id>`: unplanned |
| 2 | Preflight job, GitHub Actions | build record, views, five-step entry, decisions, changed paths at head | nothing | `build/<id>`: derived state |
| 3 | Preflight job | the derived state | status `preflight` on the head commit | passes only when `ready` |
| 4 | Person (Torian), the thread | open decision | `EE-<NNN>.json` decided, merged | `build/<id>`: passed to decided to ready on the next run |
| 5 | Merge, GitHub | required checks incl. `preflight` | squash on main | `build/<id>`: merged |

Failure path: the author pushes a commit that touches `packages/naive/src/engine/kinds/` and no five-step line covers it. Step 2 derives `designed`, step 3 fails and names the uncovered path and the gate. Fix: add the five-step line in a design PR first, or drop the path.

## Lessons encoded in the same build

1. A checker, lint or gate under `packages/naive/src/` that is added, renamed or removed makes `scripts/quick-check.ts` run every step whose script lists the checkers (the EE-095 bypass guard, `naive check`'s list and the rule map), so a local run catches what CI caught on 2026-12-15. `scripts/quick-check-test.ts` holds the rule to that.
2. The `passed` gate is the lesson "look at what exists before writing": a path no five-step line covers is a path nobody looked at.

## Decided (Torian 2026-12-15 13:14Z)

1. `preflight` becomes a required check on main.
2. Only docs-only and dependency-pin pull requests are exempt.
3. A business's own software builds (APQC 8.x) do not get this kind now; the IT function's re-derivation takes it up.

Not built: the `build` kind, the build record type, the five-step entry type and the preflight job.
