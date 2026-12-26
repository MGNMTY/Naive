# roadmap-plan

Up: [the master design](../../../README.md)

The model of the roadmap while its plan changes ([D12](../../../D12-roadmap-state/README.md), EE-360). Items are added, removed and rescoped midway, builds open, merge and regress, an item can wait on a named person, and one standing item (maintenance) never ends. Each item's state is derived, as [Roadmap.tla](../roadmap/Roadmap.tla) proved it must be, so this model checks the edits to the plan and the guards on them. The constant `Bugs` names the guards a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: every rule in 173,764 distinct states (4 items, 2 builds of which 1 has acceptance tests and a recorded use, up to 6 plan changes) |
| no-rewire.cfg | removing an item does not rewire its followers | `OrderKept` breaks in 4 steps: a, then b after a, then c after b, then b removed, and c no longer waits on a |
| drop-builds.cfg | a removal or rescope drops a started build | `NoOrphanBuild` breaks in 4 steps: a lists a build, its pull request opens, a is removed |
| no-list-check.cfg | a build's pull request opens with no item listing it | `NoOrphanBuild` breaks in 1 step |
| cycle-allowed.cfg | no cycle check when an item gains a predecessor | `NoCycle` breaks in 3 steps |
| follow-standing.cfg | an item may follow the standing item | `NothingFollowsStanding` breaks in 1 step: that item could never start |
| gate-ignored.cfg | the person gate is ignored | `PersonGateHolds` breaks in 5 steps: a waits on a person, its build merges, a reads done |
| vacuous-done.cfg | an item with nothing to show counts as done | `DoneMeansShown` breaks in 1 step: an item just added reads done |
| accept-unanswered.cfg | an acceptance still asked counts as given | `DoneMeansShown` breaks in 2 steps: c is added, c names an output for a person to accept, c reads done before the person answers |
| plan-counts.cfg | a build with no acceptance test counts as shown | `DoneMeansShown` breaks in 4 steps: a is added, a lists only the plan build p1, p1 opens, p1 merges, and a reads done with no test showing its code |
| use-ignored.cfg | the recorded use of a merged build is not asked for | `DoneMeansUsed` breaks in 4 steps: a is added, a lists w1, w1 opens, w1 merges, and a reads done while nobody can use what w1 built |
| uncited.cfg | a plan change needs no agreed_by | `AllCited` breaks in 1 step |

The first design let a rescope drop a merged build. TLC broke `NoOrphanBuild` on it: the build is reverted later and nobody's item sees it. The design now moves every started build an item stops listing to the standing item.

An item may be finished by a person accepting an output that is not code (`AskAcceptance`, a cited plan change, then `Accepts`). `DoneMeansShown` holds that done means a merged build with acceptance tests (one in `Tested`) or a given acceptance, and never while an acceptance is asked. A build whose spec lists no acceptance test, a plan or a design, is merged work but shows no code doing what the item asks, so it never makes an item built or done.

Not modelled: an item marked milestone, which lists nothing and is done when the items before it are; two pull requests changing the plan at once (one file per item keeps them apart, and git refuses a conflict), and renaming an item (a removal and an add, each cited).

## Where the code holds each action

- `Add`, `AddFollow` and the shape rules (`NoDangling`, `NoCycle`, `NothingFollowsStanding`): [`problems` in packages/daedalus/scripts/roadmap-state.ts](../../../../../packages/daedalus/scripts/roadmap-state.ts#L214-L261), which refuses an unknown item in `after`, a follow of the standing item and a cycle.
- `Remove` and `Rescope` (`NoOrphanBuild`, `OrderKept`): [`planChanges`](../../../../../packages/daedalus/scripts/roadmap-state.ts#L389-L396) refuses a build record no item lists and a listed build no item lists any more, and [its order rule](../../../../../packages/daedalus/scripts/roadmap-state.ts#L404-L413) refuses a follower that loses an earlier item without a new agreed_by.
- The tested-build guard (`DoneMeansShown`, `plan-counts.cfg`): [`requiresOf`](../../../../../packages/daedalus/scripts/roadmap-state.ts) adds the node `tested/<item>`, done only when a listed build is merged and its spec lists an acceptance test (`untestedAt` reads the records), and the `building` gate of [`roadmapItemState`](../../../../../packages/naive/src/engine/kinds/roadmap-item.ts) holds the item while it is open.
- The recorded use (`Plays`, `Breaks`, `DoneMeansUsed`, `use-ignored.cfg`, EE-589): `usesAt` in [`roadmap-state.ts`](../../../../../packages/daedalus/scripts/roadmap-state.ts) reads the recordings beside the design a merged build names, `requiresOf` adds the node `used/<build>`, and the `built` gate of [`roadmapItemState`](../../../../../packages/naive/src/engine/kinds/roadmap-item.ts) holds the item while it is open.
- `Change` (`AllCited`): [the plan.json rule](../../../../../packages/daedalus/scripts/roadmap-state.ts#L414-L420) and the intent comparison above.
- The derived state (`DoneMeansShown`, `PersonGateHolds`, `StandingNeverDone`): [`roadmapItemState` in roadmap-item.ts](../../../../../packages/naive/src/engine/kinds/roadmap-item.ts#L69-L91), where the standing, person and unplanned gates come before any build is read, and an unanswered acceptance fails the last gate.

Run with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/roadmap-plan <cfg>`.
