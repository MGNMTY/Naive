import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash, generateKeyPairSync, createPublicKey } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { Files, MemoryFs, NodeFs } from "./fs.ts";
import { act, timelineContract } from "./timeline-contract.ts";
import { filesTimeline, lineFile, segmentFile } from "./timeline-files.ts";
import { signText, type Signs } from "./timeline-proofs.ts";
import { hashOf, type Line, Timeline } from "./timeline.ts";

/** A timeline over a new folder that already holds these lines, as a restored host's does. */
const overNewFolder = (from: readonly Line[] = []) => Layer.unwrap(Effect.gen(function* () {
  const fs = yield* Files, dir = yield* fs.makeTempDirectory("timeline-");
  for (const l of from) yield* fs.writeText(join(dir, lineFile(l.seq)), JSON.stringify(l));
  return filesTimeline(dir);
}));

for (const [store, files] of [["files on disk", NodeFs], ["files in memory", MemoryFs()]] as const)
  for (const [what, run] of timelineContract((from) => overNewFolder(from).pipe(Layer.provide(files)))) test(`${store}: ${what}`, () => Effect.runPromise(run));

const newKey = () => generateKeyPairSync("ed25519").privateKey, signs: Signs = { source: "test", key: newKey() };
const onDisk = (what: string, body: (dir: string) => Effect.Effect<void, unknown, typeof Files.Identifier>) =>
  test(`files on disk: ${what}`, () => Effect.runPromise(Effect.gen(function* () {
    yield* body(yield* (yield* Files).makeTempDirectory("timeline-"));
  }).pipe(Effect.provide(NodeFs))));
/** A process of its own over the folder: it shares nothing with another but the files. */
const open = (dir: string) => Timeline.pipe(Effect.provide(filesTimeline(dir)));

