/**
 * One registry per executable model, over the real products (EE-497, EE-498): a business that has not switched Daedalus
 * on has none of its kinds and none of its words, and one that has holds both, in the same process.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { RUN } from "../packages/kernel/src/runs/run-key.ts";
import { RELATION } from "../packages/kernel/src/graph/relation.ts";
import { ERASURE } from "../packages/kernel/src/reads/erasure.ts";
import { KindRegistry } from "../packages/kernel/src/registry/kind-registry.ts";
import { REGISTERED, registryFor } from "../packages/naive/src/engine/kinds/index.ts";
import { DAEDALUS } from "../packages/daedalus/src/extension.ts";

const registry = (enabled: Parameters<typeof registryFor>[0]) => KindRegistry.pipe(Effect.provide(registryFor(enabled)));
const ours = DAEDALUS.kinds.map((k) => k.id);

test("a business with Daedalus off has Naive's kinds and the kernel's alone, and one with it on has both", () => {
  const off = Effect.runSync(registry([])), on = Effect.runSync(registry([DAEDALUS]));
  assert.ok(ours.length > 0);
  assert.deepEqual([...off.kinds.keys()].sort(), [...REGISTERED.keys(), ERASURE, RELATION, RUN].sort());
  assert.deepEqual(ours.filter((id) => off.kinds.has(id)), []);
  assert.deepEqual(ours.filter((id) => !on.kinds.has(id)), []);
  assert.equal(on.kinds.size, off.kinds.size + ours.length);
});

test("Daedalus's words come with it, so every line says which vocabulary it was written in", () => {
  const off = Effect.runSync(registry([])), on = Effect.runSync(registry([DAEDALUS]));
  const has = (r: typeof on) => r.vocabulary.words.some((w) => w.word === "daedalus:realizes");
  assert.deepEqual([has(off), has(on)], [false, true]);
  assert.notEqual(off.vocabulary.hash, on.vocabulary.hash);
});

test("a kind of Naive's keeps its table's version whichever products are on", () => {
  const off = Effect.runSync(registry([])), on = Effect.runSync(registry([DAEDALUS]));
  for (const [id, kind] of off.kinds) assert.equal(on.kinds.get(id)?.machine, kind.machine, id);
});

test("Daedalus without its words is refused, and the refusal names the kind and the word", () => {
  const { words: _words, ...wordless } = DAEDALUS;
  const out = Effect.runSync(Effect.flip(registry([wordless])));
  assert.ok(out._tag === "KindsRefused");
  assert.match(out.message, /daedalus:[\w-]+: what it reads uses the edge daedalus:\w+, which is not a word of its vocabulary/);
});
