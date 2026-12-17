# D12. Roadmap state

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ models [`models/roadmap/Roadmap.tla`](../daedalus/models/roadmap/Roadmap.tla) (derived.cfg holds in 25 distinct states, stored.cfg breaks in two steps) and [`models/roadmap-plan/RoadmapPlan.tla`](../daedalus/models/roadmap-plan/RoadmapPlan.tla) (its design config holds in 4,778 distinct states, and its 8 bug configs are listed in What TLC checked when the plan changes); the bug paths are in What TLC checked and the runtime views |
| Encoded as schema | yes: the roadmap file as Effect Schema in `packages/daedalus/scripts/roadmap-state.ts` |
| Evidence | tests `packages/naive/src/engine/kinds/roadmap-item-test.ts`, `packages/daedalus/scripts/roadmap-state-test.ts`, `packages/daedalus/scripts/roadmap-state-plan-test.ts` (EE-360); build contract [`kinds/roadmap-item.json`](kinds/roadmap-item.json) |
| Implemented | partly: the `roadmap-item` kind, the plan in `docs/master/roadmap/`, `packages/daedalus/scripts/roadmap-state.ts` with its plan check in the preflight workflow, and `docs/reference/ROADMAP.md`; a phase as a node on the machine is not built |
| Fold pass | new 2026-12-15, verified by Torian 21:46Z (message cmsg_01TRojivaFzywKqAKrsycdv8GQLVqRkGsGzojpLU9cQjrm) |
| Sources | Torian 2026-12-15 13:50Z ("make sure we're managing the state of all of this"); roadmap doc https://claude.ai/artifact/WtbBZAG6TiZ57V1HtGTv64, section "Keeping track of where the roadmap stands"; [D11](../D11-build-readiness/README.md) (EE-339) as the pattern |
| Placement | Like D11, this view is about building Naive's own repository, which is the IT function's work (APQC 8.0). It moves to C2.8 when that function is re-derived. |

## What it is

The roadmap is the plan from today to the end state, in phases 0 to 6. Each phase holds items such as "B4 program generator" or "Strategy re-derived and built". Nobody records where an item stands by hand. It is a derived kind, `roadmap-item` ([`roadmap-item.ts`](../../../packages/naive/src/engine/kinds/roadmap-item.ts)), on the one machine, and its state is worked out from the records at one commit on every read. `node packages/daedalus/scripts/roadmap-state.ts` prints the result. It is a script of this repository, like the preflight, and not a `naive` command. `naive roadmap` already names a business's decision roadmaps (`packages/naive/src/engine/roadmaps.ts`), and the plan for Naive's own repository is not a business's.

This follows the same rule as the `build` kind in D11: never store a readiness that you can derive. Here the stored version breaks in two steps (What TLC checked).

## The records it reads

