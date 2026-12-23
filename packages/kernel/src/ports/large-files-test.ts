// A host's large files over node:sqlite, with storage outside in maps, in a folder and in a stand-in for an R2 bucket. The same
// cases run inside a Durable Object with the local R2 of the Cloudflare runtime.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { Files, NodeFs } from "./fs.ts";
import { largeFilesCases, outsideFilesCases } from "./large-files-cases.ts";
import { type FileBucket, folderOutsideFiles, memoryOutsideFiles, r2OutsideFiles } from "./outside-files.ts";
import { type Bucket, folderOutside, memoryOutside, r2Outside } from "./outside.ts";
import { nodeSql } from "./sql-node.ts";
import { act } from "./timeline-contract.ts";
import { filesTimeline } from "./timeline-files.ts";
import { memoryTimeline } from "./timeline-memory.ts";
import { FileMissing, Timeline } from "./timeline.ts";

const inFolder = <A, E>(layer: (dir: string) => Layer.Layer<A, E, typeof Files.Identifier>) =>
  Layer.unwrap(Files.pipe(Effect.flatMap((fs) => fs.makeTempDirectory("large-files-")), Effect.map(layer))).pipe(Layer.provide(NodeFs));
/** A bucket that answers as Cloudflare documents, over texts and bytes, beside another business's names. */
const bucket = () => {
  const held = new Map<string, Uint8Array>([["boxes/10/files/a", new Uint8Array()], ["boxes/1/file", new Uint8Array()]]);
  const taking = (key: string, value: Uint8Array, onlyIf: Headers) => { assert.equal(onlyIf.get("if-none-match"), "*"); return held.has(key) ? null : (held.set(key, new Uint8Array(value)), { key }); };
  const list: Bucket["list"] = async ({ prefix, startAfter = "", cursor = startAfter, limit }) => {
    const keys = [...held.keys()].filter((k) => k.startsWith(prefix) && k > cursor).sort(), page = keys.slice(0, limit), last = page.at(-1);
    return { objects: page.map((key) => ({ key })), ...(keys.length > page.length && last !== undefined ? { truncated: true, cursor: last } : { truncated: false }) };
  };
  const texts: Bucket = { list, put: async (key, value, { onlyIf }) => taking(key, new TextEncoder().encode(value), onlyIf), get: async (key) => { const b = held.get(key); return b ? { text: async () => new TextDecoder().decode(b) } : null; } };
  const files: FileBucket = { list, put: async (key, value, { onlyIf }) => taking(key, value, onlyIf), get: async (key) => { const b = held.get(key); return b ? { arrayBuffer: async () => new Uint8Array(b).buffer } : null; }, delete: async (key) => { held.delete(key); } };
  return { texts, files };
};

const outsides = {
  memory: (page?: number) => Layer.suspend(() => Layer.merge(memoryOutside(new Map(), page), memoryOutsideFiles(new Map(), page))),
  "a folder": (page?: number) => inFolder((dir) => Layer.merge(folderOutside(dir, page), folderOutsideFiles(dir, page))),
  "an R2 bucket": (page?: number) => Layer.suspend(() => { const b = bucket(); return Layer.merge(r2Outside(b.texts, "boxes/1/", page), r2OutsideFiles(b.files, "boxes/1/", page)); }),
};
for (const [where, layer] of Object.entries(outsides)) {
  for (const [what, run] of outsideFilesCases(layer)) test(`files in ${where}: ${what}`, () => Effect.runPromise(run));
  for (const [what, run] of largeFilesCases(Layer.merge(nodeSql(":memory:"), layer(2)), where === "memory" ? 60 : 3)) test(`node:sqlite, files in ${where}: ${what}`, () => Effect.runPromise(run));
}

for (const [where, layer] of [["memory", memoryTimeline()], ["a folder", inFolder((dir) => filesTimeline(dir))]] as const)
  test(`the timeline in ${where} holds no files, so it takes no line that names one`, () => Effect.runPromise(Effect.gen(function* () {
    const t = yield* Timeline;
    assert.deepEqual(yield* Effect.flip(t.append(act("a", { files: ["f"] }), 0)), new FileMissing({ file: "f" }));
    assert.equal((yield* t.head).seq, 0);
  }).pipe(Effect.provide(layer))));