onDisk("two processes on one folder: one lands per sequence, and each sees the other's lines", (dir) => Effect.gen(function* () {
  const a = yield* open(dir), b = yield* open(dir);
  for (let seq = 0; seq < 20; seq++) {
    const tried = yield* Effect.forEach([a, b], (t, i) => t.append(act(`${seq}/${i}`, { entryclass: "observation" }), seq).pipe(Effect.result), { concurrency: "unbounded" });
    assert.deepEqual(tried.map((r) => (r._tag === "Success" ? "landed" : r.failure._tag)).sort(), ["HeadMoved", "landed"]);
  }
  assert.deepEqual(yield* a.head, yield* b.head);
  assert.deepEqual((yield* a.read(0)).map((l) => l.seq), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual((yield* (yield* Files).list(dir)).length, 20);
}));

onDisk("of several things wrong with a long folder, the first is the one refused", (dir) => Effect.gen(function* () {
  const fs = yield* Files, t = yield* open(dir), file = (seq: number) => join(dir, lineFile(seq));
  for (let i = 0; i < 100; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  const first = Effect.fnUntraced(function* () { const e = yield* Effect.flip((yield* open(dir)).lines); return "seq" in e ? e.seq : e._tag; });
  const kept = yield* fs.readText(file(60));
  yield* fs.remove(file(90)); assert.equal(yield* first(), 90);
  yield* fs.writeText(file(60), kept.replace('"ada"', '"eve"')); assert.equal(yield* first(), 60);
  yield* fs.writeText(file(40), "{"); assert.equal(yield* first(), 40);
  yield* fs.remove(file(1)); assert.equal(yield* first(), 1);
}));

onDisk("whoever writes next, the lines each process keeps are the ones on disk", (dir) => Effect.gen(function* () {
  const all = [yield* open(dir), yield* open(dir), yield* open(dir)];
  for (let seq = 0, seed = 7; seq < 60; seq++) {
    seed = (seed * 48271) % 2147483647;
    yield* all[seed % 3]!.append(act(`${seq}`, { entryclass: "observation" }), seq);
    // One of them looks only now and then, so it has several lines to catch up on.
    const looks = seed % 5 ? all.slice(0, 2) : all, whole = yield* (yield* open(dir)).read(0);
    for (const t of looks) assert.deepEqual(yield* t.lines, whole);
  }
}));

onDisk("one act sent by two processes at once lands once, and both get its line", (dir) => Effect.gen(function* () {
  const both = yield* Effect.forEach([yield* open(dir), yield* open(dir)], (t) => t.append(act("a"), 0), { concurrency: "unbounded" });
  assert.deepEqual(both[0], both[1]);
  assert.equal((yield* (yield* open(dir)).read(0)).length, 1);
}));

onDisk("a writer that stops before its line has a name leaves nothing on the timeline", (dir) => Effect.gen(function* () {
  yield* (yield* Files).writeText(join(dir, ".left-behind"), "{");
  const t = yield* open(dir);
  yield* t.append(act("a"), 0);
  assert.equal((yield* (yield* open(dir)).read(0)).length, 1);
}));

onDisk("a line edited, cut short, given a field or removed on disk is refused where it happened", (dir) => Effect.gen(function* () {
  const fs = yield* Files, t = yield* open(dir), second = join(dir, lineFile(2));
  for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(act(id, { entryclass: "observation" }), i);
  const text = yield* fs.readText(second);
  const refusedAt = Effect.fnUntraced(function* () {
    for (const reader of [t, yield* open(dir)]) {
      const e = yield* Effect.flip(reader.read(0));
      assert.deepEqual([e._tag, "seq" in e && e.seq], ["ChainBroken", 2]);
    }
    const e = yield* Effect.flip((yield* open(dir)).append(act("d", { entryclass: "observation" }), 3));
    assert.equal(e._tag, "ChainBroken");
  });
  for (const bad of [text.replace('"ada"', '"eve"'), text.slice(0, 40), "", text.replace("{", '{"extra":1,')]) {
    yield* fs.writeText(second, bad);
    yield* refusedAt();
  }
  yield* fs.remove(second);
  yield* refusedAt();
  yield* fs.writeText(second, text);
  assert.equal((yield* t.read(0)).length, 3);
}));

onDisk("full blocks become segments, and every reader and writer goes on as before", (dir) => Effect.gen(function* () {
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 5 }))), all = [yield* small(), yield* small(), yield* small()];
  for (let seq = 0, seed = 3; seq < 43; seq++) {
    seed = (seed * 48271) % 2147483647;
    // The third writes and looks rarely, so blocks fill and are sealed while it is behind.
    const who = all[seed % 9 === 0 ? 2 : seed % 2]!, looks = seed % 9 === 0 ? all : all.slice(0, 2);
    const both = yield* Effect.forEach([who, all[0]!], (t, i) => t.append(act(`${seq}/${i}`, { entryclass: "observation" }), seq).pipe(Effect.result), { concurrency: "unbounded" });
    assert.deepEqual(both.map((x) => (x._tag === "Success" ? "landed" : x.failure._tag)).sort(), ["HeadMoved", "landed"]);
    const whole = yield* (yield* small()).read(0);
    assert.equal(whole.length, seq + 1);
    for (const t of looks) assert.deepEqual(yield* t.lines, whole);
  }
  yield* all[1]!.append(act("last", { entryclass: "observation" }), 43);
  assert.deepEqual(yield* fs.list(dir), [...[5, 10, 15, 20, 25, 30, 35, 40].map(segmentFile), ...[41, 42, 43, 44].map(lineFile)]);
}));

onDisk("a line put where a sealed one was, by a writer that was behind, is no line (models/sealed-lines, loosefirst)", (dir) => Effect.gen(function* () {
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 3 }))), t = yield* small(), behind = yield* small();
  for (let i = 0; i < 2; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  assert.equal((yield* behind.lines).length, 2);
  const second = (yield* t.read(0))[1]!;
  for (let i = 2; i < 5; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  const stray = { ...second, seq: 3, prev: second.hash, envelope: { ...second.envelope, id: "stray" } };
  yield* fs.writeText(join(dir, lineFile(3)), JSON.stringify({ ...stray, hash: hashOf(stray) }));
  for (const reader of [behind, yield* small()]) assert.deepEqual((yield* reader.lines).map((l) => l.envelope.id), ["0", "1", "2", "3", "4"]);
}));

