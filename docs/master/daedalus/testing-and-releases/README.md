# Testing and releases

Up: [Daedalus](../README.md)

A broken build tool breaks everything built with it, so Daedalus is tested as a phase of its own ([EE-359](../../../decisions/EE-359.json)) and consumed only as releases ([EE-368](../../../decisions/EE-368.json)). The code is in [`packages/daedalus/src/testing`](../../../../packages/daedalus/src/testing/README.md).

| Part | State |
|---|---|
| The canary corpus: past pull requests kept as known-good and known-bad cases, plus every model's bug configs, run on every pull request | built: [`corpus/`](../../../../packages/daedalus/corpus/checks.json) |
| The health run, nightly or every 20 merges: every check on main gets a seeded bad input, and a check that does not fire gets an issue | built: [`daedalus-health.yml`](../../../../.github/workflows/daedalus-health.yml), [models/health-run](../../models/health-run/README.md) |
| Releases, tagged `daedalus-v<version>` | built: [`daedalus-release.yml`](../../../../.github/workflows/daedalus-release.yml) |
| Our pin | built: [`company/daedalus.json`](../../../../company/daedalus.json) |
| Per-pull-request checks run from the pinned release | not built: `test.ts` runs every Daedalus check and the canary from the branch under test (roadmap item `daedalus-ci-pin`) |
| A published package that other repositories pin | not built (EE-368, point 3) |
| Codemods and migrations shipped with a release | not built (roadmap item `daedalus-release-migrations`) |

## How Naive inherits the standard

A Daedalus release can add a rule that Naive's main already breaks. Three rules keep Naive's main green ([EE-371](../../../decisions/EE-371.json)):
1. Naive's CI checks main against its pinned release, never against Daedalus's newest code.
2. The upgrade pull request runs the new release. It adds each failure of a new rule to the shrink-only list in that same pull request.
3. Only an upgrade pull request may add to a list. Every other pull request may only shrink it.

The [inherit model](../../models/inherit/README.md) checks these rules. Its configs and the run that names each bug path are in [the build method in Effect](../../D14-the-build-method-in-effect/README.md#runtime-view-daedalus-releases-a-rule-naive-breaks), which stays the binding view until roadmap item `daedalus-part` moves it here.
