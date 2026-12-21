# health-run

Up: [the master design](../../../README.md)

The model of the build kit's health run ([D14](../../../D14-the-build-method-in-effect/README.md), EE-359). A check is one of four kinds: sound (passes on main, fails on its known-bad case naming the finding), silent (passes on both), broken (fails on both) or crash (exits non-zero on its known-bad case without the finding). Each action is held to the code:

- `TheScheduleFires`: a run starts nightly, by hand, or on the push that crosses each 20th merge, [`due` in health.ts](../../../../../packages/daedalus/src/testing/health.ts#L18-L21).
- `ACheckIsRun`: each case runs and is judged, and a known-bad case counts as firing only when it prints its finding, [`judge` in case.ts](../../../../../packages/daedalus/src/testing/case.ts#L81-L86) over [`runCase` in runner.ts](../../../../../packages/daedalus/src/testing/runner.ts#L222-L255).
- `TheReportIsFiled`: one issue per check that did not fire, commented on while it stays open and closed on the first ok run, [`issuePlan` in health.ts](../../../../../packages/daedalus/src/testing/health.ts#L42-L56), carried out by [`carryOut` in github.ts](../../../../../packages/daedalus/src/testing/github.ts#L29-L38).
- `APersonFixesACheck` and `Done` are outside the code: a person's pull request, and the end of the bounded run count.

| Config | Result |
|---|---|
| design.cfg | holds: `TypeOK`, `NoFalseHealth` and `OneIssue` in 230 distinct states |
| nobaseline.cfg | breaks `NoFalseHealth` in 4 steps: with no known-good case, a check that fails on main and on its known-bad case counts as firing |
| crashcounts.cfg | breaks `NoFalseHealth` in 4 steps: a check that crashes on its known-bad case counts as firing because it exited non-zero |
| nodedupe.cfg | breaks `OneIssue` in 8 steps: a check that stays silent for two runs gets a second issue |

Run with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/health-run <cfg>`. `view.mjs` labels the states for pstack's statechart. The canary runs every config (`packages/daedalus/corpus/cases/model-health-run.json`).
