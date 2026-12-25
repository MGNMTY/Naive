/**
 * The vocabulary of one executable model (EE-498): whose word is whose, that no word means two things, that every line
 * reads with the words it was written with, and a word's life. The kernel's words are held to the table of the
 * vocabulary view. The bug paths of models/vocabulary-merge are the tests named noprefix and nostore.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Effect, Schema } from "effect";
import { KERNEL_WORDS } from "./kernel-words.ts";
import { merge, storeOnce, unknownWords, Vocabulary, wordsFor, type ProductWords } from "./vocabulary.ts";
import { admitWord, readWord, wordStep, type Word, type WordLife } from "./word.ts";

const cause = (word: string, means = "a cause"): Word => ({ group: "cause", word, means, life: { s: "active" } });
const edge = (word: string, raises: string): Word =>
  ({ group: "edge", word, means: "an edge", life: { s: "active" }, rule: { raises: [{ when: { stage: ["gone"] }, cause: raises, weight: "note" }], level_slack: null, link: "declared-only", acyclic: true } });
const naive: ProductWords = { product: "naive", words: [cause("naive:unowned"), edge("naive:accountable", "naive:unowned")] };
const daedalus: ProductWords = { product: "daedalus", words: [edge("daedalus:realizes", "stale")] };
const merged = (products: readonly ProductWords[], kernel = KERNEL_WORDS): Vocabulary => Effect.runSync(merge(kernel, products));
const refused = (products: readonly ProductWords[], kernel = KERNEL_WORDS) => Effect.runSync(Effect.flip(merge(kernel, products)));

test("the kernel's words are the ones the vocabulary view lists, group by group", () => {
  const view = readFileSync(new URL("../../../../docs/master/kernel/vocabulary/README.md", import.meta.url), "utf8");
  const listed = (row: string): readonly string[] => view.split("\n").find((l) => l.startsWith(`| ${row}`))!.split("|")[2]!.split(",").map((w) => w.trim());
  const of = (group: Word["group"]) => KERNEL_WORDS.filter((w) => w.group === group).map((w) => w.word);
  for (const [row, group] of [["Stages", "stage"], ["Standing and weights", "standing"], ["Refusal reasons", "refusal-reason"], ["Refusal rules", "refusal-rule"], ["Principals", "principal"], ["Causes", "cause"], ["Edge kinds", "edge"], ["System actors", "system"]] as const) {
    assert.deepEqual(of(group), listed(row), row);
  }
});

test("every word says what it means, and the merged vocabulary reads back through its schema", () => {
  assert.deepEqual(KERNEL_WORDS.filter((w) => w.means.trim() === ""), []);
  const v = merged([naive, daedalus]);
  assert.deepEqual(Schema.decodeUnknownSync(Vocabulary)(JSON.parse(JSON.stringify(v))), v);
});

test("a product's word under another's prefix, or under none, is refused (models/vocabulary-merge, noprefix)", () => {
  const refusal = refused([naive, { product: "daedalus", words: [cause("naive:held")] }]);
  assert.deepEqual({ ...refusal }, { ...refusal, _tag: "VocabularyClash", product: "daedalus", word: "naive:held", why: "prefix" });
  for (const word of ["held", "naive:", "naivety:held"]) assert.equal(refused([{ product: "naive", words: [cause(word)] }])._tag, "VocabularyClash", word);
  assert.equal(refused([], [...KERNEL_WORDS, cause("naive:held")])._tag, "VocabularyClash", "the kernel declares no product's word");
});

test("a word declared twice is refused, and one text may name a cause and an edge", () => {
  const twice = refused([{ product: "naive", words: [cause("naive:gap", "one thing"), cause("naive:gap", "another")] }]);
  assert.equal(twice._tag === "VocabularyClash" && twice.why, "twice");
  assert.equal(merged([{ product: "naive", words: [cause("naive:gap"), edge("naive:gap", "stale")] }]).words.length, KERNEL_WORDS.length + 2);
});

test("an edge raises only causes the vocabulary has, and a word gives way only to one it has", () => {
  assert.equal(refused([{ product: "daedalus", words: [edge("daedalus:uses", "naive:unowned")] }])._tag, "UnknownWord");
  assert.equal(merged([naive, { product: "daedalus", words: [edge("daedalus:uses", "naive:unowned")] }]).words.length, KERNEL_WORDS.length + 3);
  const old: Word = { ...cause("naive:undecided"), life: { s: "deprecated", successor: "undecided", since: 2 } };
  assert.equal(refused([{ product: "naive", words: [old] }])._tag, "UnknownWord");
  assert.equal(merged([{ product: "naive", words: [old] }], [...KERNEL_WORDS, cause("undecided")]).words.length, KERNEL_WORDS.length + 2);
});

test("the same products give the same hash in any order, and any change to a word gives another", () => {
  assert.equal(merged([naive, daedalus]).hash, merged([daedalus, { ...naive, words: [...naive.words].reverse() }], [...KERNEL_WORDS].reverse()).hash);
  assert.notEqual(merged([naive]).hash, merged([naive, daedalus]).hash);
  assert.notEqual(merged([naive]).hash, merged([{ ...naive, words: [cause("naive:unowned", "nobody answers for it"), naive.words[1]!] }]).hash);
});

test("a line reads with its own words after its product is disabled (models/vocabulary-merge, nostore)", () => {
  const then = merged([naive]), store = storeOnce(new Map(), then), now = merged([]);
  const use = { group: "cause", word: "naive:unowned", at: "line 7" } as const;
  assert.deepEqual(unknownWords(now, [use]), [use], "today's vocabulary has lost the word");
  assert.deepEqual(unknownWords(wordsFor(store, then.hash)!, [use]), []);
  assert.equal(wordsFor(store, now.hash), null);
  assert.equal(storeOnce(store, then), store, "storing twice is storing once");
});

test("a use is known by its group and its word together", () => {
  const v = merged([naive]);
  assert.deepEqual(unknownWords(v, [{ group: "system", word: "clock", at: "a" }, { group: "cause", word: "clock", at: "b" }]).map((u) => u.at), ["b"]);
});

test("a word's life: deprecated reads as its successor, retired is refused on a new line and still read on an old one", () => {
  const active: WordLife = { s: "active" };
  assert.deepEqual([admitWord(active), readWord("a", active)], ["admit", "a"]);
  const deprecated = wordStep(active, { kind: "deprecate", successor: "undecided", version: 2 })!;
  assert.deepEqual(deprecated, { s: "deprecated", successor: "undecided", since: 2 });
  assert.deepEqual([admitWord(deprecated), readWord("naive:undecided", deprecated)], ["admit-with-cause", "undecided"]);
  assert.equal(wordStep(deprecated, { kind: "deprecate", successor: "x", version: 3 }), null);
  const retired = wordStep(deprecated, { kind: "retire", version: 3 })!;
  assert.deepEqual([admitWord(retired), readWord("naive:undecided", retired)], ["refuse", "undecided"]);
  assert.equal(wordStep(retired, { kind: "retire", version: 4 }), null);
  assert.equal(readWord("old", wordStep(active, { kind: "retire", version: 2 })!), "old", "retired with no successor reads as itself");
});
