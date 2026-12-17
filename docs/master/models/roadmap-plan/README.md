# roadmap-plan

Up: [the master design](../../README.md)

The model of the roadmap while its plan changes ([D12](../../D12-roadmap-state/README.md), EE-360). Items are added, removed and rescoped midway, builds open, merge and regress, an item can wait on a named person, and one standing item (maintenance) never ends. Each item's state is derived, as [Roadmap.tla](../roadmap/Roadmap.tla) proved it must be, so this model checks the edits to the plan and the guards on them. The constant `Bugs` names the guards a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: every rule in 4,778 distinct states (4 items, 1 build, up to 6 plan changes) |
| no-rewire.cfg | removing an item does not rewire its followers | `OrderKept` breaks in 4 steps: a, then b after a, then c after b, then b removed, and c no longer waits on a |
| drop-builds.cfg | a removal or rescope drops a started build | `NoOrphanBuild` breaks in 4 steps: a lists a build, its pull request opens, a is removed |
| no-list-check.cfg | a build's pull request opens with no item listing it | `NoOrphanBuild` breaks in 1 step |
| cycle-allowed.cfg | no cycle check when an item gains a predecessor | `NoCycle` breaks in 3 steps |
| follow-standing.cfg | an item may follow the standing item | `NothingFollowsStanding` breaks in 1 step: that item could never start |
| gate-ignored.cfg | the person gate is ignored | `PersonGateHolds` breaks in 5 steps: a waits on a person, its build merges, a reads done |
| vacuous-done.cfg | an item with nothing to show counts as done | `DoneMeansBuilt` breaks in 1 step: an item just added reads done |
| uncited.cfg | a plan change needs no agreed_by | `AllCited` breaks in 1 step |

The first design let a rescope drop a merged build. TLC broke `NoOrphanBuild` on it: the build is reverted later and nobody's item sees it. The design now moves every started build an item stops listing to the standing item.

Not modelled: an item marked milestone, which lists nothing and is done when the items before it are; two pull requests changing the plan at once (one file per item keeps them apart, and git refuses a conflict), and renaming an item (a removal and an add, each cited).

Run with `node scripts/tla.ts docs/master/models/roadmap-plan <cfg>`.
