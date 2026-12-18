# inherit

Up: [the master design](../../../README.md)

The model of how a repository inherits the architecture standard from a pinned Daedalus release ([Daedalus, testing and releases](../../testing-and-releases/README.md), EE-371). Release v adds rule v. Naive's main may break rules, and a shrink-only list names the ones it breaks today. The pin it reads is [our repository's pin schema in release.ts](../../../../../packages/daedalus/src/testing/release.ts#L6-L13).

| Config | Result |
|---|---|
| design.cfg | holds: `PinIsReleased`, `MainGreenAtPin`, `CIGreen` and `OnlyUpgradeGrowsList` in 95 distinct states, no deadlock |
| latest.cfg | breaks `CIGreen` in 1 step: CI checks against the newest Daedalus, a release adds a rule main already breaks, and main turns red with no Naive change |
| nogate.cfg | breaks `MainGreenAtPin` in 2 steps: the upgrade pull request is checked at the old pin, merges, and main is red at its new pin |
| grow.cfg | breaks `OnlyUpgradeGrowsList` in 1 step: a Naive change breaks a rule and lists it instead of fixing it |

Replayed against the code on 2026-12-17: per-pull-request CI behaved as latest.cfg, because `test.ts` ran the Daedalus checks from the branch under test, and only `daedalus-health.yml` checked out the pinned tag. Roadmap item `daedalus-ci-pin` closed that path: [`test.yml`](../../../../../.github/workflows/test.yml) checks the pinned tag out as a worktree, and [`kit.ts`](../../../../../packages/daedalus/src/testing/kit.ts) says which check the pinned release may judge this tree with. A release older than a check runs that check from the branch and says why, so the pinned 0.1.0 kit, which has no root list and no deletions check, judges nothing until the pin reaches 0.2.0.

Run with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/inherit <cfg>`.
