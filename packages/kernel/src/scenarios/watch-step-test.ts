// What a host that sleeps between looks needs: watching one step at a time, pages compared by marks far shorter than
// their text, and a reader whose lines stop before the door's.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { look, watchStep, type Reader, type View, type Watched } from "../client/index.ts";
import { Timeline } from "../ports/timeline.ts";
import { project, Projector, type Projection } from "../projections/projection.ts";
import { at, outside, process, say, type Business } from "./host.ts";
import { studio } from "./studio.ts";

const registry = await Effect.runPromise(studio), ada: Reader = { actor: "ada", as: "act" };
const on = (name: string, run: (b: Business) => Effect.Effect<void, unknown, Scope.Scope>) => test(name, async () => {
  const [dir, keys] = [0, 1].map(() => mkdtempSync(join(tmpdir(), "watch-step-"))) as [string, string];
  try { await Effect.runPromise(Effect.scoped(run({ dir, keys, source: "acme", registry, world: outside() })).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>); } finally { for (const d of [dir, keys]) rmSync(d, { recursive: true }); }
});
const lands = (a: Parameters<typeof say>[0]) => Effect.map(say(a), (x) => assert.deepEqual([x.is, x.why], ["moved", ""]));
const write = (name: string, title: string) => lands({ by: "ada", on: `plan/${name}`, event: "write", set: { title } });
const limit = (to: number, event: "set" | "change" = "change") => lands({ by: "ada", on: "goal/budget", event, set: { limit: to } });
const plans: Projection = { name: "plans", reader: null, show: (v) => Object.fromEntries([...v.nodes("plan"), ...v.nodes("goal")].map((n) => [n.id, JSON.stringify(n.data)])) };
on("a store that gives marks and no text has an edited page put right, and is given only that page", (b) => {
  const kept = new Map<string, string>(), mark = (text: string): string => createHash("sha256").update(text).digest("hex");
  let puts = 0;
  const marks = Layer.succeed(Projector, {
    mark, sweep: Effect.void, kept: () => Effect.sync(() => new Map([...kept].map(([path, text]) => [path, mark(text)]))),
    put: (_name, path, text) => Effect.sync(() => { puts++; if (text === null) kept.delete(path); else kept.set(path, text); }),
  });
  return process(b, Effect.gen(function* () {
    yield* at(0); yield* write("a", "A"); yield* write("b", "B"); yield* project(plans);
    const was = new Map(kept);
    kept.set("plan/a", "edited"); puts = 0;
    assert.deepEqual([yield* project(plans), puts, kept], [["plan/a"], 1, was]);
  }).pipe(Effect.provide(marks)));
});
on("a host that sleeps between looks takes one step at a time, from what the reader had as text", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A"); yield* lands({ by: "scout", on: "launch/a", event: "draft", set: { plan: "plan/a", goal: "goal/budget", cost: 1 } });
  const pick = (v: View) => ({ s: v.node("launch/a")!.s, limit: v.node("goal/budget")?.data["limit"] ?? null });
  const asText = <A>(had: Watched<A>): Watched<A> => JSON.parse(JSON.stringify(had)) as Watched<A>;
  const one = yield* watchStep(ada, pick, null);
  assert.deepEqual([one.changed, one.had.shown, one.had.until], [true, { s: "draft", limit: null }, "2026-01-31T00:00:00.000Z"]);
  yield* write("b", "B");
  const two = yield* watchStep(ada, pick, asText(one.had));
  assert.deepEqual([two.changed, two.had.seq], [false, one.had.seq + 1], "a line that changes nothing they see is no news, and is behind them");
  yield* limit(5, "set");
  const three = yield* watchStep(ada, pick, asText(two.had));
  assert.deepEqual([three.changed, three.had.shown], [true, { s: "draft", limit: 5 }]);
  yield* TestClock.setTime(Date.parse(three.had.until!));
  const four = yield* watchStep(ada, pick, asText(three.had));
  assert.deepEqual([four.changed, four.had.shown.s, four.had.until], [true, "lapsed", null]);
})));
on("a reader who stops at an earlier line and shares the door's saved state still reads that line's day, and so does the door its own", (b) => process(b, Effect.gen(function* () {
  yield* at(0); for (const x of ["a", "b", "c", "d", "e", "f"]) yield* write(x, x);
  const t = yield* Timeline, early = Timeline.of({ ...t, lines: Effect.map(t.lines, (all) => all.slice(0, 3)) }), count = Effect.map(look(null), (v) => [v.seq, v.nodes("plan").length]);
  for (let i = 0; i < 2; i++) assert.deepEqual([yield* count, yield* count.pipe(Effect.provideService(Timeline, early)), yield* count], [[6, 6], [3, 3], [6, 6]]);
  yield* write("g", "g");
  assert.deepEqual([yield* count, yield* count.pipe(Effect.provideService(Timeline, early))], [[7, 7], [3, 3]]);
})));
