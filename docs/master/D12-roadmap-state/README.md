# D12. Roadmap state

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/roadmap/Roadmap.tla`](../models/roadmap/Roadmap.tla). TLC on derived.cfg finds no error in 25 distinct states. stored.cfg breaks, and its bug path is in section 5 |
| Encoded as schema | no |
| Implemented | no |
| Fold pass | new 2026-12-15, verified by Torian 21:46Z (message cmsg_01TRojivaFzywKqAKrsycdv8GQLVqRkGsGzojpLU9cQjrm) |
| Sources | Torian 2026-12-15 13:50Z ("make sure we're managing the state of all of this"); roadmap doc https://claude.ai/artifact/WtbBZAG6TiZ57V1HtGTv64, section "Keeping track of where the roadmap stands"; [D11](../D11-build-readiness/README.md) (EE-339) as the pattern |
| Placement | Like D11, this view is about building Naive's own repository, which is the IT function's work (APQC 8.0). It moves to C2.8 when that function is re-derived. |

## What it is

The roadmap is the plan from today to the end state, in phases 0 to 6. Each phase holds items such as "B4 program generator" or "Strategy re-derived and built". Nobody records where an item stands by hand. It will be a derived kind, `roadmap-item`, on the one machine (not built), and its state is worked out from records on main on every read. `node scripts/roadmap-state.ts` will print the result. It is a script of this repository, like the preflight, and not a `naive` command: `naive roadmap` already names a business's decision roadmaps (`packages/naive/src/engine/roadmaps.ts`), and the Naive platform's own plan is not a business's.

This follows the same rule as the `build` kind in D11: never store a readiness that you can derive. Here the stored version breaks in two steps (What TLC checked).

## The records it reads

1. **The roadmap file**, `docs/master/roadmap.json` (not built). It is the only record a person writes for the roadmap. Each item has an `id`, a `phase` (0 to 6), a `title`, `after` (the item ids it waits on) and `views` (the master design view ids it covers). Changing the plan is a pull request to this file.
2. **The views it covers**, from the header rows that already exist: Stage, Fold pass (verified by), and Implemented.
3. **The not-built ledger**: open entries in `docs/debt/not-built/` whose file is one of the covered views.
4. **The builds**: the `build` records (D11) that realize a covered view, and whether their pull requests are open or merged.
5. **The gap tables**: open rows in the covered views (README "Gap table").

## States: the first unmet gate

Gates are read in order, and the item is in the state of the first gate that fails.

| Order | Gate | Edge it reads | Fails as |
|---|---|---|---|
| 1 | every item in `after` is done | `after` | waiting |
| 2 | every covered view is on main and verified | `requires` | undesigned |
| 3 | no covered view has an open gap-table row without an owner | `requires` | gapped |
| 4 | every covered view reads Implemented: yes | `requires` | building (named builds in flight are listed in the data) |
| 5 | the covered views' not-built ledger entries are closed, and their stage reads "implemented and verified" | `owns` | built |
| none fail | | | done |

A phase is a derived node over its items. It is done when all its items are done, and otherwise it takes the earliest state among them. The roadmap's root is the phase-6 node.

## Command and doc

- `node scripts/roadmap-state.ts` (not built) prints each phase, its items and their states. For an item that is not done, it shows the failing gate and what fails it: the view, the ledger lines, the open builds. `--json` gives the same output for tools.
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
  Note over M: B4 item: building (PR open realizes B15); Strategy item: waiting (after B4)
  M-->>C: phases with item states and failing gates
  alt a view regresses (new not-built line)
    M->>M: next read derives built, not done, and later items show waiting
  end
```

End state: every read shows the true state, and no one edits status by hand. Not built: `roadmap.json`, the `roadmap-item` kind, the phase rollup and `scripts/roadmap-state.ts`.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Changing the plan is a pull request to roadmap.json; states are derived, so nothing is left to migrate ([The records it reads](#the-records-it-reads)). |
| 2 | answered | Derived on every read ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | A person's command or a tool reading it; it never starts itself ([Command and doc](#command-and-doc)). |
| 4 | answered | An item that names a view missing from main fails gate 2, and a missing roadmap.json fails closed with "no roadmap" ([States](#states-the-first-unmet-gate)). |
| 5 | not applicable | No person step: a person moves the state only by acting on what it reads. |
| 6 | not applicable | A pure read. |
| 7 | answered | A view's header is written by agents; "verified by" must cite a message or decision id that a check resolves ([D11](../D11-build-readiness/README.md), decided 20:56Z). |
| 8 | answered | Bounded by the size of the repository; reads are local, with no model call ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | A dropped item is removed from roadmap.json in a pull request, and git keeps its history ([The records it reads](#the-records-it-reads)). |
| 12 | open | Anyone may read it; only a merged pull request changes the plan. A pull request that adds, drops or reorders items must cite Torian's message or decision id, and the preflight check for that citation is not built. |
