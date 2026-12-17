# health-run

Up: [the master design](../../README.md)

The model of the build kit's health run ([D14](../../D14-the-build-method-in-effect/README.md), EE-359). On a schedule it runs every check of the kit's corpus on main, on each check's known-good and known-bad cases, and keeps one open issue for each check that did not fire. A person may fix a check between runs; the next run closes its issue. The code is [`packages/daedalus/src/testing/`](../../../../packages/daedalus/src/testing/README.md): `judge` in case.ts, `coverage` in coverage.ts and `issuePlan` in health.ts.

A check is one of four kinds: sound (passes on main, fails on its known-bad case naming the finding), silent (passes on both), broken (fails on both) or crash (exits non-zero on its known-bad case without the finding).

| Config | Result |
|---|---|
| design.cfg | holds: `TypeOK`, `NoFalseHealth` and `OneIssue` in 230 distinct states |
| nobaseline.cfg | breaks `NoFalseHealth` in 4 steps: with no known-good case, a check that fails on main and on its known-bad case counts as firing |
| crashcounts.cfg | breaks `NoFalseHealth` in 4 steps: a check that crashes on its known-bad case counts as firing because it exited non-zero |
| nodedupe.cfg | breaks `OneIssue` in 8 steps: a check that stays silent for two runs gets a second issue |

So every check entry needs a known-good case (the coverage check), a known-bad case must print the finding it names (the `says` field), and a run comments on a check's open issue instead of opening another.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> HealthRun.tla`, or `node scripts/tla.ts docs/master/models/health-run <cfg>`. `view.mjs` labels the states for pstack's statechart.
