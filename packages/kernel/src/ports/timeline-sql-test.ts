import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Fiber, Layer } from "effect";
import { sqliteStorage } from "./sqlite-node.ts";
import { act, timelineContract } from "./timeline-contract.ts";
import type { Signs } from "./timeline-proofs.ts";
import { sealText, sqlTimeline, type SqlStorage } from "./timeline-sql.ts";
import { ChainBroken, hashOf, type Line, StoreFailed, Timeline } from "./timeline.ts";

const signs: Signs = { source: "test", key: generateKeyPairSync("ed25519").privateKey }, note = (i: number) => act(`n${i}`, { entryclass: "observation" });
/** A database that holds these lines, as a restored host's does. */
const inMemory = (from: readonly Line[] = []) => Layer.unwrap(Effect.gen(function* () {
  const db = yield* sqliteStorage(":memory:");
  yield* Effect.scoped(Layer.build(sqlTimeline(db)));
  for (const l of from) db.sql.exec("INSERT INTO line (seq, body) VALUES (?, ?)", l.seq, JSON.stringify(l));
  return sqlTimeline(db);
}));
for (const [what, run] of timelineContract(inMemory)) test(`a database: ${what}`, () => Effect.runPromise(run));

/** One database, opened again and again as a host that sleeps and wakes does. */
const over = (what: string, body: (db: SqlStorage, open: (block?: number, s?: Signs | null) => Effect.Effect<typeof Timeline.Service, StoreFailed>) => Effect.Effect<void, unknown>) =>
  test(`a database: ${what}`, () => Effect.runPromise(Effect.scoped(Effect.gen(function* () {
    const db = yield* sqliteStorage(":memory:");
    yield* body(db, (block = 4, s = signs) => Timeline.pipe(Effect.provide(sqlTimeline(db, { signs: s, block }))));
  }))));
const rows = (db: SqlStorage, query: string) => db.sql.exec(query).toArray().map((r) => Object.values(r)[0]);
const land = (t: typeof Timeline.Service, from: number, to: number) => Effect.forEach(Array.from({ length: to - from }, (_, i) => from + i), (i) => t.append(note(i), i), { discard: true });

