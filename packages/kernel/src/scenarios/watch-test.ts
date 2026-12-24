// Watching a model and the pages kept beside it, over a whole host with real files.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, Stream, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { watch, type Reader, type View } from "../client/index.ts";
import type { KindId } from "../machine/machine.ts";
import { NodeFs } from "../ports/fs.ts";
import { StoreFailed } from "../ports/timeline.ts";
import { keepProjected, project, Projector, type Projection } from "../projections/projection.ts";
import { filesProjector } from "../projections/projector-files.ts";
import { at, outside, process, quiet, say, type Business } from "./host.ts";
import { studio } from "./studio.ts";

const whole = await Effect.runPromise(studio), goal = whole.kinds.get("goal" as KindId)!, ada: Reader = { actor: "ada", as: "act" };
/** A goal is for people only, so a reader the host did not name may not read one. */
const registry = { ...whole, kinds: new Map(whole.kinds).set(goal.id, { ...goal, visibility: { node: { who: "person" }, history: { who: "person" } } }) };
const on = (name: string, run: (b: Business) => Effect.Effect<void, unknown, Scope.Scope>) => test(name, async () => {
  const dir = mkdtempSync(join(tmpdir(), "watch-")), keys = mkdtempSync(join(tmpdir(), "watch-"));
  try { await Effect.runPromise(Effect.scoped(run({ dir, keys, source: "acme", registry, world: outside() })).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>); } finally { for (const d of [dir, keys]) rmSync(d, { recursive: true }); }
});
const lands = (a: Parameters<typeof say>[0]) => Effect.map(say(a), (x) => assert.deepEqual([x.is, x.why], ["moved", ""]));
const write = (name: string, title: string) => lands({ by: "ada", on: `plan/${name}`, event: "write", set: { title } });
const limit = (to: number, event: "set" | "change" = "change") => lands({ by: "ada", on: "goal/budget", event, set: { limit: to } });
/** What a watcher heard so far. */
const hears = Effect.fnUntraced(function* <A>(reader: Reader | null, pick: (v: View) => A) {
  const heard: A[] = [];
  yield* Effect.forkScoped(Stream.runForEach(watch(reader, pick), (x) => Effect.sync(() => { heard.push(x); })));
  yield* quiet;
  return heard;
});

on("a line another process landed is heard", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A");
  const heard = yield* hears(null, (v) => v.nodes("plan").length);
  yield* process(b, write("b", "B"));
  yield* TestClock.adjust("250 millis"); yield* quiet;
  assert.deepEqual(heard, [1, 2]);
})));
on("a deadline that comes is heard with no line landed, and not before it", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A"); yield* lands({ by: "scout", on: "launch/a", event: "draft", set: { plan: "plan/a", goal: "goal/budget", cost: 1 } });
  const heard = yield* hears(null, (v) => v.node("launch/a")!.s), was = heard[0];
  for (let day = 1; day <= 29; day++) { yield* TestClock.adjust("1 day"); yield* quiet; }
  assert.deepEqual(heard, [was]);
  yield* TestClock.adjust("1 day"); yield* quiet;
  assert.equal(heard.length, 2); assert.notEqual(heard[1], was);
})));
on("a change to a node somebody may not read is no news to them", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* limit(100, "set");
  const pick = (v: View) => [...v.own].map(([id, s]) => [id, s.data]), outsider = yield* hears(null, pick), person = yield* hears(ada, pick);
  yield* limit(200); yield* quiet;
  assert.deepEqual([outsider, person.length], [[[]], 2]);
})));
on("somebody slow gets the newest and not each one between", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A");
  const heard: number[] = [];
  yield* Effect.forkScoped(Stream.runForEach(watch(null, (v) => v.nodes("plan").length), (n) => Effect.andThen(Effect.sync(() => { heard.push(n); }), Effect.sleep("1 hour"))));
  yield* quiet;
  for (const x of ["b", "c", "d"]) { yield* write(x, x); yield* quiet; }
  yield* TestClock.adjust("1 hour"); yield* quiet;
  assert.deepEqual(heard, [1, 4]);
})));

