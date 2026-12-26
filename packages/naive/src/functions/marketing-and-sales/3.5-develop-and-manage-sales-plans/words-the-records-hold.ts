// Whether what the model wrote rests on what it was shown. It reads two things code can tell for certain: a number that
// stands in no record, which is a worked out total or a made up one, and a name that stands in no record. A name is a word
// with a capital that does not open a sentence, or that opens one and is followed by another. Pure.
//
// A name of one word that opens a sentence looks like any other word there, so it is not caught.

const NUMBER = /\d[\d.,:/-]*/g, WORD = /[\p{L}\p{N}]+/gu;
const numbersIn = (text: string): readonly string[] => (text.match(NUMBER) ?? []).map((n) => n.replace(/\D+$/, ""));
const isCapital = (word: string | undefined): boolean => word !== undefined && /^\p{Lu}\p{Ll}/u.test(word);
const namesIn = (text: string): readonly string[] => text.split(/(?<=[.!?:;])\s+|\n+/).flatMap((sentence) => {
  const words = sentence.match(WORD) ?? [];
  return words.filter((w, n) => isCapital(w) && (n > 0 || isCapital(words[1])));
});

/** The first name or number in `text` that `shown` does not hold, in words, or null. */
export const notShown = (text: string, shown: unknown): string | null => {
  const held = JSON.stringify(shown), numbers = new Set(numbersIn(held)), words = new Set((held.match(WORD) ?? []).map((w) => w.toLowerCase()));
  const number = numbersIn(text).find((n) => !numbers.has(n)), name = namesIn(text).find((w) => !words.has(w.toLowerCase()));
  return number !== undefined ? `"${text}" gives the number ${number}, which stands in none of the records it was shown` : name !== undefined ? `"${text}" names ${name}, which stands in none of the records it was shown` : null;
};