over("a block is signed as its last line lands, and a start after any number of lines reads what was written", (db, open) => Effect.gen(function* () {
  const t = yield* open();
  for (let n = 0; n < 13; n++) {
    yield* land(t, n, n + 1);
    assert.deepEqual(rows(db, "SELECT upto FROM seal"), [4, 8, 12].filter((x) => x <= n + 1));
    const again = yield* open();
    assert.deepEqual(yield* again.lines, yield* t.read(0)); assert.equal((yield* again.head).seq, n + 1);
  }
}));
over("a signed block is taken by its signature and is not hashed line by line, and the whole check still does", (db, open) => Effect.gen(function* () {
  yield* land(yield* open(), 0, 9);
  // A line whose own hash is wrong, in a block the host signed as it is: only the whole check looks at the line.
  const [body] = rows(db, "SELECT body FROM line WHERE seq = 2") as string[], line = JSON.parse(body!) as Line;
  db.sql.exec("UPDATE line SET body = ? WHERE seq = 2", JSON.stringify({ ...line, recordedAt: "2020-01-01T00:00:00.000Z" }));
  db.sql.exec("UPDATE seal SET body = ? WHERE upto = 4", sealText(rows(db, "SELECT body FROM line WHERE seq <= 4 ORDER BY seq") as string[], 4, signs));
  const t = yield* open();
  assert.equal((yield* t.lines).length, 9);
  assert.deepEqual(yield* Effect.flip(t.read(0)), new ChainBroken({ seq: 2 }));
}));
over("a line changed, taken out, cut short or put in another's place is refused where it is, in a signed block and after it", (db, open) => Effect.gen(function* () {
  yield* land(yield* open(), 0, 11);
  const start = Effect.flatMap(open(), (t) => Effect.flip(t.lines)), whole = Effect.flatMap(open(), (t) => Effect.flip(t.read(0)));
  for (const seq of [1, 3, 6, 9, 10]) {
    const [body] = rows(db, `SELECT body FROM line WHERE seq = ${seq}`) as string[], put = (text: string) => { db.sql.exec("UPDATE line SET body = ? WHERE seq = ?", text, seq); };
    const next = rows(db, `SELECT body FROM line WHERE seq = ${seq + 1}`)[0] as string;
    const line = JSON.parse(body!) as Line, other = { ...line, recordedAt: "2020-01-01T00:00:00.000Z" };
    for (const [bad, at] of [[body!.replace('"ada"', '"eve"'), seq], ["{", seq], [next, seq], [JSON.stringify({ ...line, more: 1 }), seq], [JSON.stringify({ ...other, hash: hashOf(other) }), seq + 1]] as const) {
      put(bad);
      assert.deepEqual([yield* start, yield* whole], [new ChainBroken({ seq: at }), new ChainBroken({ seq: at })], `line ${seq}`);
    }
    db.sql.exec("DELETE FROM line WHERE seq = ?", seq); assert.deepEqual([yield* start, yield* whole], [new ChainBroken({ seq }), new ChainBroken({ seq })]);
    db.sql.exec("INSERT INTO line (seq, body) VALUES (?, ?)", seq, body!);
    assert.equal((yield* (yield* open()).lines).length, 11);
  }
}));
over("lines all written again so that they follow, in a block the host signed, are refused", (db, open) => Effect.gen(function* () {
  const t = yield* open(); yield* land(t, 0, 5);
  let prev: string | null = null;
  for (const l of yield* t.read(0)) { const x: Line = { ...l, prev, recordedAt: "2020-01-01T00:00:00.000Z" }, line: Line = { ...x, hash: hashOf(x) }; prev = line.hash; db.sql.exec("UPDATE line SET body = ? WHERE seq = ?", JSON.stringify(line), l.seq); }
  assert.deepEqual(yield* Effect.flip((yield* open()).lines), new ChainBroken({ seq: 1 }));
}));
over("with no key nothing is signed and nothing signed is believed, and a host given its key later signs what is there", (db, open) => Effect.gen(function* () {
  yield* land(yield* open(4, null), 0, 9); assert.deepEqual(rows(db, "SELECT upto FROM seal"), []);
  yield* land(yield* open(), 9, 10); assert.deepEqual(rows(db, "SELECT upto FROM seal"), [4, 8]);
  assert.equal((yield* (yield* open(4, null)).lines).length, 10);
  const stranger: Signs = { ...signs, key: generateKeyPairSync("ed25519").privateKey };
  assert.deepEqual(yield* Effect.flip((yield* open(4, stranger)).lines), new ChainBroken({ seq: 1 }));
  assert.equal((yield* (yield* open(4, { ...stranger, earlier: [signs.key] })).lines).length, 10);
}));
over("a write that fails part way leaves nothing: no line, no signature and nothing remembered", (db, open) => Effect.gen(function* () {
  let fail = false;
  const shaky: SqlStorage = { ...db, sql: { exec: (q, ...b) => { if (fail && q.startsWith("INSERT INTO seal")) throw new Error("full"); return db.sql.exec(q, ...b); } } };
  const t = yield* Timeline.pipe(Effect.provide(sqlTimeline(shaky, { signs, block: 4 })));
  yield* land(t, 0, 3); fail = true;
  const e = yield* Effect.flip(t.append(note(3), 3));
  assert.ok(e instanceof StoreFailed && e.op === "append");
  assert.deepEqual([(yield* t.lines).length, rows(db, "SELECT count(*) FROM line")[0], (yield* t.head).seq], [3, 3, 3]);
  fail = false; yield* land(t, 3, 4);
  assert.deepEqual([yield* (yield* open()).lines, rows(db, "SELECT upto FROM seal")], [yield* t.lines, [4]]);
}));
over("whoever waits hears of a line this process lands, and at once of one that is there already", (_db, open) => Effect.gen(function* () {
  yield* land(yield* open(), 0, 2);
  const t = yield* open(); yield* t.past(1);
  const waits = yield* Effect.forkChild(t.past(2)); yield* Effect.yieldNow; assert.equal(waits.pollUnsafe(), undefined);
  yield* land(t, 2, 3); yield* Fiber.join(waits);
}));

test("two processes on one database file: one lands per sequence, and each sees the other's lines", () => Effect.runPromise(Effect.scoped(Effect.gen(function* () {
  const dir = yield* Effect.acquireRelease(Effect.sync(() => mkdtempSync(join(tmpdir(), "timeline-"))), (d) => Effect.sync(() => rmSync(d, { recursive: true })));
  const open = Effect.flatMap(sqliteStorage(join(dir, "t.sqlite")), (db) => Timeline.pipe(Effect.provide(sqlTimeline(db, { signs, block: 4 })))), a = yield* open, b = yield* open;
  for (let seq = 0; seq < 20; seq++) {
    const tried = yield* Effect.forEach([a, b], (t, i) => t.append(act(`${seq}/${i}`, { entryclass: "observation" }), seq).pipe(Effect.result), { concurrency: "unbounded" });
    assert.deepEqual(tried.map((r) => (r._tag === "Success" ? "landed" : r.failure._tag)).sort(), ["HeadMoved", "landed"]);
  }
  assert.deepEqual([yield* a.lines, (yield* a.head).seq], [yield* b.read(0), 20]);
}))));