const plans: Projection = { name: "plans", reader: null, show: (v) => Object.fromEntries([...v.nodes("plan"), ...v.nodes("goal")].map((n) => [n.id, JSON.stringify(n.data)])) };
const folder = (b: Business) => join(b.dir, "pages"), files = (b: Business) => Layer.provide(filesProjector(folder(b)), NodeFs);
const shown = (b: Business) => Object.fromEntries((readdirSync(join(folder(b), "plans"), { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => [f.name, readFileSync(join(f.parentPath, f.name), "utf8")]));

on("a page that was edited, removed or left over is put right, and a file of the computer's own is left alone", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A"); yield* write("b", "B"); yield* write("constructor", "C"); yield* project(plans);
  const was = shown(b), at_ = (p: string) => join(folder(b), "plans", p);
  assert.deepEqual(Object.keys(was).sort(), ["a", "b", "constructor"]);
  writeFileSync(at_("plan/a"), "edited"); rmSync(at_("plan/b")); mkdirSync(at_("old")); writeFileSync(at_("old/constructor"), "x"); writeFileSync(at_("toString"), "x"); writeFileSync(at_(".DS_Store"), "x");
  assert.deepEqual(yield* project(plans), ["old/constructor", "plan/a", "plan/b", "toString"]);
  assert.deepEqual(shown(b), { ...was, ".DS_Store": "x" });
}).pipe(Effect.provide(files(b)))));
on("what a page's reader may not read is not in the store", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A"); yield* limit(100, "set");
  assert.deepEqual(yield* project(plans), ["plan/a"]);
  assert.deepEqual(yield* project({ ...plans, name: "people", reader: ada }), ["goal/budget", "plan/a"]);
}).pipe(Effect.provide(files(b)))));
on("somebody erased is gone from the page once the host writes it again", (b) => process(b, Effect.gen(function* () {
  const clients: Projection = { name: "plans", reader: null, show: (v) => Object.fromEntries(v.nodes("client").map((n) => [n.id.slice(7), JSON.stringify(n.data)])) };
  yield* at(0); yield* lands({ by: "ada", on: "client/a", event: "note", set: { name: "zora", says: "is moving house" } }); yield* project(clients);
  assert.match(shown(b)["a"]!, /moving house/);
  yield* lands({ by: "ada", on: "erasure/zora", event: "erase" }); yield* project(clients);
  assert.doesNotMatch(JSON.stringify(shown(b)), /zora|moving house/);
}).pipe(Effect.provide(files(b)))));
on("a page may not leave its folder, whatever a node says", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* write("a", "A");
  for (const path of ["../out", "x/../../out", "/etc/out", "", "x//y", ".hidden", "a\\b", "a\0b"]) {
    const e = yield* Effect.flip(project({ name: "plans", reader: null, show: () => ({ [path]: "x" }) }));
    assert.equal(e instanceof StoreFailed && e.op, "put", path);
  }
  assert.deepEqual(readdirSync(b.dir).filter((n) => n.includes("out")), []);
}).pipe(Effect.provide(files(b)))));

/** A store in memory that a test can stop, and whose first write can wait. */
const memory = () => {
  const kept = new Map<string, string>(), now = { down: false, tries: 0, before: Effect.void as Effect.Effect<unknown, unknown> };
  return { kept, now, layer: Layer.succeed(Projector, {
    kept: () => Effect.sync(() => new Map(kept)),
    put: Effect.fnUntraced(function* (_name, path, text) {
      now.tries++;
      const { before } = now; now.before = Effect.void; yield* Effect.orDie(before);
      if (now.down) return yield* new StoreFailed({ op: "put", cause: "down" });
      if (text === null) kept.delete(path); else kept.set(path, text);
    }),
  }) };
};
const budget: Projection = { name: "budget", reader: ada, show: (v) => ({ budget: String(v.node("goal/budget")?.data["limit"]) }) };
on("a store that is down holds up no act, and catches up once it is back", (b) => {
  const m = memory(), page = () => m.kept.get("budget");
  return process(b, Effect.gen(function* () {
    yield* at(0); yield* limit(1, "set"); yield* Effect.forkScoped(keepProjected([budget])); yield* quiet;
    assert.equal(page(), "1");
    m.now.down = true;
    yield* limit(2); yield* quiet;
    assert.equal(page(), "1");
    const before = m.now.tries;
    for (let i = 0; i < 60; i++) { yield* TestClock.adjust("1 minute"); yield* quiet; }
    const tries = m.now.tries - before;
    assert.ok(tries >= 50 && tries < 100, `${tries} tries in an hour`);
    m.now.down = false; yield* TestClock.adjust("1 minute"); yield* quiet;
    assert.equal(page(), "2");
    yield* limit(3); yield* quiet;
    assert.equal(page(), "3");
  }).pipe(Effect.provide(m.layer)));
});
on("of two writers the slower one puts right what it wrote over the newer", (b) => {
  const m = memory();
  return process(b, Effect.gen(function* () {
    yield* at(0); yield* limit(1, "set");
    // The first has read 1 and is about to write it when another lands 2 and writes that.
    const context = yield* Effect.context<never>();
    m.now.before = Effect.provide(Effect.andThen(limit(2), project(budget)) as Effect.Effect<unknown, unknown>, context);
    yield* project(budget);
    assert.equal(m.kept.get("budget"), "2");
  }).pipe(Effect.provide(m.layer)));
});
on("a store that does not keep what it is given fails and is not asked forever", (b) => process(b, Effect.gen(function* () {
  yield* at(0); yield* limit(1, "set");
  let puts = 0;
  const forgets = Layer.succeed(Projector, { kept: () => Effect.succeed(new Map<string, string>()), put: () => Effect.sync(() => { puts++; }) });
  const e = yield* Effect.flip(project(budget).pipe(Effect.provide(forgets)));
  assert.deepEqual([e instanceof StoreFailed && e.op, puts], ["project", 3]);
})));
