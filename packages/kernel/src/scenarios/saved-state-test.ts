// A read that starts from the last fold gives what a replay from the first line gives, after every step of made-up
// histories: acts, refusals, drafts answered, deadlines that pass, a person's data erased, a new release with another
// table, a start with the saved state or without it, and two processes that take turns. Each history is named by its
// seed, so one that fails can be run again alone.

import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Clock, Effect } from "effect";
import { TestClock } from "effect/testing";
import { admit, checkSaved, heldBy, hold, modelAt, receiptKey, savedIn, writeWhenDue } from "../door/index.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { provesKept } from "../client/kept.ts";
import { memoryKeyring } from "../ports/keyring.ts";
import { checkpointOf } from "../ports/timeline-proofs.ts";
import { snapshotOf, Timeline } from "../ports/timeline.ts";
import type { Folded, Read } from "../reads/index.ts";
import { at, envelope, outside, process, replayed, savedPath, say, signsFor, type Ask, type Business } from "./host.ts";
import { studio, studioNext } from "./studio.ts";

const registry = await Effect.runPromise(studio), next = await Effect.runPromise(studioNext);
const told = (w: Read) => ({ own: [...w.own], people: [...w.people], wordless: [...w.wordless], broken: w.broken, fired: w.fired.map((f) => ({ ...f, after: f.after.seq })) });
/** Both reads of the timeline as it stands now. */
const same = Effect.gen(function* () {
  const lines = yield* (yield* Timeline).lines, on = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  // An effect that is still running may land a line between the two reads.
  assert.deepEqual(lines, (yield* (yield* Timeline).read(0)).slice(0, lines.length));
  assert.deepEqual(told(yield* modelAt(lines, on)), told(yield* replayed(lines, on)));
  return lines;
});

const history = Effect.fnUntraced(function* (seed: number, dir: string, keys: string) {
  let r = seed * 7919 + 1, day = 0;
  const below = (n: number): number => { r = (r * 48271) % 2147483647; return r % n; };
  const pick = <A,>(of: readonly A[]): A => of[below(of.length)]!;
  const world = outside(), base = { dir, keys, source: "acme", world, block: 4 + below(8), every: 1 + below(6) };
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
      { by: "ada", on: `client/${i}`, event: "note", set: { name: pick(["zora", "priya", "ann"]), says: pick(["moved", "called"]) } },
      { by: "ada", on: `client/${i}`, event: "note", set: { says: pick(["moved", "called"]) } },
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
        else if (what === 1) yield* say({ by: "ada", on: `erasure/${pick(["zora", "priya", "ann"])}`, event: "erase" });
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
  const [dir, keys] = [0, 1].map(() => mkdtempSync(join(tmpdir(), "kernel-saved-"))) as [string, string];
  try { assert.ok(await Effect.runPromise(history(seed, dir, keys).pipe(Effect.provide(TestClock.layer()), Effect.scoped) as Effect.Effect<number, unknown>) > 0); }
  finally { for (const d of [dir, keys]) rmSync(d, { recursive: true }); }
});

test("an act sent again gets a receipt that holds, right after a look and beside another business's saved state", async () => {
  const dirs = [0, 1, 2].map(() => mkdtempSync(join(tmpdir(), "kernel-saved-"))), [a, b] = dirs.slice(0, 2).map((dir): Business => ({ dir, keys: dirs[2]!, source: "acme", registry, world: outside(), every: 1 })) as [Business, Business];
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

test("a state that text cannot hold as it was, or of somebody erased since, is folded again after a start, and the rest is not", async () => {
  let text: string | null = null;
  const signs = signsFor({ source: "acme" });
  const keys = memoryKeyring(), store = { read: Effect.sync(() => text), write: (t: string) => Effect.sync(() => { text = t; }) };
  const node = (data: unknown, holds: readonly string[] = []) => ({ whose: holds.at(-1) ?? null, holds, wordless: false, state: { s: "open", data, causes: [] }, broken: false, machine: "table", owed: null, count: 1, last: [1, 0] as const, fired: [] });
  const folded: Folded = { through: 1, head: "h", clock: "2026-01-01T00:00:00.000Z" as Instant, tree: { size: 1, peaks: ["aa"] }, nodes: new Map([["jar/plain" as NodeId, node({ n: 1 })], ["jar/date" as NodeId, node({ at: new Date(0) })], ["jar/ann" as NodeId, node({ says: "moved" }, ["ann"])], ["jar/ben" as NodeId, node({ says: "called" }, ["ben"])], ["jar/two" as NodeId, node({ says: "left" }, ["ann", "ben"])]]) };
  const back = await Effect.runPromise(Effect.gen(function* () {
    const saved = savedIn(store, signs, 1);
    yield* heldBy(saved, keys); yield* hold(saved, folded, []); yield* writeWhenDue(saved, keys);
    yield* keys.destroy("ben");
    return (yield* heldBy(savedIn(store, signs), keys))!;
  }));
  assert.deepEqual([...back.nodes].map(([id, n]) => [id, n.machine]), [["jar/plain", "table"], ["jar/date", "not kept"], ["jar/ann", "table"], ["jar/ben", "not kept"], ["jar/two", "not kept"]]);
  for (const id of ["jar/plain", "jar/ann"] as NodeId[]) assert.deepEqual(back.nodes.get(id), folded.nodes.get(id));
  assert.doesNotMatch(text!, /moved|called|left/);
});
