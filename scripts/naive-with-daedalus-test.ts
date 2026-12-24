/**
 * Naive's kinds and Daedalus's in one executable model, over the real products (EE-497, EE-498): together they break no
 * rule of the machine, and Daedalus's kinds need Daedalus's words.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { describe, kindProblems, type KindId, type RegisteredKind } from "../packages/kernel/src/machine/machine.ts";
import { KERNEL_WORDS } from "../packages/kernel/src/vocabulary/kernel-words.ts";
import { merge } from "../packages/kernel/src/vocabulary/vocabulary.ts";
import { REGISTERED } from "../packages/naive/src/engine/kinds/index.ts";
import { NAIVE_WORDS } from "../packages/naive/src/platform/graph/naive-words.ts";
import { DAEDALUS } from "../packages/daedalus/src/extension.ts";

const vocabulary = (...more: Parameters<typeof merge>[1]) => Effect.runSync(merge(KERNEL_WORDS, [NAIVE_WORDS, ...more]));
const off = vocabulary(), on = vocabulary({ product: DAEDALUS.id, words: DAEDALUS.words ?? [] });
const both: ReadonlyMap<KindId, RegisteredKind> = new Map([...REGISTERED, ...DAEDALUS.kinds.map((k) => [k.id, describe(k)] as const)]);

test("the kinds of both are in one model, none under a name the other has, and they break no rule", () => {
  assert.ok(DAEDALUS.kinds.length > 0);
  assert.equal(both.size, REGISTERED.size + DAEDALUS.kinds.length);
  assert.deepEqual(kindProblems(both, on.words), []);
});

test("Daedalus's words come with it, so the vocabulary says whether it is on", () => {
  const has = (v: typeof on) => v.words.some((w) => w.word === "daedalus:realizes");
  assert.deepEqual([has(off), has(on)], [false, true]);
  assert.notEqual(off.hash, on.hash);
});

test("Daedalus without its words is refused, and the refusal names the kind and the word", () => {
  assert.match(kindProblems(both, off.words).join("; "), /daedalus:[\w-]+: what it reads uses the edge daedalus:\w+, which is not a word of its vocabulary/);
});
