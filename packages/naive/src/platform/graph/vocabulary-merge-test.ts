import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeVocabulary, storeOnce, wordsFor } from "./vocabulary-merge.ts";

const kernel = ["held", "stale", "contains"];

test("a product word outside the product's own prefix is a clash (models/vocabulary-merge, noprefix)", () => {
  const m = mergeVocabulary(kernel, [{ product: "naive", words: ["naive:held"] }, { product: "daedalus", words: ["naive:held"] }]);
  assert.deepEqual(m, { _tag: "VocabularyClash", product: "daedalus", word: "naive:held" });
});

test("the same products give the same hash, in any order", () => {
  const a = mergeVocabulary(kernel, [{ product: "naive", words: ["naive:held"] }, { product: "daedalus", words: ["daedalus:check"] }]);
  const b = mergeVocabulary([...kernel].reverse(), [{ product: "daedalus", words: ["daedalus:check"] }, { product: "naive", words: ["naive:held"] }]);
  assert.equal(a._tag === "Merged" && b._tag === "Merged" && a.hash === b.hash, true);
});

test("a line keeps its words after its product is disabled (models/vocabulary-merge, nostore)", () => {
  const both = mergeVocabulary(kernel, [{ product: "naive", words: ["naive:held"] }]);
  assert.equal(both._tag, "Merged");
  if (both._tag !== "Merged") return;
  const store = storeOnce(new Map(), both);
  const after = mergeVocabulary(kernel, []);
  assert.equal(after._tag === "Merged" && after.words.includes("naive:held"), false);
  assert.ok(wordsFor(store, both.hash)?.includes("naive:held"));
  assert.equal(storeOnce(store, both), store);
});