onDisk("a segment edited, cut short or removed is refused at the first line it changes", (dir) => Effect.gen(function* () {
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 4 }))), t = yield* small(), file = join(dir, segmentFile(8));
  for (let i = 0; i < 10; i++) yield* t.append(act(`n${i}`, { entryclass: "observation" }), i);
  const text = yield* fs.readText(file);
  const first = Effect.fnUntraced(function* (whole: boolean) { const x = yield* small(), e = yield* Effect.flip(whole ? x.read(0) : x.lines); return "seq" in e ? e.seq : e._tag; });
  for (const [bad, seq] of [[text.replace('"n5"', '"x5"'), 6], [text.split("\n").slice(0, 4).join("\n") + "\n", 8], ["", 5], [null, 5]] as const) {
    yield* bad === null ? fs.remove(file) : fs.writeText(file, bad);
    assert.deepEqual([yield* first(false), yield* first(true)], [seq, seq]);
  }
  // Nor does it help to write the segment's hash again, or to sign it with another key, for another place or business.
  const body = text.slice(text.indexOf("\n") + 1), edited = body.replace('"n5"', '"x5"'), hash = createHash("sha256").update(edited).digest("hex");
  for (const bad of [`${hash} ${text.split("\n")[0]!.split(" ")[1]!}\n${edited}`, signText({ ...signs, key: newKey() }, "segment 8", edited)]) {
    yield* fs.writeText(file, bad);
    assert.deepEqual([yield* first(false), yield* first(true)], [6, 6]);
  }
  for (const bad of [signText({ ...signs, key: newKey() }, "segment 8", body), signText(signs, "segment 4", body), signText({ ...signs, source: "other" }, "segment 8", body), signText(null, "segment 8", body)]) {
    yield* fs.writeText(file, bad);
    assert.deepEqual([yield* first(false), yield* first(true)], [5, 5]);
  }
  yield* fs.writeText(file, yield* fs.readText(join(dir, segmentFile(4))));
  assert.deepEqual([yield* first(false), yield* first(true)], [5, 5]);
  yield* fs.writeText(file, text);
  assert.equal((yield* t.read(0)).length, 10);
  // A host with a new key names the one it had. One with no key believes no segment and checks every line.
  for (const by of [{ ...signs, key: newKey(), earlier: [createPublicKey(signs.key)] }, null]) assert.equal((yield* (yield* Timeline.pipe(Effect.provide(filesTimeline(dir, { signs: by, block: 4 })))).lines).length, 10);
}));

onDisk("a segment of another timeline is not this one's, though the same host signed it", (dir) => Effect.gen(function* () {
  const fs = yield* Files, other = yield* fs.makeTempDirectory("timeline-"), over = (d: string) => Timeline.pipe(Effect.provide(filesTimeline(d, { signs, block: 4 })));
  for (const [d, name] of [[dir, "mine"], [other, "theirs"]] as const) { const t = yield* over(d); for (let i = 0; i < 9; i++) yield* t.append(act(`${name}${i}`, { entryclass: "observation" }), i); }
  yield* fs.writeText(join(dir, segmentFile(8)), yield* fs.readText(join(other, segmentFile(8))));
  const e = yield* Effect.flip((yield* over(dir)).lines);
  assert.deepEqual(["seq" in e && e.seq], [5]);
}));

onDisk("a writer whose sequence is taken and sealed while it writes lands after, once (models/sealed-lines, nocheck)", (dir) => Effect.gen(function* () {
  const fs = yield* Files, fast = yield* Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 3 })));
  let raced = false;
  // Just before the slow writer's line gets its name, the fast one fills the block and seals it.
  const slowed = { ...fs, link: (from: string, to: string) => Effect.suspend(() => {
    if (raced || !to.endsWith(lineFile(1))) return fs.link(from, to);
    raced = true;
    return Effect.forEach([0, 1, 2, 3], (i) => fast.append(act(`fast${i}`, { entryclass: "observation" }), i), { discard: true }).pipe(Effect.orDie, Effect.andThen(fs.link(from, to)));
  }) };
  const slow = yield* Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 3 })), Effect.provideService(Files, slowed)), mine = act("slow", { entryclass: "observation" });
  assert.equal((yield* Effect.flip(slow.append(mine, 0)))._tag, "HeadMoved");
  assert.equal((yield* slow.append(mine, 4)).seq, 5);
  assert.deepEqual((yield* fast.read(0)).map((l) => l.envelope.id), ["fast0", "fast1", "fast2", "fast3", "slow"]);
  assert.deepEqual(yield* fs.list(dir), [segmentFile(3), lineFile(4), lineFile(5)]);
}));

