# sharing

Up: [reports across businesses](../../reports-across-businesses.md)

Two models of what may leave a business for a report across businesses, and of what a released report gives away. Nothing they describe is built (not built, owner F-master).

## Sharing.tla: a fact leaves only under a person's yes, and is gone after a withdrawal

One business, one purpose, two facts. A message can be repeated, lost or late. The store can be put back once to an earlier point.

| Config | Guard left out | Result |
|---|---|---|
| `Sharing-design.cfg` | none | all six rules hold, 6,663 distinct states |
| `Sharing-latesend.cfg` | the relay reads the choice again when it sends | `NothingLeavesAfterWithdrawal` breaks in 5 states: on, line written, withdrawn, sent |
| `Sharing-nomarker.cfg` | the store keeps a marker for a withdrawn choice | `WithdrawnMeansGone` breaks in 7 states: a copy on the way lands after the delete |
| `Sharing-putback.cfg` | a store that was put back is checked before anyone reads it | `WithdrawnMeansGone` breaks in 8 states: the marker is lost with the restore and a late copy lands |
| `Sharing-unkeyed.cfg` | one row per choice and subject | `CountedOnce` breaks in 7 states: the same fact arrives twice |
| `Sharing-sendfirst.cfg` | only a line on the timeline is sent | `EverythingIsOnTheTimeline` breaks in 3 states |
| `Sharing-newfield.cfg` | a fact is written in the agreed shape | `AgreedFieldsOnly` breaks in 4 states: a new field leaves under the old yes |
| `Sharing-agent.cfg` | only a person turns sharing on | `PersonDecides` breaks in 2 states |

Not modelled: the bill's choice, which has no withdrawal, revisions of one fact, and a second restore.

## Release.tla: no figure, alone or set against others, is about fewer than the minimum

Five businesses in three sectors and a minimum of two, which stands for the ten of the design. The reader keeps every figure and can set one against any union of the others.

| Config | Guard left out | Result |
|---|---|---|
| `Release-design.cfg` | none | both rules hold, 3,643 distinct states |
| `Release-nominimum.cfg` | the minimum | `NoSmallGroup` breaks in 3 states |
| `Release-again.cfg` | a period's figure is released once | `NothingByDifference` breaks in 6 states: one more business joins and the figure is worked out again |
| `Release-nodifference.cfg` | any check against other figures | `NothingByDifference` breaks in 6 states: the total and one sector leave one business |
| `Release-pairsonly.cfg` | the check against unions | `NothingByDifference` breaks in 9 states: the total less two sectors leaves one business |

Not modelled: the values themselves, rounding, what a reader already knows about one business, and businesses that agree to share what they know. The model treats any figure as if it could be subtracted. Quartiles cannot be subtracted exactly, so the rule is stricter than it needs to be.

```sh
node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/sharing Sharing-design.cfg
```

## The code it is held to

- [Nothing about a line leaves before the line is stored outside its host](../../../../../packages/kernel/src/ports/timeline.ts#L130), the constant `LineFirst` and the action `Send`.
- [A message with no answer is sent again, and for seven days at most](../../../../../packages/naive/src/platform/graph/messages.ts#L27-L31), the actions `Send` and `Lose`.

The choice, the reports store and the release have no code yet.
