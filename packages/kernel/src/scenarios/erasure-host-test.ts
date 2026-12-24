// What a host does when somebody is erased, over real files: the tombstone, the ship, the key, the saved state and the
// pages, in that order, with the host stopped between each two and started again. Whoever then has every file the host
// wrote and every key it still holds finds none of their words. Models: box-erasure.

import assert from "node:assert/strict";
import { createSecretKey } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Clock, Deferred, Effect, Stream, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { look, watch, type Reader } from "../client/index.ts";
import { admit, checkSaved, Host, markOf, heldBy, modelThen } from "../door/index.ts";
import type { NodeId } from "../machine/machine.ts";
import { StoreFailed, Timeline } from "../ports/timeline.ts";
import type { Projection } from "../projections/projection.ts";
import { keptParts, unsealPart } from "../reads/index.ts";
import { at, envelope, lines, outside, pagesPath, process, quiet, savedPath, say, settle, type Business } from "./host.ts";
import { studio } from "./studio.ts";

const registry = await Effect.runPromise(studio), ada: Reader = { actor: "ada", as: "act" }, HERS = /moves house|calls late/u;
const clients: Projection = { name: "clients", reader: ada, show: (v) => Object.fromEntries(v.nodes("client").map((n) => [`${n.id.slice(7)}.txt`, String(n.data["says"] ?? "nothing")])) };
const on = (name: string, run: (b: Business) => Effect.Effect<void, unknown, Scope.Scope>) => test(name, async () => {
  const root = mkdtempSync(join(tmpdir(), "erasure-"));
  // Two lines to a segment and a text after each line, so an erasure always finds both.
  const b: Business = { dir: join(root, "lines"), keys: join(root, "keys"), source: "acme", registry, world: outside(), block: 2, every: 1, pages: [clients] };
  try { await Effect.runPromise(Effect.scoped(Effect.andThen(at(0), run(b))).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>); } finally { rmSync(root, { recursive: true }); }
});
const lands = (a: Parameters<typeof say>[0]) => Effect.map(say(a), (x) => { assert.deepEqual([x.is, x.why], ["moved", ""]); return x; });
const note = (id: string, name: string, says: string) => lands({ by: "ada", on: `client/${id}`, event: "note", set: { name, says } });
const erase = (who: string, by = "ada"): Parameters<typeof say>[0] => ({ by, on: `erasure/${who}`, event: "erase" });
/** Two clients, and the pages that say so. */
const known = Effect.gen(function* () { yield* note("1", "priya", "moves house"); yield* note("2", "omar", "likes tea"); yield* note("1", "priya", "calls late"); yield* quiet; });

const under = (dir: string): readonly string[] => (existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)) : []);
const keysLeft = (b: Business) => under(b.keys).filter((f) => f.endsWith(".key"));
/** What anybody finds who has every file of the host, with every key it still has tried on every sealed text in them. */
const found = (b: Business): string => {
  const left = keysLeft(b).map((f) => createSecretKey(Buffer.from(readFileSync(f, "utf8"), "base64")));
  const files = [...under(b.dir), ...under(b.keys)].map((f) => readFileSync(f, "utf8")), opens = (sealed: string) => left.flatMap((key) => { try { return [unsealPart(sealed, key).text]; } catch { return []; } });
  const kept = files.flatMap((text) => text.split("\n").flatMap((row) => { try { return keptParts((JSON.parse(row) as { envelope: { payload: string } }).envelope.payload).parts.flatMap((p) => ("sealed" in p ? [p.sealed] : [])); } catch { return [row]; } }));
  return [...files, ...kept.flatMap(opens)].join("\n");
};
const page = (b: Business, n: string) => readFileSync(join(pagesPath(b), "clients", `${n}.txt`), "utf8");
const isErased = (b: Business) => { assert.doesNotMatch(found(b), HERS); assert.match(found(b), /likes tea/u); assert.deepEqual([page(b, "1"), page(b, "2")], ["nothing", "likes tea"]); };

