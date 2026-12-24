// Every scenario over each store a laptop has.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Cause, Effect, Exit, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { outside, type Business } from "./host.ts";
import { scenarios, studios } from "./scenarios.ts";
import { STORES } from "./stores.ts";

const both = await Effect.runPromise(studios), [registry] = both, SCENARIOS = scenarios(both);
for (const store of STORES) for (const s of SCENARIOS) {
  test(`${s.aspect}: ${s.it}, over ${store.named}`, async (t) => {
    const dirs = [0, 1].map(() => mkdtempSync(join(tmpdir(), "kernel-scenario-"))), w = outside();
    const b: Business = { dir: dirs[0]!, source: "acme", registry, world: w, store }, other: Business = { dir: dirs[1]!, source: "other", registry, world: outside(), store };
    const done = await Effect.runPromiseExit(s.run({ b, w, other }).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown, never | Scope.Scope> as Effect.Effect<void, unknown>);
    for (const d of dirs) rmSync(d, { recursive: true });
    if (s.open && Exit.isSuccess(done)) throw new Error("it holds now, so take its `open` away");
    if (s.open) t.todo(s.open);
    if (Exit.isFailure(done)) throw new Error(Cause.pretty(done.cause));
  });
}
