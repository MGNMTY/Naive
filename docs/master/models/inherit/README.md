# inherit

Up: [the master design](../../README.md)

The model of how a repository inherits the architecture standard from a pinned Daedalus release ([Daedalus, testing and releases](../../daedalus/testing-and-releases/README.md), EE-371). Release v adds rule v. Naive's main may break rules, and a shrink-only list names the ones it breaks today. The pin it reads is [our repository's pin schema in release.ts](../../../../packages/daedalus/src/testing/release.ts#L6-L13).

| Config | Result |
|---|---|
| design.cfg | holds: `PinIsReleased`, `MainGreenAtPin`, `CIGreen` and `OnlyUpgradeGrowsList` in 95 distinct states, no deadlock |
| latest.cfg | breaks `CIGreen` in 1 step: CI checks against the newest Daedalus, a release adds a rule main already breaks, and main turns red with no Naive change |
| nogate.cfg | breaks `MainGreenAtPin` in 2 steps: the upgrade pull request is checked at the old pin, merges, and main is red at its new pin |
| grow.cfg | breaks `OnlyUpgradeGrowsList` in 1 step: a Naive change breaks a rule and lists it instead of fixing it |

Replayed against the code on 2026-12-17: per-pull-request CI behaves as latest.cfg, because `test.ts` runs the Daedalus checks from the branch under test. Only `daedalus-health.yml` checks out the pinned tag. Roadmap item `daedalus-ci-pin` closes it.

Run with `node scripts/tla.ts docs/master/models/inherit <cfg>`.
