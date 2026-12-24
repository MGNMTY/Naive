// Acts that run at once in one process share what it knows of the folder, which two processes never do.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Effect } from "effect";
import { Files, NodeFs } from "./fs.ts";
import { act } from "./timeline-contract.ts";
import { filesTimeline } from "./timeline-files.ts";
import type { Signs } from "./timeline-proofs.ts";
import { Timeline, type Line } from "./timeline.ts";

const signs: Signs = { source: "test", key: generateKeyPairSync("ed25519").privateKey };
const open = (dir: string) => Timeline.pipe(Effect.provide(filesTimeline(dir, { signs, block: 3 })));

for (const [who, processes] of [["one process", 1], ["two processes", 2]] as const) for (const before of [2, 3, 5, 6]) {
  test(`${who}: acts that land at once, ${before} lines in, lose no line (models/sealed-lines, twice)`, () => Effect.runPromise(Effect.gen(function* () {
    const dir = yield* (yield* Files).makeTempDirectory("timeline-"), first = yield* open(dir);
    for (let i = 0; i < before; i++) yield* first.append(act(`${i}`, { entryclass: "observation" }), i);
    const all = [yield* open(dir), yield* open(dir)].slice(0, processes);
    /** Asks again over what landed first, as the door does. */
    const land = (t: (typeof all)[number], id: string): Effect.Effect<Line, unknown> => t.head.pipe(
      Effect.flatMap(({ seq }) => t.append(act(id, { entryclass: "observation" }), seq)), Effect.catchTag("HeadMoved", () => land(t, id)));
    const landed = yield* Effect.forEach(Array.from({ length: 12 }, (_, i) => i), (i) => land(all[i % all.length]!, `new${i}`), { concurrency: "unbounded" });
    // Read by a start that knows nothing, so only what is on disk counts.
    const kept = yield* (yield* open(dir)).read(0);
    assert.equal(kept.length, before + 12);
    for (const l of landed) assert.deepEqual(kept[l.seq - 1], l);
  }).pipe(Effect.provide(NodeFs))));
}