/** Every step of an erasure as its stores see it, and a host that stops for good right before one of them. */
const STEPS = ["ship", "destroy priya", "destroy saved-state#first", "drop the saved state", "sweep the pages", "write clients/1.txt"] as const;
const stepping = (b: Business, stopsAt: string | null = null) => {
  const did: string[] = [], step = <A, E>(name: string, is: Effect.Effect<A, E>): Effect.Effect<A, E> => Effect.suspend(() => { did.push(name); return name === stopsAt ? Effect.never : is; });
  const host: Business = { ...b, ship: () => step("ship", Effect.void), over: {
    keys: (k) => ({ ...k, destroy: (who) => step(`destroy ${who}`, k.destroy(who)) }),
    saved: (s) => ({ ...s, drop: step("drop the saved state", s.drop) }),
    pages: (p) => ({ ...p, sweep: step("sweep the pages", p.sweep), put: (name, path, text) => step(`write ${name}/${path}`, p.put(name, path, text)) }),
  } };
  // The pages' own watcher writes them too, as soon as the tombstone is on the timeline, which is soon enough and never too late.
  return { did, host, order: () => did.filter((d) => !d.startsWith("write")) };
};

on("an erasure is a tombstone, then the ship, the key, the saved state and the pages, and only then an answer (Erasure-rewrite.cfg of box-erasure)", (b) => Effect.gen(function* () {
  yield* process(b, known);
  assert.match(found(b), HERS);
  const { did, host, order } = stepping(b);
  yield* process(host, Effect.gen(function* () {
    yield* quiet; did.length = 0;
    const heard: string[] = [], e = envelope(erase("priya"), () => 0, "acme");
    const answer = yield* admit(e);
    assert.deepEqual([order(), answer.outcome._tag], [STEPS.slice(0, -1), "moved"]);
    isErased(b);
    yield* Effect.forkScoped(Stream.runForEach(watch(ada, (v) => v.nodes("client").map((n) => n.data)), (d) => Effect.sync(() => { heard.push(JSON.stringify(d)); })));
    yield* note("2", "omar", "likes coffee"); yield* note("2", "omar", "likes tea"); yield* quiet;
    assert.doesNotMatch(heard.join(), HERS);
    // The same act sent again is answered as it was, and nothing is done twice in one process.
    did.length = 0;
    assert.deepEqual([(yield* admit(e)).seq, did.filter((d) => d !== "ship")], [answer.seq, []]);
  }));
  assert.deepEqual(readdirSync(b.dir).filter((f) => f.endsWith(".segment")).length > 1, true);
  isErased(b);
}));

for (const stopsAt of STEPS) on(`a host that stops right before "${stopsAt}" answers nobody, and the next start finishes the erasure (Erasure-rewrite.cfg of box-erasure)`, (b) => Effect.gen(function* () {
  yield* process(b, known);
  const { did, host } = stepping(b);
  const stops = stepping(b, stopsAt);
  yield* process(stops.host, Effect.gen(function* () {
    yield* quiet;
    if (stopsAt === "ship") stops.did.length = 0;
    const asked = yield* Effect.forkScoped(say(erase("priya")));
    yield* quiet;
    assert.deepEqual([stops.did.includes(stopsAt), asked.pollUnsafe()], [true, undefined]);
    if (!stopsAt.startsWith("write")) assert.equal(stops.order().at(-1), stopsAt);
    // The tombstone is on the timeline, so nobody reads her meanwhile, whatever is left of the rest.
    assert.doesNotMatch(JSON.stringify([...(yield* look(ada)).own]), HERS);
  }));
  // What a process that died in the middle of a write leaves: her page, the state and her key, each under the name it is written by.
  writeFileSync(join(pagesPath(b), ".draft-1"), "moves house"); writeFileSync(`${savedPath(b)}.new`, "moves house");
  yield* process(host, Effect.gen(function* () { yield* settle(); isErased(b); assert.deepEqual(yield* checkSaved(), []); }));
  assert.deepEqual(did.filter((d) => d.startsWith("destroy")), ["destroy priya", "destroy saved-state#first"]);
  // Only his key and the key of the state saved since are left.
  yield* process(b, note("2", "omar", "likes tea"));
  assert.equal(keysLeft(b).length, 2);
  isErased(b);
}));

