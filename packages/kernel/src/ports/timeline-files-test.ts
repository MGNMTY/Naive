import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { Files, MemoryFs, NodeFs } from "./fs.ts";
import { act, timelineContract } from "./timeline-contract.ts";
import { filesTimeline, lineFile, segmentFile } from "./timeline-files.ts";
import { hashOf, type Line, Timeline } from "./timeline.ts";

/** A timeline over a new folder that already holds these lines, as a restored host's does. */
const overNewFolder = (from: readonly Line[] = []) => Layer.unwrap(Effect.gen(function* () {
  const fs = yield* Files, dir = yield* fs.makeTempDirectory("timeline-");
  for (const l of from) yield* fs.writeText(join(dir, lineFile(l.seq)), JSON.stringify(l));
  return filesTimeline(dir);
}));

for (const [store, files] of [["files on disk", NodeFs], ["files in memory", MemoryFs()]] as const)
  for (const [what, run] of timelineContract((from) => overNewFolder(from).pipe(Layer.provide(files)))) test(`${store}: ${what}`, () => Effect.runPromise(run));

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
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, 5))), all = [yield* small(), yield* small(), yield* small()];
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

onDisk("a line put where a sealed one was, by a writer that was behind, is no line", (dir) => Effect.gen(function* () {
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, 3))), t = yield* small(), behind = yield* small();
  for (let i = 0; i < 2; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  assert.equal((yield* behind.lines).length, 2);
  const second = (yield* t.read(0))[1]!;
  for (let i = 2; i < 5; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  const stray = { ...second, seq: 3, prev: second.hash, envelope: { ...second.envelope, id: "stray" } };
  yield* fs.writeText(join(dir, lineFile(3)), JSON.stringify({ ...stray, hash: hashOf(stray) }));
  for (const reader of [behind, yield* small()]) assert.deepEqual((yield* reader.lines).map((l) => l.envelope.id), ["0", "1", "2", "3", "4"]);
}));

onDisk("a segment edited, cut short or removed is refused at the first line it changes", (dir) => Effect.gen(function* () {
  const fs = yield* Files, small = () => Timeline.pipe(Effect.provide(filesTimeline(dir, 4))), t = yield* small(), file = join(dir, segmentFile(8));
  for (let i = 0; i < 10; i++) yield* t.append(act(`n${i}`, { entryclass: "observation" }), i);
  const text = yield* fs.readText(file);
  const first = Effect.fnUntraced(function* (whole: boolean) { const x = yield* small(), e = yield* Effect.flip(whole ? x.read(0) : x.lines); return "seq" in e ? e.seq : e._tag; });
  for (const [bad, seq] of [[text.replace('"n5"', '"x5"'), 6], [text.split("\n").slice(0, 4).join("\n") + "\n", 8], ["", 5], [null, 5]] as const) {
    yield* bad === null ? fs.remove(file) : fs.writeText(file, bad);
    assert.deepEqual([yield* first(false), yield* first(true)], [seq, seq]);
  }
  // With its own hash written again a segment passes a start, and `read` still finds the line.
  const body = text.slice(65).replace('"n5"', '"x5"');
  yield* fs.writeText(file, `${createHash("sha256").update(body).digest("hex")}\n${body}`);
  assert.equal(yield* first(true), 6);
  yield* fs.writeText(file, text);
  assert.equal((yield* t.read(0)).length, 10);
}));

onDisk("a segment of another timeline is not this one's, though its own hash holds", (dir) => Effect.gen(function* () {
  const fs = yield* Files, other = yield* fs.makeTempDirectory("timeline-"), over = (d: string) => Timeline.pipe(Effect.provide(filesTimeline(d, 4)));
  for (const [d, name] of [[dir, "mine"], [other, "theirs"]] as const) { const t = yield* over(d); for (let i = 0; i < 9; i++) yield* t.append(act(`${name}${i}`, { entryclass: "observation" }), i); }
  yield* fs.writeText(join(dir, segmentFile(8)), yield* fs.readText(join(other, segmentFile(8))));
  const e = yield* Effect.flip((yield* over(dir)).lines);
  assert.deepEqual(["seq" in e && e.seq], [5]);
}));

onDisk("a writer whose sequence is taken and sealed while it writes lands after, once", (dir) => Effect.gen(function* () {
  const fs = yield* Files, fast = yield* Timeline.pipe(Effect.provide(filesTimeline(dir, 3)));
  let raced = false;
  // Just before the slow writer's line gets its name, the fast one fills the block and seals it.
  const slowed = { ...fs, link: (from: string, to: string) => Effect.suspend(() => {
    if (raced || !to.endsWith(lineFile(1))) return fs.link(from, to);
    raced = true;
    return Effect.forEach([0, 1, 2, 3], (i) => fast.append(act(`fast${i}`, { entryclass: "observation" }), i), { discard: true }).pipe(Effect.orDie, Effect.andThen(fs.link(from, to)));
  }) };
  const slow = yield* Timeline.pipe(Effect.provide(filesTimeline(dir, 3)), Effect.provideService(Files, slowed)), mine = act("slow", { entryclass: "observation" });
  assert.equal((yield* Effect.flip(slow.append(mine, 0)))._tag, "HeadMoved");
  assert.equal((yield* slow.append(mine, 4)).seq, 5);
  assert.deepEqual((yield* fast.read(0)).map((l) => l.envelope.id), ["fast0", "fast1", "fast2", "fast3", "slow"]);
  assert.deepEqual(yield* fs.list(dir), [segmentFile(3), lineFile(4), lineFile(5)]);
}));