onDisk("a writer that stops at any step of any append loses no line, and never leaves more than a block without a segment (models/sealed-lines, sealafter and clearfirst)", (_dir) => Effect.gen(function* () {
  const fs = yield* Files, block = 3;
  let ended = false;
  for (let stop = 1; !ended; stop++) {
    const dir = yield* fs.makeTempDirectory("timeline-");
    let steps = 0;
    const stops = <A, E>(does: Effect.Effect<A, E>) => Effect.suspend(() => (++steps === stop ? Effect.die("stopped") : does));
    const mortal = { ...fs, writeText: (p: string, t: string | Buffer) => stops(fs.writeText(p, t)), link: (a: string, b: string) => stops(fs.link(a, b)), remove: (p: string) => stops(fs.remove(p)) };
    const told: string[] = [];
    // One that stops is started again at once and stops at the same step, over and over, before one goes on to the end.
    for (let life = 0; life < 6; life++) {
      steps = 0;
      const t = yield* Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block })), Effect.provideService(Files, life < 5 ? mortal : fs)), had = (yield* t.lines).length;
      const all = Effect.forEach([0, 1, 2, 3, 4], (i) => t.append(act(`${life}/${i}`, { entryclass: "observation" }), had + i).pipe(Effect.map((l) => told.push(l.envelope.id))), { discard: true });
      const out = yield* Effect.exit(all);
      if (life === 0) ended = out._tag === "Success";
      const here = yield* fs.list(dir), sealed = here.filter((n) => n.endsWith(".segment")).map((n) => Number(n.slice(0, 12))).at(-1) ?? 0;
      assert.ok(here.filter((n) => n.endsWith(".json") && Number(n.slice(0, 12)) > sealed).length <= block, `stop ${stop}, life ${life}: ${here.join(" ")}`);
      const now = (yield* (yield* Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block })))).read(0)).map((l) => l.envelope.id);
      assert.deepEqual(told.filter((id) => !now.includes(id)), []);
      assert.equal(new Set(now).size, now.length);
      if (life === 5) assert.deepEqual(here.filter((n) => n.endsWith(".json") && Number(n.slice(0, 12)) <= sealed), []);
    }
  }
}));

onDisk("two acts at once in a process that has just started count each full block once, and no line goes", (dir) => Effect.gen(function* () {
  const fs = yield* Files, over = (block: number) => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block }))), first = yield* over(100);
  // Eight lines, and none has its segment yet, so both acts find the blocks to seal and the last two lines beside them.
  for (let i = 0; i < 8; i++) yield* first.append(act(`${i}`, { entryclass: "observation" }), i);
  const t = yield* over(3), both = yield* Effect.forEach(["a", "b"], (id) => t.append(act(id, { entryclass: "observation" }), 8).pipe(Effect.result), { concurrency: "unbounded" });
  assert.deepEqual(both.map((x) => (x._tag === "Success" ? "landed" : x.failure._tag)).sort(), ["HeadMoved", "landed"]);
  assert.deepEqual(yield* fs.list(dir), [...[3, 6].map(segmentFile), ...[7, 8, 9].map(lineFile)]);
  assert.equal((yield* (yield* over(3)).read(0)).length, 9);
  yield* t.append(act("c", { entryclass: "observation" }), 9);
  assert.deepEqual(yield* fs.list(dir), [...[3, 6, 9].map(segmentFile), lineFile(10)]);
}));

onDisk("a start reads no line file that a segment covers, and a store that keeps a segment wrong loses no line file", (dir) => Effect.gen(function* () {
  const fs = yield* Files, over = (files: typeof fs) => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 3 })), Effect.provideService(Files, files)), t = yield* over(fs);
  for (let i = 0; i < 3; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  const third = yield* fs.readText(join(dir, lineFile(3)));
  // The segment comes back short, so the line that would follow it is not placed and every line file stays.
  const forgets = { ...fs, readText: (p: string) => fs.readText(p).pipe(Effect.map((x) => (p.endsWith(".segment") ? x.slice(0, -1) : x))) };
  let missing = true;
  const slow = yield* over({ ...forgets, exists: (p) => (p.endsWith(".segment") ? Effect.succeed(false) : fs.exists(p)), readText: (p) => (p.endsWith(".segment") && missing ? Effect.andThen(Effect.sync(() => { missing = false; }), fs.readText(p)) : forgets.readText(p)) });
  const e = yield* Effect.flip(slow.append(act("3", { entryclass: "observation" }), 3));
  assert.deepEqual([e._tag, "op" in e && e.op, (yield* fs.list(dir)).filter((n) => n.endsWith(".json")).length], ["StoreFailed", "seal", 3]);
  yield* t.append(act("3", { entryclass: "observation" }), 3);
  yield* fs.writeText(join(dir, lineFile(3)), third);
  const read: string[] = [], watched = yield* over({ ...fs, readText: (p) => { read.push(p.slice(dir.length + 1)); return fs.readText(p); } });
  assert.equal((yield* watched.lines).length, 4);
  assert.deepEqual(read.filter((n) => [1, 2, 3].map(lineFile).includes(n)), []);
}));
