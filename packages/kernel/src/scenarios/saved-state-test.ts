// A read that starts from the last fold gives what a replay from the first line gives, after every step of made-up
// histories: acts, refusals, drafts answered, deadlines that pass, a person's data erased, a new release with another
// table, a start with the saved state or without it, and two processes that take turns. Each history is named by its
// seed, so one that fails can be run again alone.

import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Clock, Effect } from "effect";
import { TestClock } from "effect/testing";
import { admit, checkSaved, heldBy, hold, Host, markOf, modelAt, modelThen, receiptKey, savedIn, writeWhenDue } from "../door/index.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { look as read, type View } from "../client/index.ts";
import { provesKept } from "../client/kept.ts";
import { memoryKeyring } from "../ports/keyring.ts";
import { checkpointOf } from "../ports/timeline-proofs.ts";
import { snapshotOf, Timeline } from "../ports/timeline.ts";
import type { Folded, People, World } from "../reads/index.ts";
import { at, envelope, outside, process, replayed, savedPath, say, signsFor, type Ask, type Business } from "./host.ts";
import { studio, studioNext } from "./studio.ts";

const registry = await Effect.runPromise(studio), next = await Effect.runPromise(studioNext);
const told = (w: World & People) => ({ own: [...w.own], people: [...w.people], wordless: [...w.wordless], sealed: [...w.sealed].sort(), broken: w.broken, fired: w.fired.map((f) => ({ ...f, after: f.after.seq })) });
/** Both reads of the timeline as it stands now. */
const same = Effect.gen(function* () {
  const lines = yield* (yield* Timeline).lines, on = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  // An effect that is still running may land a line between the two reads.
  assert.deepEqual(lines, (yield* (yield* Timeline).read(0)).slice(0, lines.length));
  assert.deepEqual(told(yield* modelAt(lines, on)), told(yield* replayed(lines, on)));
  return lines;
});

const history = Effect.fnUntraced(function* (seed: number, dir: string) {
  let r = seed * 7919 + 1, day = 0;
  const below = (n: number): number => { r = (r * 48271) % 2147483647; return r % n; };
  const pick = <A,>(of: readonly A[]): A => of[below(of.length)]!;
  const world = outside(), base = { dir: join(dir, "lines"), keys: join(dir, "keys"), source: "acme", world, block: 4 + below(8), every: 1 + below(6) };
  let b: Business = { ...base, registry };
  const ask = (held: readonly number[]): Ask => {
    const by = pick(["ada", "ben", "scout"]), i = below(5);
    if (held.length && below(4) === 0) { const draft = pick(held); return below(2) ? { by: "ada", on: `plan/${i}`, event: "agree", accepts: draft } : { by: "ada", on: `plan/${i}`, event: "agree", declines: draft }; }
    return pick<Ask>([
      { by, on: `plan/${i}`, event: pick(["write", "agree", "withdraw", "reopen"]), set: { title: pick(["Spring", "Zora"]) } },
      { by, on: "goal/budget", event: pick(["set", "change"]), set: { limit: below(100) } },
      { by, on: `launch/${i}`, event: pick(["draft", "approve", "pay"]), set: { plan: `plan/${below(5)}`, goal: "goal/budget", cost: below(100) } },
      { by: "ada", on: `plan/${i}`, event: "write", also: [{ on: `launch/${i}`, event: "draft", set: { plan: `plan/${i}` } }] },
      { by: "sync", on: `launch/${i}`, event: "seen" },
      // The third is a client of nobody's name yet, and whoever was erased is refused after.
      { by: pick(["ada", "scout"]), on: `client/${below(3)}`, event: "note", set: { ...(below(2) ? { name: pick(["priya", "omar"]) } : {}), says: pick(["moves house", "calls late"]) } },
    ]);
  };
  for (let start = 0; start < 5; start++) {
    if (below(3) === 0) rmSync(savedPath(b), { force: true });
    if (start === 3) b = { ...b, registry: next };
    // A second process is open over the same files all along, and now and then it is the one that acts.
    yield* process(b, Effect.gen(function* () {
      yield* at(day);
      for (let step = 0; step < 14; step++) {
        const what = below(12);
        if (what === 0) { day += pick([1, 12, 31]); yield* at(day); }
        else if (what === 1) yield* say({ by: "ada", on: `erasure/${pick(["priya", "omar"])}`, event: "erase" });
        const held = (yield* (yield* Timeline).lines).filter((l) => l.outcome._tag === "held").map((l) => l.seq);
        yield* below(4) === 0 ? process(b, at(day).pipe(Effect.andThen(say(ask(held))), Effect.provide(TestClock.layer()))) : say(ask(held));
        yield* same;
      }
    }));
  }
  return snapshotOf(yield* process(b, at(day).pipe(Effect.andThen(same)))).head.seq;
});

