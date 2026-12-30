// Whether a text says what the records say, and whether it says a number they do not. Code never judges wording here: it
// looks for names, days, figures and quoted words. Everything is pure.

/** `12,000` is the number 12000, and a list such as `2026,100` stays two numbers. */
const joined = (s: string): string => s.replace(/(?<=(?<![\d.])\d{1,3}(?:,\d{3})*),(?=\d{3}(?!\d))/g, "");
const plain = (s: string): string => joined(s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().replace(/[.!?]+$/, ""));
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whether a figure or a day stands in a text by itself, and not as part of a longer one. `20kg` says 20. */
const stands = (text: string, figure: string): boolean => new RegExp(`(?<![\\d.-])${escaped(figure)}(?![\\d-]|\\.\\d)`).test(text);

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/** A day as a person may write it: 2026-05-09, 9 May or May 9. */
const waysToWrite = (day: string): readonly string[] => { const name = MONTHS[Number(day.slice(5, 7)) - 1], n = Number(day.slice(8, 10)); return name === undefined ? [day] : [day, `${n} ${name}`, `${name} ${n}`]; };
const A_DAY = /^\d{4}-\d{2}-\d{2}(?:T[\d:.]+(?:Z|[+-]\d{2}:\d{2})?)?$/;

/** Whether a text says a value: a number standing by itself, a day in any of its forms, or words whatever their capitals, quotes, spaces or closing stop. Words that say nothing are not said. */
export const says = (text: string | undefined, value: string | number | undefined): boolean => {
  const t = plain(text ?? "");
  if (typeof value === "number") return stands(t, String(value));
  const w = plain(value ?? "");
  return A_DAY.test(value ?? "") ? waysToWrite(w.slice(0, 10)).some((d) => stands(t, d)) : w !== "" && t.includes(w);
};
/** Whether a text has this name, id or number by itself, letter for letter, and not inside a longer one. */
export const names = (text: string | undefined, it: string | number): boolean =>
  new RegExp(`(?<![\\p{L}\\p{N}-]|\\d[.,])${escaped(joined(String(it)))}(?![\\p{L}\\p{N}-]|[.,]\\d)`, "u").test(joined(text ?? ""));

/** The numbers a text holds, once the words that may hold numbers of their own, such as a name or a quote, are taken out. */
export const numbersIn = (text: string, without: readonly string[] = []): readonly number[] => {
  const left = without.map(plain).filter((w) => w !== "").toSorted((a, b) => b.length - a.length).reduce((t, w) => t.replaceAll(w, " "), plain(text));
  return [...left.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
};

/** Every text and number in what a worker was shown, however deep it sits. */
const valuesIn = (v: unknown): readonly string[] => typeof v === "string" || typeof v === "number" ? [String(v)] : typeof v === "object" && v !== null ? Object.values(v).flatMap(valuesIn) : [];
const daysIn = (text: string): readonly string[] => text.match(/(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/g) ?? [];
/**
 * What is wrong when a text gives a day or a number that is nowhere in what the worker was shown, or null: it is a total
 * they worked out, or one they made up. A day that was shown may be written as a person writes it, and its year or its month
 * may stand alone.
 */
export const madeUpNumber = (text: string, shown: unknown): string | null => {
  const held = valuesIn(shown), days = [...new Set(held.flatMap(daysIn))], day = daysIn(text).find((d) => !days.includes(d));
  if (day !== undefined) return `"${text}" gives the day ${day}, which is in nothing you were shown`;
  const there = new Set([...held.flatMap((v) => numbersIn(v, daysIn(v))), ...days.map((d) => Number(d.slice(0, 4)))]);
  const n = numbersIn(text, days.flatMap((d) => [...waysToWrite(d), d.slice(0, 7)])).find((x) => !there.has(x));
  return n === undefined ? null : `"${text}" gives the number ${n}, which is in nothing you were shown`;
};

/** Names in a row, as a sentence lists them: `A`, `A and B`, `A, B and C`. */
export const listed = (words: readonly string[]): string => words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
