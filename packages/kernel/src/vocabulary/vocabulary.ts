/**
 * The vocabulary of one executable model: the kernel's words and the words of each product it has enabled (EE-498).
 * Held to models/vocabulary-merge.
 *
 *   merge(KERNEL_WORDS, [{ product: "naive", words }])   Effect<Vocabulary, VocabularyClash | UnknownWord>
 *   unknownWords(vocabulary, uses)                       the uses the vocabulary has no word for
 *   storeOnce(store, vocabulary); wordsFor(store, hash)  every line reads with the words it was written with
 *
 * A product declares words only under its own prefix (`<product>:`), so no word can mean two things. A vocabulary is
 * stored once, by its hash, the first time a line carries that hash, so a line stays readable after its product is
 * disabled or its word retired.
 */
import { createHash } from "node:crypto";
import { Data, Effect, Schema } from "effect";
import { canonical } from "../ports/timeline.ts";
import { Word, type Group } from "./word.ts";

export interface ProductWords { readonly product: string; readonly words: readonly Word[] }
export const Vocabulary = Schema.Struct({ words: Schema.Array(Word), hash: Schema.String });
export type Vocabulary = typeof Vocabulary.Type;
/** One place that uses a word: a kind's row, an edge's rule, a line. */
export interface Use { readonly group: Group; readonly word: string; readonly at: string }

/** A word declared where it may not be, or declared twice. */
export class VocabularyClash extends Data.TaggedError("VocabularyClash")<{ readonly product: string; readonly word: string; readonly why: "prefix" | "twice" }> {}
/** A word used that the vocabulary does not have. */
export class UnknownWord extends Data.TaggedError("UnknownWord")<Use> {}

const KERNEL = "kernel";
const key = (w: { readonly group: Group; readonly word: string }): string => `${w.group} ${w.word}`;

/** The uses the vocabulary has no word for. Pure. */
export const unknownWords = (vocabulary: Pick<Vocabulary, "words">, uses: readonly Use[]): readonly Use[] => {
  const known = new Set(vocabulary.words.map(key));
  return uses.filter((u) => !known.has(key(u)));
};

/** What the words use of each other: the causes an edge raises, and the word a deprecated or retired one gives way to. */
const usesOf = (words: readonly Word[]): readonly Use[] => words.flatMap((w) => [
  ...(w.group === "edge" ? w.rule.raises.map((r): Use => ({ group: "cause", word: r.cause, at: `the edge ${w.word}` })) : []),
  ...(w.life.s !== "active" && w.life.successor !== null ? [{ group: w.group, word: w.life.successor, at: `the successor of ${w.word}` }] : []),
]);

/** One vocabulary from the kernel's words and each enabled product's. The same products give the same hash in any order. */
export const merge = Effect.fnUntraced(function* (kernel: readonly Word[], products: readonly ProductWords[]): Effect.fn.Return<Vocabulary, VocabularyClash | UnknownWord> {
  const seen = new Set<string>();
  for (const { product, words } of [{ product: KERNEL, words: kernel }, ...products]) {
    for (const w of words) {
      const own = product === KERNEL ? !w.word.includes(":") : w.word.startsWith(`${product}:`) && w.word.length > product.length + 1;
      if (!own) return yield* new VocabularyClash({ product, word: w.word, why: "prefix" });
      if (seen.has(key(w))) return yield* new VocabularyClash({ product, word: w.word, why: "twice" });
      seen.add(key(w));
    }
  }
  const words = [...kernel, ...products.flatMap((p) => p.words)].sort((a, b) => (key(a) < key(b) ? -1 : 1));
  const missing = unknownWords({ words }, usesOf(words))[0];
  if (missing) return yield* new UnknownWord(missing);
  return { words, hash: createHash("sha256").update(canonical(words)).digest("hex") };
});

/** Every vocabulary a line has carried, by hash. Storing twice is storing once. */
export const storeOnce = (store: ReadonlyMap<string, Vocabulary>, v: Vocabulary): ReadonlyMap<string, Vocabulary> =>
  store.has(v.hash) ? store : new Map(store).set(v.hash, v);

/** The words a line is read with: the vocabulary stored under its hash, never today's. */
export const wordsFor = (store: ReadonlyMap<string, Vocabulary>, lineHash: string): Vocabulary | null => store.get(lineHash) ?? null;
