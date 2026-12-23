// The key store over node:sqlite and a map in the shape of a Workers KV binding, and the encryption both layers of it share.
// The same cases run inside a Durable Object with the local KV of the Cloudflare runtime.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Context, Effect, Layer } from "effect";
import { Cipher, memoryCipher } from "./cipher.ts";
import { keysCases } from "./keys-cases.ts";
import { nodeSql } from "./sql-node.ts";
import { SqlStore } from "./sql.ts";

const empty = Effect.map(Layer.build(nodeSql(":memory:")), (built) => {
  const held = new Map<string, string>();
  return { store: Context.get(built, SqlStore), kv: { get: async (k: string) => held.get(k) ?? null, put: async (k: string, v: string) => { held.set(k, v); } } };
});
for (const [what, run] of keysCases(empty)) test(`keys, node:sqlite and a map: ${what}`, () => Effect.runPromise(run));

test("the encryption gives the bytes it gave before it moved to WebCrypto, so no stored line changes", () => Effect.runPromise(Effect.gen(function* () {
  const cipher = yield* Cipher, content = Buffer.from("one content");
  const sealed = [yield* cipher.seal("a", content, 0), yield* cipher.seal("a", content, 1)];
  assert.deepEqual(sealed.map((s) => Buffer.from(s).toString("hex")), [
    "75ab5128acf09d794d785f5afbb711ef9169133e651ab04573d87dbfee42ce99e0fe7f4cae3250",
    "c5d752a2091ce1be13e2744c0f215c16593463f16c00beba1aac67838e2aafd29117109d6a744b",
  ]);
  for (const s of sealed) assert.equal(Buffer.from((yield* cipher.open("a", s)) ?? []).toString("utf8"), "one content");
  const bent = Uint8Array.from(sealed[0]!, (b, i) => (i === 30 ? b ^ 1 : b));
  assert.deepEqual([yield* cipher.open("a", bent), yield* cipher.open("a", new Uint8Array(5)), yield* cipher.open("b", sealed[0]!)], [null, null, null]);
}).pipe(Effect.provide(memoryCipher(new Map([["a", new Uint8Array(32).fill(7)], ["b", new Uint8Array(32)]]))))));