1. **The plan**, the only record a person writes for the roadmap (EE-360). [`docs/master/roadmap/plan.json`](../roadmap/plan.json) holds the phases and the `agreed_by` behind the set of items. Each item is its own file, `docs/master/roadmap/items/<id>.json`, so two pull requests that change two items never conflict. An item has an `id`, a `phase` (0 to 6), a `title`, `after` (the items it waits on), `agreed_by`, and what shows it is finished: `views` it finishes, `designs` it needs verified, `decisions` it needs in force and `builds` (D11 build record ids) it needs merged. It may be the one `standing` item (maintenance), a `milestone`, or wait on a named person (`waits_on`, answered by a person's message id). The person gate is a precondition and never shows the item finished. An item whose output is not code, such as an audit's verdicts, names it in `accepts` (`person`, `output`, and `answered_by`, the person's message id once they accept it); an acceptance counts as something to show, and the item reads `built` until it is answered. `scope` records what the item covers beyond its title, as agreed.
2. **The views it covers**, from the header rows that already exist: Stage, Fold pass (verified by), and Implemented.
3. **The not-built ledger**: open entries in `docs/debt/not-built/` whose file is one of the covered views.
4. **The builds**: a listed build is merged when its record `docs/master/builds/<id>.json` is on the commit read. A revert removes the record, so the item regresses on the next read.
5. **The decisions**: a listed decision's `status` must read `in-force`.
6. **The gap tables**: a covered view listed in `packages/daedalus/src/checks/gap-table.json` has no gap table yet, so its 12 rows are open and unowned. Every open row in a written table has an owner, because check-gap-table refuses one without a ledger entry.

## States: the first unmet gate

Gates are read in order, and the item is in the state of the first gate that fails.

| Order | Gate | Edge it reads | Fails as |
|---|---|---|---|
| 0 | it is not the standing item | `requires` (`standing/`) | standing, never done |
| 1 | every item in `after` is done | `follows` | waiting |
| 2 | every person it waits on has answered | `requires` (`person/`) | waiting-on-person |
| 3 | it lists a view, design, decision, build or acceptance, or is a milestone | `requires` | unplanned |
| 4 | every design and covered view is on main and verified | `requires` (`design/`, `view/`) | undesigned |
| 5 | every decision it lists is in force | `requires` (`decision/`) | undecided |
| 6 | every covered view has its gap table | `requires` (`view/`) | gapped |
| 7 | every listed build is merged, and every covered view reads Implemented: yes | `requires` (`build/`, `view/`) | building |
| 8 | the covered views' not-built ledger entries are closed, their stage reads "implemented and verified", and every output it names is accepted | `requires` (`view/`, `acceptance/`) | built |
| none fail | | | done |

A covered view's own state is the level it has reached (undesigned, gapped, building, built, done), and the item takes the lowest level among its views. An item that lists nothing is unplanned, never done, whatever it follows; a `milestone` lists nothing of its own and is done when everything it comes after is done.

A phase is done when all its items are done, and otherwise it takes the earliest state among them (`rollup`); the standing item never counts. The script computes phases. A phase as a node on the machine is not built.

## Command and doc

- [`node packages/daedalus/scripts/roadmap-state.ts`](../../../packages/daedalus/scripts/roadmap-state.ts) prints each phase, its items and their states, at `HEAD` or `--ref <ref>`. For an item that is not done, it shows the failing gate and what fails it, and for a waiting item its own views' levels. `--json` gives the same output for tools. `--plan <ref>` reads the plan at one commit and the records at another, so today's plan replays against the history. The script refuses a plan with a duplicate item, an unknown item in `after`, a cycle, an item after the standing item, a build listed by two items or an `agreed_by` that names no person's message or EE id (`Refused`). It stops with `CannotRun` when git cannot read the ref or `plan.json` is missing.
- `--mermaid` prints the plan as a flowchart coloured by state, and with `--since <ref>` the items whose state changed, regressions first. The preflight workflow writes both to every pull request's job summary.
- `--check-plan --base <ref> --head <ref>` checks a change to the plan (EE-360), and the preflight workflow runs it on every pull request: a build record the change adds is listed by an item; no listed build is unlisted, only moved (to the standing item when no other fits); an item removed has its followers rewired onto what it came after, or a follower that loses an earlier item cites the change; any other change to an item's intent gives it a new `agreed_by`, and an item added or removed, or a phase changed, gives `plan.json` a new one. Listing builds and recording a person's answer need no citation.
- [`docs/reference/ROADMAP.md`](../../reference/ROADMAP.md) is the plan as a chart without states, generated by `--plan-chart` and checked for staleness by `test.ts`. It changes only when the plan does: a committed chart of states would go stale on every merge and conflict between pull requests, so states are printed on read.
- The Claude Doc roadmap stays the prose plan. A note at its top points to `node packages/daedalus/scripts/roadmap-state.ts` as the live state. A doc does not hold state.

## What TLC checked

`Truthful`: the state shown for every item equals the state computed from the views and the items it comes after.

Bug path ([`stored.cfg`](../daedalus/models/roadmap/stored.cfg), each item's state stored and updated only when its own view changes). At the start, item 2 is `waiting`. Item 2's view moves to designed, so the store rewrites item 2 as `undesigned` and loses the fact that item 1 is not done. The same happens in reverse when a done view is reopened (a new not-built line appears): items after it keep showing open. The design refuses this by deriving every item's state on every read. `derived.cfg` holds the rule over all 25 reachable states.

## What TLC checked when the plan changes

[`RoadmapPlan.tla`](../daedalus/models/roadmap-plan/RoadmapPlan.tla) models items added, removed and rescoped midway, builds opened, merged and reverted, a person gate and the standing item. Its rules: no dangling follow, no cycle, the agreed order kept when an item is removed, done means something was built, a person gate holds, every started build belongs to an item, nothing follows the standing item, the standing item never ends, and every change is cited. [Its README](../daedalus/models/roadmap-plan/README.md) gives each bug config's shortest path.

| Config | Result |
|---|---|
| `roadmap-plan/design.cfg` | holds in 22,300 distinct states |
| `roadmap-plan/no-rewire.cfg` | breaks `OrderKept` |
| `roadmap-plan/drop-builds.cfg` | breaks `NoOrphanBuild` |
| `roadmap-plan/no-list-check.cfg` | breaks `NoOrphanBuild` |
| `roadmap-plan/cycle-allowed.cfg` | breaks `NoCycle` |
| `roadmap-plan/follow-standing.cfg` | breaks `NothingFollowsStanding` |
| `roadmap-plan/gate-ignored.cfg` | breaks `PersonGateHolds` |
| `roadmap-plan/vacuous-done.cfg` | breaks `DoneMeansShown` |
| `roadmap-plan/accept-unanswered.cfg` | breaks `DoneMeansShown` |
| `roadmap-plan/uncited.cfg` | breaks `AllCited` |

The first design let a rescope drop a merged build; TLC broke `NoOrphanBuild` when the build was later reverted, so a listed build is now never unlisted, only moved.

## Runtime view: an item is removed while its build is in flight

This scenario walks the bug paths of `no-rewire.cfg` and `drop-builds.cfg`. Items a, b and c come in that order, and b lists build w whose pull request is open.

```mermaid
sequenceDiagram
  participant P as Person (pull request to docs/master/roadmap/)
  participant W as preflight workflow (packages/daedalus/scripts/roadmap-state.ts --check-plan)
  participant R as Repository main
  P->>W: delete items/b.json, plan.json agreed_by = the person's message
  alt c still lists b in after (dangling)
    W-->>P: FAIL c comes after unknown item b
  else c's after is emptied (no-rewire.cfg)
    W-->>P: FAIL c no longer comes after a: rewire it, or give c a new agreed_by
  else w is no longer listed (drop-builds.cfg)
    W-->>P: FAIL build w was listed by b and no item lists it now
  else the design: c after a, w moved to maintenance
    W-->>P: pass, and the job summary shows "removed b"
    P->>R: merge
    R->>R: next read: c waits on a, maintenance lists w
  end
```

End state: the order a before c holds, the open pull request for w is still on the roadmap under maintenance, and nothing was stored.

## Runtime view: a plan change the preflight refuses

This scenario walks the bug paths of `no-list-check.cfg`, `cycle-allowed.cfg`, `follow-standing.cfg` and `uncited.cfg`, and the derived states `gate-ignored.cfg`, `vacuous-done.cfg` and `accept-unanswered.cfg` get wrong. Each failure is a seeded bad input in [`roadmap-state-plan-test.ts`](../../../packages/daedalus/scripts/roadmap-state-plan-test.ts) or [`roadmap-state-accept-test.ts`](../../../packages/daedalus/scripts/roadmap-state-accept-test.ts).

```mermaid
sequenceDiagram
  participant P as Person or agent (pull request)
  participant W as preflight workflow (packages/daedalus/scripts/roadmap-state.ts --check-plan)
  participant M as machine (roadmap-item kind)
  alt no-list-check.cfg: adds docs/master/builds/w.json, and no item lists w
    W-->>P: FAIL build record w is not listed by any roadmap item
  else cycle-allowed.cfg: a after b, b after a
    W-->>P: FAIL cycle through a
  else follow-standing.cfg: a after maintenance
    W-->>P: FAIL a comes after the standing item maintenance, so it could never start
  else uncited.cfg: b gains an item in after, agreed_by unchanged
    W-->>P: FAIL b changes what was agreed: cite the person's message or EE id
  else the design: each change cited, every build listed
    W-->>P: pass
  end
  Note over M: gate-ignored.cfg: an item that waits on Torian reads waiting-on-person, whatever its builds
  Note over M: vacuous-done.cfg: an item that lists nothing reads unplanned, never done
  Note over M: accept-unanswered.cfg: an item whose output Torian has not yet accepted reads built, not done
```

End state: only a plan that keeps every rule reaches main, and every read derives states from it.

## Runtime view: Torian asks where the roadmap stands

```mermaid
sequenceDiagram
  box A checkout of the repository (CI or a clone)
  participant C as packages/daedalus/scripts/roadmap-state.ts
  participant M as machine (roadmap-item kind)
  end
  box Repository main
  participant R as plan, item files, views, ledger, decisions, build records
  end
  C->>R: read the plan and the records it names
  C->>M: one node per item, view, ledger line and build
  M->>M: derive each item: first failing gate
  Note over M: B4 item: building (B15 does not read Implemented: yes); Strategy item: waiting (after B4)
  M-->>C: phases with item states and failing gates
  alt a view regresses (new not-built line)
    M->>M: next read derives built, not done, and later items show waiting
  end
```

End state: every read shows the true state, and no one edits status by hand.

## Runtime view: an item's own view moves while the item it follows is not done

This scenario replays the bug path of [`stored.cfg`](../daedalus/models/roadmap/stored.cfg), and shows how the derived design answers it. Item 2 comes after item 1, and each item covers one view.

```mermaid
sequenceDiagram
  participant P as Person (pull request to a view)
  participant R as Repository main
  participant M as machine (roadmap-item kind)
  Note over R: item 1's view absent, item 2's view absent
  R->>M: read: item 1 undesigned, item 2 waiting
  P->>R: merge: item 2's view is designed
  alt stored.cfg: each item's state is stored and rewritten only for the item whose view changed
    R->>M: the store rewrites item 2 from its own view
    Note over M: item 2 shows undesigned, and Truthful breaks: item 1 is not done
  else derived.cfg, the design: nothing is stored
    R->>M: read: derive every item again
    Note over M: item 2 still shows waiting, and Truthful holds
  end
```

End state: item 2 shows `waiting` until item 1 is `done`, however far item 2's own view moves. Because the state is derived on every read, the test "waiting comes first, and names the items it waits on" in [`roadmap-item-test.ts`](../../../packages/naive/src/engine/kinds/roadmap-item-test.ts) checks this end state: an item that follows an unfinished item reads `waiting` whatever its own view says.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Changing the plan is a pull request to an item file or plan.json; states are derived, so nothing is left to migrate ([The records it reads](#the-records-it-reads)). |
| 2 | answered | Derived on every read ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | A person's command or a tool reading it; it never starts itself ([Command and doc](#command-and-doc)). |
| 4 | answered | An item that names a view missing from main fails gate 4. A missing plan.json fails closed: git cannot read it, and the script stops with `CannotRun` ([Command and doc](#command-and-doc)). |
| 5 | not applicable | No person step: a person moves the state only by acting on what it reads. |
| 6 | not applicable | A pure read. |
| 7 | answered | A view's header is written by agents; "verified by" must cite a message or decision id that a check resolves ([D11](../D11-build-readiness/README.md), decided 20:56Z). |
| 8 | answered | Bounded by the size of the repository; reads are local, with no model call ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | A dropped item's file is deleted in a cited pull request that rewires its followers and moves its builds, and git keeps its history ([Command and doc](#command-and-doc)). |
| 12 | answered | Anyone may read it; only a merged pull request changes the plan, and a change to its intent must cite a person's message or decision id, which `--check-plan` checks in the preflight workflow ([Command and doc](#command-and-doc)). |

## Gap table for `roadmap-item`

| # | State | Answer |
|---|---|---|
| 1 | answered | The kind has no stored state, so a change to its gates needs no migration ([States](#states-the-first-unmet-gate)). |
| 2 | answered | Derived on every read, never stored ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | It has no events; it is derived when the script reads it ([Command and doc](#command-and-doc)). |
| 4 | answered | A view missing from main reads as undesigned, and an unknown level counts as undesigned ([States](#states-the-first-unmet-gate)). |
| 5 | not applicable | No person step and no wait. |
| 6 | not applicable | No events, so nothing can arrive twice. |
| 7 | answered | Its inputs are header rows a check keeps honest ([D11](../D11-build-readiness/README.md) "verified by"). |
| 8 | answered | One node per item and view, read locally ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | An item whose file is removed stops being derived; git keeps its history ([The records it reads](#the-records-it-reads)). |
| 12 | answered | Every event is refused (`no-event`); only a merged pull request to the plan changes it ([Command and doc](#command-and-doc)). |
