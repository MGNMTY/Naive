// A timeline in a folder that goes wrong: a full disk, files that are not its own, and a segment the host signed over lines that do not follow.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { IoError } from "./errors.ts";
import { Files, nodeFs, NodeFs, type FilesShape } from "./fs.ts";
import { act } from "./timeline-contract.ts";
import { filesTimeline, segmentFile, segmentText } from "./timeline-files.ts";
import type { Signs } from "./timeline-proofs.ts";
import { Timeline } from "./timeline.ts";

const signs: Signs = { source: "test", key: generateKeyPairSync("ed25519").privateKey };
const onDisk = (what: string, body: (dir: string) => Effect.Effect<void, unknown, typeof Files.Identifier>) =>
  test(what, () => Effect.runPromise(Effect.flatMap(nodeFs.makeTempDirectory("timeline-"), (dir) => body(dir).pipe(Effect.ensuring(nodeFs.remove(dir).pipe(Effect.ignore)))).pipe(Effect.provide(NodeFs))));
const open = (dir: string) => Timeline.pipe(Effect.provide(filesTimeline(dir)));
/** The disk, with some of its calls answering otherwise. */
const faulty = (dir: string, change: Partial<FilesShape>) => Timeline.pipe(Effect.provide(filesTimeline(dir).pipe(Layer.provide(Layer.succeed(Files, { ...nodeFs, ...change })))));

onDisk("a line that cannot be written is told of and not tried for ever, and leaves nothing behind", (dir) => Effect.gen(function* () {
  const full = (path: string, op: string) => Effect.fail(new IoError({ path, op, cause: "no space left" }));
  for (const change of [{ writeText: (path: string) => full(path, "write") }, { link: (path: string) => full(path, "link") }]) {
    const failed = yield* Effect.flip((yield* faulty(dir, change)).append(act("a"), 0));
    assert.deepEqual([failed._tag, "op" in failed && failed.op], ["StoreFailed", "append"]);
  }
  assert.deepEqual(yield* (yield* Files).list(dir), []);
}));

onDisk("what else lies in the folder is nothing to the timeline", (dir) => Effect.gen(function* () {
  const fs = yield* Files;
  yield* (yield* open(dir)).append(act("a", { entryclass: "observation" }), 0);
  for (const name of [".DS_Store", "notes.txt", "9.json", "000000000009.json.bak", "x000000000009.json", "000000000009.tmp"]) yield* fs.writeText(join(dir, name), "x");
  const t = yield* open(dir);
  assert.equal((yield* t.read(0)).length, 1); yield* t.append(act("b", { entryclass: "observation" }), 1); assert.equal((yield* (yield* open(dir)).lines).length, 2);
  assert.equal((yield* fs.list(dir)).length, 8);
}));

onDisk("a segment the host signed over lines that do not follow is refused by whoever reads every line", (dir) => Effect.gen(function* () {
  const fs = yield* Files, process = Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 4 }))), t = yield* process;
  for (let i = 0; i < 6; i++) yield* t.append(act(`${i}`, { entryclass: "observation" }), i);
  const lines = yield* t.read(0), file = join(dir, segmentFile(4));
  yield* fs.writeText(file, segmentText(lines.slice(0, 4).map((l) => (l.seq === 3 ? { ...l, recordedAt: "2020-01-01T00:00:00.000Z" as typeof l.recordedAt } : l)), signs));
  const broken = yield* Effect.flip((yield* process).read(0));
  assert.deepEqual([broken._tag, "seq" in broken && broken.seq], ["ChainBroken", 3]);
}));
