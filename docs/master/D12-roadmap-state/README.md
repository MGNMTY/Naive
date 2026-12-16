# D12. Roadmap state

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/roadmap/Roadmap.tla`](../models/roadmap/Roadmap.tla). TLC on derived.cfg finds no error in 25 distinct states. stored.cfg breaks in two steps, and its bug path is in What TLC checked and the second Runtime view |
| Encoded as schema | yes: the roadmap file as Effect Schema in `scripts/roadmap-state.ts` |
| Evidence | tests `packages/naive/src/engine/kinds/roadmap-item-test.ts`, `scripts/roadmap-state-test.ts`; build contract [`kinds/roadmap-item.json`](kinds/roadmap-item.json) |
| Implemented | partly: the `roadmap-item` kind, `docs/master/roadmap.json` and `scripts/roadmap-state.ts`; the builds read and the plan-change citation check are not built |
| Fold pass | new 2026-12-15, verified by Torian 21:46Z (message cmsg_01TRojivaFzywKqAKrsycdv8GQLVqRkGsGzojpLU9cQjrm) |
| Sources | Torian 2026-12-15 13:50Z ("make sure we're managing the state of all of this"); roadmap doc https://claude.ai/artifact/WtbBZAG6TiZ57V1HtGTv64, section "Keeping track of where the roadmap stands"; [D11](../D11-build-readiness/README.md) (EE-339) as the pattern |
| Placement | Like D11, this view is about building Naive's own repository, which is the IT function's work (APQC 8.0). It moves to C2.8 when that function is re-derived. |

## What it is

The roadmap is the plan from today to the end state, in phases 0 to 6. Each phase holds items such as "B4 program generator" or "Strategy re-derived and built". Nobody records where an item stands by hand. It is a derived kind, `roadmap-item` ([`roadmap-item.ts`](../../../packages/naive/src/engine/kinds/roadmap-item.ts)), on the one machine, and its state is worked out from the records at one commit on every read. `node scripts/roadmap-state.ts` prints the result. It is a script of this repository, like the preflight, and not a `naive` command. `naive roadmap` already names a business's decision roadmaps (`packages/naive/src/engine/roadmaps.ts`), and the plan for Naive's own repository is not a business's.

This follows the same rule as the `build` kind in D11: never store a readiness that you can derive. Here the stored version breaks in two steps (What TLC checked).

## The records it reads

1. **The roadmap file**, [`docs/master/roadmap.json`](../roadmap.json). It is the only record a person writes for the roadmap. Each item has an `id`, a `phase` (0 to 6), a `title`, `after` (the item ids it waits on) and `views` (the master design view ids it covers). Changing the plan is a pull request to this file.
2. **The views it covers**, from the header rows that already exist: Stage, Fold pass (verified by), and Implemented.
3. **The not-built ledger**: open entries in `docs/debt/not-built/` whose file is one of the covered views.
4. **The builds**: the `build` records (D11) that realize a covered view, and whether their pull requests are open or merged. Reading them is not built: the script does not list builds in flight yet.
5. **The gap tables**: a covered view listed in `packages/naive/src/checks/gap-table.json` has no gap table yet, so its 12 rows are open and unowned. Every open row in a written table has an owner, because check-gap-table refuses one without a ledger entry.

## States: the first unmet gate

Gates are read in order, and the item is in the state of the first gate that fails.

| Order | Gate | Edge it reads | Fails as |
|---|---|---|---|
| 1 | every item in `after` is done | `follows` | waiting |
| 2 | every covered view is on main and verified | `requires` | undesigned |
| 3 | every covered view has its gap table | `requires` | gapped |
| 4 | every covered view reads Implemented: yes | `requires` | building |
| 5 | the covered views' not-built ledger entries are closed, and their stage reads "implemented and verified" | `requires` | built |
| none fail | | | done |

A covered view's own state is the level it has reached (undesigned, gapped, building, built, done), so gates 2 to 5 read the one `requires` edge and the item takes the lowest level among its views. An item that covers no view is a milestone: it is done when everything it comes after is done.

A phase is done when all its items are done, and otherwise it takes the earliest state among them (`rollup`). The script computes phases. A phase as a node on the machine is not built.

## Command and doc

- [`node scripts/roadmap-state.ts`](../../../scripts/roadmap-state.ts) prints each phase, its items and their states, at `HEAD` or `--ref <ref>`. For an item that is not done, it shows the failing gate and what fails it, and for a waiting item its own views' levels. `--json` gives the same output for tools. The script refuses a roadmap with a duplicate item, an unknown item in `after` or a cycle (`Refused`). It stops with `CannotRun` when git cannot read the ref or a file it needs, `roadmap.json` included.
- The Claude Doc roadmap stays the prose plan. A note at its top points to `node scripts/roadmap-state.ts` as the live state. A doc does not hold state.

## What TLC checked

`Truthful`: the state shown for every item equals the state computed from the views and the items it comes after.

Bug path ([`stored.cfg`](../models/roadmap/stored.cfg), each item's state stored and updated only when its own view changes). At the start, item 2 is `waiting`. Item 2's view moves to designed, so the store rewrites item 2 as `undesigned` and loses the fact that item 1 is not done. The same happens in reverse when a done view is reopened (a new not-built line appears): items after it keep showing open. The design refuses this by deriving every item's state on every read. `derived.cfg` holds the rule over all 25 reachable states.

## Runtime view: Torian asks where the roadmap stands

```mermaid
sequenceDiagram
  box A checkout of the repository (CI or a clone)
  participant C as scripts/roadmap-state.ts
  participant M as machine (roadmap-item kind)
  end
  box Repository main
  participant R as roadmap.json, views, ledger, builds
  end
  C->>R: read roadmap.json and the records it names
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

This scenario replays the bug path of [`stored.cfg`](../models/roadmap/stored.cfg), and shows how the derived design answers it. Item 2 comes after item 1, and each item covers one view.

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
| 1 | answered | Changing the plan is a pull request to roadmap.json; states are derived, so nothing is left to migrate ([The records it reads](#the-records-it-reads)). |
| 2 | answered | Derived on every read ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | A person's command or a tool reading it; it never starts itself ([Command and doc](#command-and-doc)). |
| 4 | answered | An item that names a view missing from main fails gate 2. A missing roadmap.json fails closed: git cannot read it, and the script stops with `CannotRun` ([Command and doc](#command-and-doc)). |
| 5 | not applicable | No person step: a person moves the state only by acting on what it reads. |
| 6 | not applicable | A pure read. |
| 7 | answered | A view's header is written by agents; "verified by" must cite a message or decision id that a check resolves ([D11](../D11-build-readiness/README.md), decided 20:56Z). |
| 8 | answered | Bounded by the size of the repository; reads are local, with no model call ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | A dropped item is removed from roadmap.json in a pull request, and git keeps its history ([The records it reads](#the-records-it-reads)). |
| 12 | open | Anyone may read it; only a merged pull request changes the plan. A pull request that adds, drops or reorders items must cite Torian's message or decision id, and the preflight check for that citation is not built. |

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
| 11 | answered | An item removed from roadmap.json stops being derived; git keeps its history ([The records it reads](#the-records-it-reads)). |
| 12 | answered | Every event is refused (`no-event`); only a merged pull request to roadmap.json changes the plan ([Command and doc](#command-and-doc)). |