const SEEDS = Number(globalThis.process.env["SEEDS"] ?? 12), FROM = Number(globalThis.process.env["FROM"] ?? 1);
for (let seed = FROM; seed < FROM + SEEDS; seed++) test(`after every step, a read from the last fold is a replay from the first line: history ${seed}`, async () => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-saved-"));
  try { assert.ok(await Effect.runPromise(history(seed, dir).pipe(Effect.provide(TestClock.layer()), Effect.scoped) as Effect.Effect<number, unknown>) > 0); }
  finally { rmSync(dir, { recursive: true }); }
});

test("an act sent again gets a receipt that holds, right after a look and beside another business's saved state", async () => {
  const dirs = [0, 1].map(() => mkdtempSync(join(tmpdir(), "kernel-saved-"))), [a, b] = dirs.map((dir): Business => ({ dir, keys: join(dir, "keys"), source: "acme", registry, world: outside(), every: 1 })) as [Business, Business];
  const mine = envelope({ by: "ada", on: "plan/1", event: "write", set: { title: "mine" } }, () => 0, "acme"), theirs = envelope({ by: "ada", on: "plan/1", event: "write", set: { title: "theirs" } }, () => 0, "acme");
  const holds = Effect.gen(function* () {
    const again = yield* admit(mine), lines = (yield* (yield* Timeline).read(0)).slice(0, again.seq);
    // A receipt over another tree agrees with itself, so its root is held to this timeline's own.
    return provesKept(mine, again, yield* receiptKey) && again.receipt.signed.checkpoint.root === checkpointOf("acme", lines).root;
  });
  await Effect.runPromise(Effect.gen(function* () {
    // The first line's state is written as the second lands, so a start holds the tree over one line and makes it two.
    for (const [x, e] of [[a, theirs], [b, mine]] as const) yield* process(x, say({ by: "ada", on: "plan/0", event: "write", set: { title: x === a ? "theirs" : "mine" } }).pipe(Effect.andThen(admit(e))));
    assert.deepEqual(yield* process(b, Effect.gen(function* () { yield* same; return [yield* holds, yield* checkSaved()]; })), [true, []]);
    copyFileSync(savedPath(a), savedPath(b));
    assert.equal(yield* process(b, holds), true);
    assert.equal(((yield* process(b, Effect.andThen(same, modelAt(yield* process(b, same), "2026-01-01T00:00:00.000Z" as Instant)))).own.get("plan/1" as NodeId)!.data as { title: string }).title, "mine");
  }).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>);
  for (const d of dirs) rmSync(d, { recursive: true });
});

test("a read of the lines as they once were is a replay of those, and the state kept stays the newest", async () => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-saved-"));
  await Effect.runPromise(process({ dir, keys: join(dir, "keys"), source: "acme", registry, world: outside(), every: 1 }, Effect.gen(function* () {
    yield* at(0);
    for (const [event, title] of [["write", "Spring"], ["agree", "Summer"], ["withdraw", "Autumn"]] as const) yield* say({ by: "ada", on: "plan/1", event, set: { title } });
    const all = yield* same, day = "2026-01-01T00:00:00.000Z" as Instant;
    for (const n of [1, 2]) assert.deepEqual(told(yield* modelThen(all.slice(0, n), day)), told(yield* replayed(all.slice(0, n), day)));
    assert.equal((yield* heldBy((yield* Host).saved!, markOf(all)))?.through, 3);
  })).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>);
  rmSync(dir, { recursive: true });
});

