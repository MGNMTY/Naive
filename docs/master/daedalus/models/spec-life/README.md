# spec-life

Up: [the master design](../../../README.md)

The model of a build spec's life from agreement to deletion ([D14](../../../D14-the-build-method-in-effect/README.md)). The spec gates it extends are gates 4 and 5 of [`GATES` in build.ts](../../../../../packages/naive/src/engine/kinds/build.ts#L27-L34).

| Config | Result |
|---|---|
| design.cfg | holds: `Safe` in 15 distinct states (run with `-deadlock`, since a merged build is an end state) |
| latecleanup.cfg | breaks in 2 steps: a later pull request deletes the spec, so main holds a spec for a finished build |
| nopin.cfg | breaks in 3 steps: the view changes after the spec was agreed, and the build merges against the old view |

Run with `java -cp tla2tools.jar tlc2.TLC -deadlock -config <cfg> SpecLife.tla`.