on("the state saved since an erasure is kept over the next starts, and one from before is read by nobody", (b) => Effect.gen(function* () {
  const old = join(b.keys, "..", "old-state");
  yield* process(b, known); copyFileSync(savedPath(b), old);
  yield* process(b, Effect.andThen(lands(erase("priya")), note("2", "omar", "likes tea")));
  const since = readFileSync(savedPath(b), "utf8"), through = Effect.gen(function* () { return (yield* heldBy((yield* Host).saved!, markOf(yield* (yield* Timeline).lines)))?.through ?? null; });
  yield* process(b, Effect.gen(function* () { yield* settle(); assert.equal(yield* through, 5); }));
  assert.equal(readFileSync(savedPath(b), "utf8"), since);
  copyFileSync(old, savedPath(b));
  assert.doesNotMatch(found(b), HERS);
  yield* process(b, Effect.gen(function* () { assert.equal(yield* through, null); assert.doesNotMatch(JSON.stringify([...(yield* look(ada)).own]), HERS); }));
}));

on("a process that was slow to save the state it read before an erasure saves nothing anybody can read", (b) => Effect.gen(function* () {
  const gate = yield* Deferred.make<void>(), reached = yield* Deferred.make<void>();
  yield* process(b, known);
  let late: string | null = null;
  const slow: Business = { ...b, pages: [], over: { saved: (s) => ({ ...s, write: Effect.fnUntraced(function* (text) { yield* Deferred.succeed(reached, undefined); yield* Deferred.await(gate); yield* s.write(text); late = readFileSync(savedPath(b), "utf8") + found(b); }) }) } };
  const acts = yield* Effect.forkScoped(process(slow, note("2", "omar", "likes tea")));
  yield* Deferred.await(reached);
  yield* process(b, lands(erase("priya")));
  assert.equal(existsSync(savedPath(b)), false);
  yield* Deferred.succeed(gate, undefined); yield* quiet;
  assert.notEqual(acts.pollUnsafe(), undefined);
  assert.match(late ?? "", /likes tea/u);
  assert.doesNotMatch(late ?? "", HERS);
  // And it goes when that process next looks at what it owes.
  assert.equal(existsSync(savedPath(b)), false);
}));

on("a page that was being written when somebody was erased is right before the answer, and stays so", (b) => Effect.gen(function* () {
  const gate = yield* Deferred.make<void>(), reached = yield* Deferred.make<void>(), after: string[] = [];
  let answered = false;
  const slow: Business = { ...b, over: { pages: (p) => ({ ...p, put: Effect.fnUntraced(function* (name, path, text) {
    if (text === "calls late") { yield* Deferred.succeed(reached, undefined); yield* Deferred.await(gate); }
    if (answered) after.push(String(text));
    yield* p.put(name, path, text);
  }) }) } };
  yield* process(slow, Effect.gen(function* () {
    yield* note("1", "priya", "moves house"); yield* note("2", "omar", "likes tea"); yield* quiet; yield* note("1", "priya", "calls late"); yield* Deferred.await(reached);
    const asked = yield* Effect.forkScoped(Effect.tap(say(erase("priya")), () => Effect.sync(() => { answered = true; isErased(b); })));
    yield* quiet;
    assert.equal(asked.pollUnsafe(), undefined);
    yield* Deferred.succeed(gate, undefined); yield* quiet;
    assert.deepEqual([answered, after], [true, []]);
  }));
  isErased(b);
}));

