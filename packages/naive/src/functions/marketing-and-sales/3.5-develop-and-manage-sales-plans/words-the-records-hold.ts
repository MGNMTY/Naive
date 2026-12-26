// Whether what the model wrote rests on what it was shown. It reads two things code can tell for certain: a number that
// stands in no record, which is a worked out total or a made up one, and a name that stands in no record. A name is a word
// with a capital that does not open a sentence, or that opens one and is followed by another. Pure.
//
// A name of one word that opens a sentence looks like any other word there, so it is not caught.

import { madeUpNumber } from "../what-a-text-says.ts";

const WORD = /[\p{L}\p{N}]+/gu;
const isCapital = (word: string | undefined): boolean => word !== undefined && /^\p{Lu}\p{Ll}/u.test(word);
const namesIn = (text: string): readonly string[] => text.split(/(?<=[.!?:;])\s+|\n+/).flatMap((sentence) => {
  const words = sentence.match(WORD) ?? [];
  return words.filter((w, n) => isCapital(w) && (n > 0 || isCapital(words[1])));
});

/** The first number or name in `text` that `shown` does not hold, in words, or null. */
export const notShown = (text: string, shown: unknown): string | null => {
  const words = new Set((JSON.stringify(shown).match(WORD) ?? []).map((w) => w.toLowerCase())), name = namesIn(text).find((w) => !words.has(w.toLowerCase()));
  return madeUpNumber(text, shown) ?? (name === undefined ? null : `"${text}" names ${name}, which stands in none of the records it was shown`);
};
