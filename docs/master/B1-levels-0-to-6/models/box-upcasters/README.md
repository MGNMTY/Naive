# box-upcasters

Up: [the master design](../../../README.md)

The model behind reading old timeline lines through upcasters ([B1, "Upcasters: a version move never rewrites a line"](../../README.md#upcasters-a-version-move-never-rewrites-a-line-ee-391), EE-391). A line keeps the event version it was written at. The Naive platform reads an old version through upcasters, each a pure step from version v to v + 1, and a box's pin moves only when every version in the box has a chain to the new one.

## Upcast.tla: every line reads at the pin, and the chain still verifies

A box writes lines at its current version, Naive releases ship upcasters, a person moves the box's pin up one version, and signed checkpoints of the timeline leave the box. `EveryLineReads` says every line in the box can be read at the pin. `ChainVerifies` says every published checkpoint is still a prefix of the timeline.

| Config | Guard left out | Result |
|---|---|---|
| Upcast-design.cfg | none | both invariants hold (115 distinct states, 3 versions, 2 lines) |
| Upcast-nocheck.cfg | the pin moves without checking for an upcaster chain | `EveryLineReads` breaks in 2 steps: a line is written at version 1, the pin moves to 2 with no upcaster, and the line cannot be read |
| Upcast-rewrite.cfg | the pin move rewrites old lines into the new version | `ChainVerifies` breaks in 3 steps: a line is written, a checkpoint goes out, the move rewrites the line, and the published checkpoint no longer matches |

Not modelled: snapshots that let old upcasters retire, a version that splits one event into two, and runs pinned to an older program (the version-pin model covers those).

## Where the code holds each action today

- Each line names the version it was written under: [`version` on a `Stamp` in timeline.ts](../../../../../packages/naive/src/platform/graph/timeline.ts#L40-L51). Per-event-type versions, pure `v -> v + 1` upcasters and signed snapshots on explicit pin moves are built and wired (PRs #1150, #1180, EE-391, EE-482): [`upcasters.ts`](../../../../../packages/naive/src/platform/graph/upcasters.ts) and [`timeline-versions.ts`](../../../../../packages/naive/src/platform/graph/timeline-versions.ts) stamp `event_version` in `appendJournal`, route `timelineOf` through `readUpcastedTimeline`, and wire `naive box pin move`.

Run with `node packages/daedalus/scripts/tla.ts docs/master/B1-levels-0-to-6/models/box-upcasters <cfg>`.
