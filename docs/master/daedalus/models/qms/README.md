# qms

Up: [the master design](../../../README.md)

The model of one change on its way to main in Daedalus's quality management system ([Quality management](../../quality-management/README.md), EE-505). The change may hold a defect a rule finds in it (`own`) or one that shows only against a newer main (`skew`). It passes four stations: the author's local check, CI on the pull request, the merge queue and main. Main can turn red from outside, and main can move under the open pull request. Three guards: parity (the local station runs every check CI runs for the change), a fresh main (the local station checks against the newest main), and the andon (the queue holds while main is red).

| Config | Result |
|---|---|
| design.cfg | holds: `RightFirstTime`, `NoMergeWhileRed` and `CleanMain` in 57 distinct states |
| noparity.cfg | breaks `RightFirstTime`: the change holds a defect a local rule could find, the local station skips that rule, the push carries it and CI finds it |
| stalemain.cfg | breaks `RightFirstTime`: main already holds what makes the change fail, the local station checks against a stale main, and CI finds it |
| noandon.cfg | breaks `NoMergeWhileRed`: the change passes CI, main turns red, and the queue merges it anyway |

A defect that appears only because main moved after the push is caught by the merge group and is not counted against `RightFirstTime`. Today the nearest code is the set of checks the ruleset requires before a merge, [`REQUIRED_CHECKS` and `RULESET_CHECKS`](../../../../../packages/daedalus/scripts/ship/pr-watchdog.ts#L9-L16); no andon, escape count or station field is built.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> QMS.tla`, or `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/qms <cfg>`.
