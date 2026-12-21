# Method run model

A TLA+ model of a build method run for [the build method as a program](../../build-method-program/README.md). One run walks the six ordered stages (ground, sketch, agree, build, verify, ship) to `done`, or exits to `cancelled`, while pinning the in-force work instruction version at start.

## Files

| File | Holds |
|---|---|
| [`MethodRun.tla`](MethodRun.tla) | The model: stage, in-force and pinned work instruction versions, version read by the last step, survey surviving positions, routed method, person agreement, builder and verifier |
| [`design.cfg`](design.cfg) | Clean design: `TypeOK`, `BuildRequiresPersonAgreement`, `DisputationRequiresSurvey`, `PinnedInstructionsImmutable` and `IndependentVerifier` all hold across 128 distinct states (262 generated, depth 8) |
| [`skipagree.cfg`](skipagree.cfg) | Agent skips person agreement: `BuildRequiresPersonAgreement` breaks in 5 states |
| [`uncontested.cfg`](uncontested.cfg) | Disputation without a prior survey leaving two or more positions: `DisputationRequiresSurvey` breaks in 3 states |
| [`midrundrift.cfg`](midrundrift.cfg) | Live run reads an upgraded work instruction mid-run: `PinnedInstructionsImmutable` breaks in 4 states |
| [`selfverify.cfg`](selfverify.cfg) | Builder verifies its own build: `IndependentVerifier` breaks in 8 states |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/method-run design.cfg
```

Not modelled: concurrent runs on the same target (addressed by the claim lock in [models/claim](../claim/README.md)), retries inside a single Effect activity, cost or time caps, and work instruction retirement before a run starts.

## Where the code holds each action

- Person agreement form check (`PersonAgree`): [`wellFormedAgreement` in packages/daedalus/scripts/preflight.ts](../../../../../packages/daedalus/scripts/preflight.ts#L188-L190) accepts an EE decision id or a person's message id.
- Pinned release version schema (`Start`): [`Pin` in packages/daedalus/src/testing/release.ts](../../../../../packages/daedalus/src/testing/release.ts#L6-L13) defines the pinned Daedalus release version format.