test("a day gone by reads as it did that day over sealed lines and a saved state that hold later ones, and the state kept stays the newest", async () => {
  const dir = mkdtempSync(join(tmpdir(), "kernel-saved-")), b: Business = { dir: join(dir, "lines"), keys: join(dir, "keys"), source: "acme", registry, world: outside(), block: 2, every: 1 };
  const reader = { actor: "ada", as: "act" } as const, day = (d: number) => new Date(Date.parse("2026-01-01T00:00:00.000Z") + d * 86_400_000).toISOString(), days = [0, 1, 2, 3, 31, 32];
  const told = (v: View) => ({ seq: v.seq, own: [...v.own], nodes: ["plan", "launch", "client"].flatMap(v.nodes).map((n) => ({ ...n, history: v.history(n.id) })), waiting: v.waiting });
  const asks: readonly Ask[] = [
    { by: "ada", on: "client/1", event: "note", set: { name: "priya", says: "moves house" } }, { by: "scout", on: "launch/1", event: "draft", set: { plan: "plan/1", goal: "goal/budget", cost: 1 } },
    { by: "ada", on: "plan/1", event: "write", set: { title: "Spring" } }, { by: "scout", on: "plan/1", event: "agree" }, { by: "ada", on: "client/1", event: "note", set: { says: "calls late" } }, { by: "ada", on: "plan/1", event: "withdraw" },
  ];
  const through = Effect.gen(function* () { return (yield* heldBy((yield* Host).saved!, markOf(yield* (yield* Timeline).lines)))?.through; });
  await Effect.runPromise(Effect.gen(function* () {
    const was: unknown[] = [];
    // The launch lapses on the thirtieth day after the first, with no line.
    for (const [i, a] of asks.entries()) was.push(yield* process(b, Effect.gen(function* () { yield* at(days[i]!); yield* admit(envelope(a, snapshotOf(yield* (yield* Timeline).lines).nodeSeq, "acme", undefined, day(days[i]!))); return told(yield* read(reader)); })));
    const then = process(b, Effect.gen(function* () {
      const reads = yield* Effect.forEach(days, (d) => Effect.map(read(reader, { known: day(d) }), told));
      assert.equal(yield* through, (yield* (yield* Timeline).lines).length);
      return reads;
    }));
    assert.ok(readdirSync(b.dir).filter((f) => f.endsWith(".segment")).length >= 2);
    assert.deepEqual(yield* then, was);
    // On the first day she moved house and nobody knew yet that the launch would lapse, whatever came later.
    const on = Effect.map(read(reader, { on: day(1) }), (v) => [v.node("client/1")?.data["says"], v.node("launch/1")?.s, v.node("plan/1")]);
    assert.deepEqual(yield* process(b, on), ["moves house", "draft", null]);
    yield* process(b, Effect.gen(function* () { yield* at(33); yield* say({ by: "ada", on: "erasure/priya", event: "erase" }); }));
    assert.doesNotMatch(JSON.stringify(yield* then), /moves house|calls late/u);
    assert.deepEqual(yield* process(b, on), [undefined, "draft", null]);
  }).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>);
  rmSync(dir, { recursive: true });
});

test("a state that text cannot hold as it was is folded again after a start, and the rest is not", async () => {
  let text: string | null = null;
  const keeps = { signs: signsFor({ source: "acme" }), keys: memoryKeyring(), store: { read: Effect.sync(() => text), write: (t: string) => Effect.sync(() => { text = t; }), drop: Effect.void } };
  const node = (data: unknown) => ({ state: { s: "open", data, causes: [] }, broken: false, machine: "table", owed: null, count: 1, last: [1, 0] as const, fired: [], about: null, wordless: false });
  const folded: Folded = { through: 1, head: "h", clock: "2026-01-01T00:00:00.000Z" as Instant, tree: { size: 1, peaks: ["aa"] }, sealed: [], nodes: new Map([["jar/plain" as NodeId, node({ n: 1 })], ["jar/date" as NodeId, node({ at: new Date(0) })]]) };
  const back = await Effect.runPromise(Effect.gen(function* () {
    const saved = savedIn({ ...keeps, every: 1 });
    yield* heldBy(saved, "one"); yield* hold(saved, "one", folded, []); yield* writeWhenDue(saved);
    return (yield* heldBy(savedIn(keeps), "one"))!;
  }));
  assert.deepEqual([...back.nodes].map(([id, n]) => [id, n.machine]), [["jar/plain", "table"], ["jar/date", "not kept"]]);
  assert.deepEqual(back.nodes.get("jar/plain" as NodeId), folded.nodes.get("jar/plain" as NodeId));
});
