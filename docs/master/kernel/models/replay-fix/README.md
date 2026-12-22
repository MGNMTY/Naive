# Replay fix model

Up: [the shared kernel](../../README.md)

Two ways a release could change the past, and the two fixes Torian agreed on 2026-12-22 at 11:09Z. The line that starts a deadline records its date, so replay never recomputes it. A release replays every recorded history under the old and the new code, and a difference needs a new version that keeps the old calculation for old lines. Its design is in [the timeline](../../timeline/README.md#releases-replay-the-past).

| File | Holds |
|---|---|
| [`ReplayFix.tla`](ReplayFix.tla) | The rules this model checks |
| `design.cfg` | Holds: PastHolds and ClosedStays, 3,015 distinct states |
| `norecord.cfg` | Breaks `PastHolds`: today's machine, with neither fix: replay recomputes the deadline and a changed fold ships unseen |
| `nogate.cfg` | Breaks `PastHolds`: a change to the fold ships with no replay check |
| `gateonly.cfg` | Breaks `ClosedStays`: the gate alone, with no recorded date; a versioned release still recomputes deadlines, so a changed rule reopens a closed node |
| `onehistory.cfg` | Breaks `PastHolds`: the gate replays only one history, and the fold change shows only on another |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/replay-fix design.cfg
```

## The code it is held to

- [The line that starts a timer records its due date, and replay reads it](../../../../../packages/naive/src/platform/graph/compare-append.ts#L84-L86), the variable `RECORD`.
- [A release compares every history's replay under old and new code](../../../../../packages/naive/src/platform/graph/compare-append.ts#L95-L104), the variables `GATE` and `EVERY`.
