# readiness

Up: [the master design](../../../README.md)

The model of one Daedalus capability's readiness ladder, readiness counts only real use ([the consumer readiness view](../../consumer-readiness/README.md), [EE-438](../../../../decisions/EE-438.json), [EE-439](../../../../decisions/EE-439.json), [EE-440](../../../../decisions/EE-440.json)). The rung is derived from the facts the repository holds and never stored, and the kit's own corpus and health runs rank lower than a consumer's use of the released kit. Four kinds of run, seven rungs. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Rule left out | Result |
|---|---|---|
| design.cfg | none | holds: `TestsRankLower`, `ProvenFromPinnedRelease`, `ProvenNeedsPerson` and `LadderOrdered` in 37 distinct states from 80 generated, depth 11 |
| testsprove.cfg | the kit's own tests rank lower | `TestsRankLower` breaks in 7 steps: asked, frozen, tests pass, canary, released, the corpus runs, a person signs, and a capability nothing outside the kit ever ran reads as proven |
| branchrun.cfg | only a run from the pinned release counts | `ProvenFromPinnedRelease` breaks: the same path with a run from the branch under test in place of the corpus run |
| noaccept.cfg | a person signs the first real finding | `ProvenNeedsPerson` breaks in 6 steps: a real use lifts the capability to proven with nobody's signature on the finding |

The design answers each: `counts` reads the run's subject, so a corpus case and a consumer's repository are structurally different inputs; it reads provenance from the kit checkout and the pin rather than from a label; and the step from `released` to `proven` waits on an acceptance record naming a person's message id. `LadderOrdered` holds in all four configs, which is the sanity rule that a rung never skips the ones below it.

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/readiness design.cfg
```

Not modelled: a rung that falls when a fact falls (a canary case deleted, a release yanked), more than one capability, and the thresholds of an advisory capability.

## Where the code holds each action

- Provenance, fact 1 of a real use: [`kitRun` in packages/daedalus/src/testing/kit.ts](../../../../../packages/daedalus/src/testing/kit.ts#L88-L99) answers `release` or `branch` for one check from the kit checkout, the pin and the release that may judge the tree with it, and for the last release's verdict from the event too, and says why when it is the branch.
- The person's signature, checked by form alone: [`wellFormedAgreement` in packages/daedalus/scripts/preflight.ts](../../../../../packages/daedalus/scripts/preflight.ts#L219-L221) takes an EE id or a person's message id and resolves nothing further.
- The rung itself, derived the way the module rule is: [`moduleState` in packages/daedalus/src/kinds.ts](../../../../../packages/daedalus/src/kinds.ts#L98-L103). The capability kind is not built.
