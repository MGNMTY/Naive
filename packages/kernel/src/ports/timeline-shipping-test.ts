// The shipping host over node:sqlite, with storage outside it in a map, in a folder and in a stand-in for an R2 bucket. The
// same cases run inside a Durable Object with the local R2 of the Cloudflare runtime.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { Files, NodeFs } from "./fs.ts";
import { type Bucket, folderOutside, memoryOutside, r2Outside } from "./outside.ts";
import { nodeSql } from "./sql-node.ts";
import { DESIGN, reach } from "./store-box-model.ts";
import { outsideCases, shippingCases } from "./timeline-shipping-cases.ts";

const folder = (page?: number) => Layer.unwrap(Files.pipe(Effect.flatMap((fs) => fs.makeTempDirectory("outside-")), Effect.map((dir) => folderOutside(dir, page)))).pipe(Layer.provide(NodeFs));
/** A bucket that answers as Cloudflare documents, with an empty page before every other one, which R2 may give. */
const bucket = (): Bucket => {
  const held = new Map<string, string>([["another-box/lines/000000000001", "not ours"]]);
  return {
    put: async (key, value, { onlyIf }) => { assert.equal(onlyIf.get("if-none-match"), "*"); if (held.has(key)) return null; held.set(key, value); return { key }; },
    get: async (key) => { const value = held.get(key); return value === undefined ? null : { text: async () => value }; },
    list: async ({ prefix, startAfter = "", cursor, limit }) => {
      if (cursor === undefined) return { objects: [], truncated: true, cursor: startAfter };
      const keys = [...held.keys()].filter((k) => k.startsWith(prefix) && k > cursor).sort(), page = keys.slice(0, limit), last = page.at(-1);
      return { objects: page.map((key) => ({ key })), ...(keys.length > page.length && last !== undefined ? { truncated: true, cursor: last } : { truncated: false }) };
    },
  };
};

for (const [where, layer] of [["memory", (page?: number) => Layer.suspend(() => memoryOutside(new Map(), page))], ["a folder", folder], ["an R2 bucket", (page?: number) => Layer.suspend(() => r2Outside(bucket(), "boxes/1/", page))]] as const) {
  for (const [what, run] of outsideCases(layer)) test(`outside in ${where}: ${what}`, () => Effect.runPromise(run));
  // The host is walked beside its model once; over the other storages it runs each case once.
  for (const [what, run] of shippingCases(Layer.merge(nodeSql(":memory:"), layer(7)), where === "memory" ? 40 : 3)) test(`node:sqlite, outside in ${where}: ${what}`, () => Effect.runPromise(run));
}

test("the model beside which the host is walked is TLC's: the same 2,960 states, and the same shortest path to each broken rule", () => {
  assert.deepEqual(reach(DESIGN), { states: 2960, breaks: null });
  for (const [choice, rule, states] of [["sealFirst", "RetryIsAnswered", 6], ["wakeCheck", "OneHistory", 7], ["readShipped", "SeenIsKept", 7], ["fileFirst", "FileIsThere", 3]] as const)
    assert.deepEqual(reach({ ...DESIGN, [choice]: false }).breaks, { rules: [rule], states }, choice);
});