for (const which of ["the key store", "the page store"] as const) on(`while ${which} is down an erasure has no answer, holds up no other work, and is asked for again within a minute`, (b) => Effect.gen(function* () {
  yield* process(b, known);
  let down = true;
  const alarms: (string | null)[] = [], ask = <A, E>(is: Effect.Effect<A, E>) => Effect.suspend((): Effect.Effect<A, E | StoreFailed> => (down ? Effect.fail(new StoreFailed({ op: "ask", cause: "down" })) : is));
  const host: Business = { ...b, over: { alarm: (due) => { alarms.push(due); }, ...(which === "the key store" ? { keys: (k) => ({ ...k, destroy: (who) => ask(k.destroy(who)) }) } : { pages: (p) => ({ ...p, put: (...a) => ask(p.put(...a)) }) }) } };
  yield* process(host, Effect.gen(function* () {
    const e = envelope(erase("priya"), () => 0, "acme");
    assert.equal((yield* Effect.flip(admit(e)))._tag, "StoreFailed");
    assert.equal((yield* say(erase("priya"))).why.split(":")[0], "no-row");
    assert.doesNotMatch(JSON.stringify([...(yield* look(ada)).own]), HERS);
    yield* lands({ by: "ada", on: "plan/1", event: "write" });
    assert.equal(alarms.at(-1), new Date((yield* Clock.currentTimeMillis) + 60_000).toISOString());
    assert.match(which === "the key store" ? found(b) : page(b, "1"), HERS);
    down = false;
    yield* settle();
    isErased(b);
    assert.deepEqual([alarms.at(-1), (yield* admit(e)).outcome._tag], [null, "moved"]);
  }));
}));
on("an erasure whose caller got no answer is finished without them", (b) => Effect.gen(function* () {
  yield* process(b, known);
  const alarms: (string | null)[] = [], host: Business = { ...b, over: { alarm: (due) => { alarms.push(due); }, keys: (k) => ({ ...k, destroy: () => Effect.fail(new StoreFailed({ op: "destroy a key", cause: "down" })) }) } };
  yield* process(host, Effect.gen(function* () { assert.equal((yield* say(erase("priya"))).is, "StoreFailed"); }));
  assert.equal(alarms.length, 1);
  assert.notEqual(alarms[0], null);
}));

on("a key store that still gives a key it was told to destroy gives nobody back, in no read and no act", (b) => Effect.gen(function* () {
  yield* process(b, known);
  const had = new Map<string, unknown>(), lags: Business = { ...b, over: { keys: (k) => ({ ...k,
    keyOf: (who) => Effect.map(k.keyOf(who), (key) => { if (key !== "destroyed" && key !== null) had.set(who, key); return (had.get(who) ?? key) as typeof key; }),
    make: (who) => Effect.map(k.make(who), (key) => (had.get(who) ?? key) as typeof key) }) } };
  yield* process(lags, Effect.gen(function* () {
    yield* look(ada); yield* lands(erase("priya"));
    assert.ok(had.has("priya"));
    const all = yield* lines, then = yield* modelThen(all.slice(0, 3), "2026-01-01T00:00:00.000Z" as never);
    assert.doesNotMatch(JSON.stringify([[...(yield* look(ada)).own], [...then.own]]), HERS);
    assert.match((yield* say({ by: "ada", on: "client/3", event: "note", set: { name: "priya", says: "calls late" } })).why, /^erased/u);
  }));
  isErased(b);
}));

