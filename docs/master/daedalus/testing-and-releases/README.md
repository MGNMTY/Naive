# Testing and releases

Up: [Daedalus](../README.md)

A broken build tool breaks everything built with it, so Daedalus is tested as a phase of its own ([EE-359](../../../decisions/EE-359.json)) and consumed only as releases ([EE-368](../../../decisions/EE-368.json)). The code is in [`packages/daedalus/src/testing`](../../../../packages/daedalus/src/testing/README.md).

| Part | State |
|---|---|
| The canary corpus: past pull requests kept as known-good and known-bad cases, plus every model's bug configs, run on every pull request | built: [`corpus/`](../../../../packages/daedalus/corpus/checks.json) |
| The health run, nightly or every 20 merges: every check on main gets a seeded bad input, and a check that does not fire gets an issue | built: [`daedalus-health.yml`](../../../../.github/workflows/daedalus-health.yml), [models/health-run](../../models/health-run/README.md) |
| Releases, tagged `daedalus-v<version>` | built: [`daedalus-release.yml`](../../../../.github/workflows/daedalus-release.yml) |
| Our pin | built: [`company/daedalus.json`](../../../../company/daedalus.json) |
| Per-pull-request checks run from the pinned release | built: [`test.yml`](../../../../.github/workflows/test.yml) checks the pinned tag out as a worktree and [`kit.ts`](../../../../packages/daedalus/src/testing/kit.ts) says which check that release may judge this tree with. Today's pin, 0.1.0, predates all three, so they still run from the branch and each run says why; the next pin upgrade moves them over |
| A published package that other repositories pin | not built (EE-368, point 3) |
| Codemods and migrations shipped with a release | not built (roadmap item `daedalus-release-migrations`) |

## How Naive inherits the standard

A Daedalus release can add a rule that Naive's main already breaks. Three rules keep Naive's main green ([EE-371](../../../decisions/EE-371.json)):
1. Naive's CI checks main against its pinned release, never against Daedalus's newest code.
2. The upgrade pull request runs the new release. It adds each failure of a new rule to the shrink-only list in that same pull request.
3. Only an upgrade pull request may add to a list. Every other pull request may only shrink it.

A check reads this repository's own lists through `--root`: `placement.json`, `root.json` and `deletions.json` are lists about this tree, so the released kit judges this tree against this tree's lists. Each check names the first release that may judge a repository with it, in `CHECKS` of [`kit.ts`](../../../../packages/daedalus/src/testing/kit.ts). A pin older than that runs the check from the branch and says so, because an older kit reads today's tree wrongly rather than judging it: 0.1.0 has no root list, no deletions check, and a corpus that covers none of the models added since it.

The [inherit model](../../models/inherit/README.md) checks these rules. Its configs and the run that names each bug path are in [the build method in Effect](../../D14-the-build-method-in-effect/README.md#runtime-view-daedalus-releases-a-rule-naive-breaks), which stays the binding view until roadmap item `daedalus-part` moves it here.
