# Research before agreement

Up: [The build method as a program](./README.md)

A person is asked to agree to a sketch only when three things hold ([EE-517](../../../decisions/EE-517.json)):

1. How the sketch is best built has been researched, and the research covers the sketch as it stands. A sketch that changes needs the research run again.
2. Every practice our code breaks has a designed fix, proved by a test or a model, or names the decision that chose the difference.
3. No experiment is open. A question only running code can settle is settled before agreement, because a builder never designs.

Whether a practice is kept is worked out by running our code, on every run, and is never typed in.

A view's Standards section shows the practices its research found, with what our code did when it was run against each ([EE-517](../../../decisions/EE-517.json)). [`check-practices.ts`](../../../../packages/daedalus/src/research/check-practices.ts) prints that table and fails a view whose table differs from it. A view with no research is named in `practices.json`, which may only shrink.

`requestAgreement` in [`run.ts`](../../../../packages/daedalus/src/method/run.ts) refuses when any of the three fails, and [`research-guard-test.ts`](../../../../packages/daedalus/src/method/research-guard-test.ts) tries each refusal. The three bug configs are walked in [Failure scenarios](./failure-scenarios.md).

Gap table: covered by [the view's table](README.md#gap-table).