on("a key that cannot be read now fails an act about somebody already known, with no line and no second key, and the act lands once it can", (b) => Effect.gen(function* () {
  yield* process(b, Effect.andThen(known, note("2", "omar", "likes tea")));
  const made: string[] = [], state = { is: "shows none" as "shows none" | "fails" | "back" }, before = keysLeft(b);
  const host: Business = { ...b, pages: [], over: { keys: (k) => ({ ...k, make: (who) => Effect.suspend(() => { if (!who.startsWith("saved-state#")) made.push(who); return k.make(who); }),
    keyOf: (who) => (who !== "priya" || state.is === "back" ? k.keyOf(who) : state.is === "fails" ? Effect.fail(new StoreFailed({ op: "read a key", cause: "down" })) : Effect.succeed(null)) }) } };
  // It starts from the saved state, so the act alone needs her key.
  yield* process(host, Effect.gen(function* () {
    const e = envelope({ by: "ada", on: "client/1", event: "note", set: { says: "moves house" } }, () => 2, "acme");
    const tags = yield* Effect.forEach(["shows none", "fails"] as const, (is) => Effect.map(Effect.flip(Effect.suspend(() => { state.is = is; return admit(e); })), (x) => x._tag));
    assert.deepEqual([tags, (yield* lines).length, made, keysLeft(b)], [["NotNow", "StoreFailed"], 4, [], before]);
    state.is = "back";
    assert.equal((yield* admit(e)).outcome._tag, "moved");
  }));
}));
on("the state is saved again with the first act after an erasure, and not a thousand lines later", (b) => process({ ...b, every: 3 }, Effect.gen(function* () {
  yield* known; yield* note("2", "omar", "likes tea");
  assert.equal(existsSync(savedPath(b)), true);
  yield* lands(erase("priya"));
  assert.equal(existsSync(savedPath(b)), false);
  yield* note("2", "omar", "likes tea");
  assert.equal(existsSync(savedPath(b)), true);
})));

on("two acts that bring in one person at once share one key, and both are read", (b) => Effect.gen(function* () {
  const both = yield* Deferred.make<void>();
  let asked = 0;
  // Neither lands before each has judged that she has no key yet.
  const host: Business = { ...b, over: { keys: (k) => ({ ...k, make: (who) => Effect.gen(function* () { if (who === "priya") { if (++asked === 2) yield* Deferred.succeed(both, undefined); yield* Deferred.await(both); } return yield* k.make(who); }) }) } };
  yield* Effect.all([process(host, note("1", "priya", "moves house")), process(host, note("2", "priya", "calls late"))], { concurrency: 2 });
  yield* process(b, Effect.gen(function* () {
    const v = yield* look(ada);
    assert.deepEqual([asked, ["1", "2"].map((n) => v.node(`client/${n}`)?.data["says"])], [2, ["moves house", "calls late"]]);
    yield* lands(erase("priya"));
  }));
  assert.doesNotMatch(found(b), HERS);
}));
on("a host that stops between her first key and her first line gives her that key again", (b) => Effect.gen(function* () {
  yield* process({ ...b, over: { keys: (k) => ({ ...k, make: (who) => Effect.andThen(k.make(who), Effect.never) }) } }, Effect.gen(function* () { yield* Effect.forkScoped(note("1", "priya", "moves house")); yield* quiet; }));
  const [first] = keysLeft(b), was = readFileSync(first!, "utf8");
  yield* process(b, Effect.gen(function* () { assert.equal((yield* lines).length, 0); yield* note("1", "priya", "moves house"); assert.equal((yield* look(ada)).node("client/1")?.data["says"], "moves house"); }));
  assert.equal(readFileSync(first!, "utf8"), was);
}));

on("an erasure of somebody the timeline knows nothing of is refused, unless they ask it themselves", (b) => process(b, Effect.gen(function* () {
  yield* known;
  const no = yield* say(erase("pria"));
  assert.deepEqual([no.is, no.why.split(":")[0], (yield* look(ada)).node("client/1" as NodeId)?.data["says"]], ["Refused", "unknown-person", "calls late"]);
  // Whom only a draft that waits is about, whoever only signed, and somebody nothing was ever written of who asks it.
  yield* say({ by: "scout", on: "client/3", event: "note", set: { name: "mei", says: "calls late" } });
  yield* lands({ by: "sync", on: "launch/none", event: "seen" }).pipe(Effect.ignoreCause);
  yield* lands(erase("mei")); yield* lands(erase("scout")); yield* lands(erase("ben", "ben"));
})));
on("a person no erasure could name is refused, so no words are kept that none reaches", (b) => process(b, Effect.gen(function* () {
  assert.match((yield* say({ by: "ada", on: "client/1", event: "note", set: { name: "saved-state#first", says: "calls late" } })).why, /^no-event/u);
})));
