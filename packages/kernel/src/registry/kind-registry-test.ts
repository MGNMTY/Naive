/** One registry per executable model (EE-497, EE-498), over the machine's own conformance kinds and two made-up products. */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { conformance } from "../machine/conformance.ts";
import { none } from "../machine/kind-aspects.ts";
import { nodeId, type DerivedKind, type EdgeKind, type KindId, type NodeId } from "../machine/machine.ts";
import { edgeWord, edgeWordsOf } from "../vocabulary/kernel-words.ts";
import { KindRegistry, type AnyKind, type Product } from "./kind-registry.ts";

const derived = (id: string, reads: string, after: readonly string[] = []): AnyKind =>
  ({ id: id as KindId, source: "edges", visibility: none("public-to-box"), states: { a: { stage: "open" } }, reads: [reads as EdgeKind], after: after as readonly KindId[], derive: () => ({ s: "a", data: null }) }) satisfies DerivedKind<"a", unknown> as AnyKind;
const shop: Product = { product: "shop", words: edgeWordsOf({ "shop:sells": edgeWord("the dependent is sold by the other node", []) }), kinds: [conformance as unknown as AnyKind, derived("shelf", "shop:sells")] };
const court: Product = { product: "court", words: edgeWordsOf({ "court:hears": edgeWord("the dependent is heard by the other node", []) }), kinds: [derived("hearing", "court:hears")] };

const built = (...products: readonly Product[]) => Effect.runSync(KindRegistry.pipe(Effect.provide(KindRegistry.layer(products))));
const refused = (...products: readonly Product[]) => Effect.runSync(KindRegistry.pipe(Effect.provide(KindRegistry.layer(products)), Effect.flip));

test("two executable models in one process each hold only the kinds and words of the products they enable, and the kernel's own", () => {
  const one = built(shop), two = built(court), both = built(shop, court);
  assert.deepEqual([...one.kinds.keys()], ["relation", "same", "run", "erasure", "conformance", "shelf"]);
  assert.deepEqual([...two.kinds.keys()], ["relation", "same", "run", "erasure", "hearing"]);
  assert.deepEqual([...both.kinds.keys()].sort(), ["conformance", "erasure", "hearing", "relation", "run", "same", "shelf"]);
  assert.equal(new Set([one.vocabulary.hash, two.vocabulary.hash, both.vocabulary.hash]).size, 3);
  assert.equal(built(court, shop).vocabulary.hash, both.vocabulary.hash, "the order of the products changes nothing");
  assert.equal(one.kinds.get(conformance.id)?.machine, both.kinds.get(conformance.id)?.machine, "a kind's table version is its own");
});

test("a kind that uses a word of a product the model does not enable is refused, with the kind, the place and the word", () => {
  const out = refused({ ...shop, kinds: [derived("shelf", "court:hears")] });
  assert.ok(out._tag === "KindsRefused");
  assert.deepEqual(out.problems, ["shelf: what it reads uses the edge court:hears, which is not a word of its vocabulary"]);
  assert.deepEqual([...built({ ...shop, kinds: [derived("shelf", "court:hears")] }, court).kinds.keys()], ["relation", "same", "run", "erasure", "shelf", "hearing"]);
});

test("a kind two products bring is refused, and a kind that breaks a rule of the machine is too, all named at once", () => {
  const out = refused(shop, { ...court, kinds: [conformance as unknown as AnyKind, derived("hearing", "court:hears", ["judge"])] });
  assert.ok(out._tag === "KindsRefused");
  assert.equal(out.problems.length, 2);
  assert.match(out.message, /court brings the kind conformance, which is registered already/);
  assert.match(out.message, /hearing: it runs after judge, which is not registered/);
});

test("a product whose word is not under its own name fails the vocabulary, before any kind is read", () => {
  assert.equal(refused({ ...shop, product: "store" })._tag, "VocabularyClash");
});

test("a registry reads the edges of its own kinds, and an active relation gives one in every model", () => {
  const id = (key: string): NodeId => nodeId("conformance" as KindId, key);
  const own = { s: "active", causes: [], data: { observed: false, related: { edge: "requires", dependent: id("a"), on: id("b"), valid: null } } } as const;
  assert.deepEqual(built(shop).edgesOf(new Map([[nodeId("relation" as KindId, "1"), own]])).map((e) => [e.dependent, e.kind, e.on]), [["conformance/a", "requires", "conformance/b"]]);
});
