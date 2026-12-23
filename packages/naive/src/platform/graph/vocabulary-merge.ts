/**
 * The vocabulary of one executable model: the kernel's words plus the words of each product it enables. Design for
 * the kernel, not wired. Held to models/vocabulary-merge.
 *
 * A product may declare words only under its own prefix (`<product>:`), so no word can mean two things. A vocabulary
 * is stored once, keyed by its hash, the first time a line carries that hash, so replay reads every line with the
 * words it was written with, after a product is disabled or a word retired.
 */
export interface ProductWords { readonly product: string; readonly words: readonly string[] }
export type Merged = { readonly _tag: "Merged"; readonly words: readonly string[]; readonly hash: string } | { readonly _tag: "VocabularyClash"; readonly product: string; readonly word: string };

/** The hash is of the sorted words, so the same vocabulary always has the same hash. */
export const vocabularyHash = (words: readonly string[]): string => [...words].sort().join("\n");

export const mergeVocabulary = (kernel: readonly string[], products: readonly ProductWords[]): Merged => {
  for (const p of products) for (const w of p.words) if (!w.startsWith(`${p.product}:`)) return { _tag: "VocabularyClash", product: p.product, word: w };
  const words = [...new Set([...kernel, ...products.flatMap((p) => p.words)])].sort();
  return { _tag: "Merged", words, hash: vocabularyHash(words) };
};

/** The store of every vocabulary a line has carried. Storing twice is storing once. */
export const storeOnce = (store: ReadonlyMap<string, readonly string[]>, v: { readonly words: readonly string[]; readonly hash: string }): ReadonlyMap<string, readonly string[]> =>
  store.has(v.hash) ? store : new Map(store).set(v.hash, v.words);

/** The words a line is read with: the vocabulary stored under its hash, never today's. */
export const wordsFor = (store: ReadonlyMap<string, readonly string[]>, lineHash: string): readonly string[] | null => store.get(lineHash) ?? null;
