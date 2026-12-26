// How Finance's programs say a figure, and how they hold a model's words to the figures of the records.
import { isDeepStrictEqual } from "node:util";
import { placeOf } from "../../engine/program/acts.ts";
import type { Check, Facts, Verdict } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";

export type Money = { readonly value: number; readonly currency: string };

/** A figure rounded to so many places, so 0.1 + 0.2 is said as 0.3 and a nought never carries a sign. */
export const rounded = (n: number, places = 2): number => Math.round((n + Number.EPSILON) * 10 ** places) / 10 ** places + 0;
/** Numbers added up, without the crumbs that adding decimals leaves. */
export const sum = (ns: readonly number[]): number => rounded(ns.reduce((a, b) => a + b, 0), 6);
export const total = <A>(all: readonly A[], of: (_a: A) => number): number => sum(all.map(of));
/** An amount as every request and question writes it, such as `1800 USD`. */
export const inWords = (value: number, currency: string): string => `${rounded(value)} ${currency}`;
export const amountInWords = (m: Money): string => inWords(m.value, m.currency);
/** What amounts come to: one number when they are in one currency, else one for each currency, because two currencies are never added. */
export const totalOf = (amounts: readonly Money[]): number | Readonly<Record<string, number>> => {
  const currencies = [...new Set(amounts.map((m) => m.currency))], of = (c: string): number => sum(amounts.filter((m) => m.currency === c).map((m) => m.value));
  return currencies.length > 1 ? Object.fromEntries(currencies.map((c) => [c, of(c)])) : of(currencies[0] ?? "");
};
/** Names as a person reads them: `a`, `a and b`, `a, b and c`. */
export const listed = (names: readonly string[]): string => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** The figures an activity works out, by the words its specification gives them. One that cannot be known is null. */
export type Figures = Readonly<Record<string, unknown>>;
const spoken = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => typeof x === "number" ? rounded(x, 6) : x);
/**
 * The figures of a run as every exit check of Finance says them: one line each, the words of the figure, a colon and its
 * value as JSON. A figure that cannot be known is left out. They are stored nowhere, because the records they follow from are.
 */
export const figureLines = (figures: Figures): readonly string[] =>
  Object.entries(figures).flatMap(([words, v]) => v === null || v === undefined ? [] : [`${words}: ${spoken(v)}`]);
const said = (figures: Figures, otherwise = "there is no figure to say"): string => figureLines(figures).join("\n") || otherwise;
/** A passing exit check that says its figures. What had to be left out of them is named, which grades the run lower. */
export const metWith = (figures: Figures, leftOut: readonly string[] = [], otherwise?: string): Verdict =>
  leftOut.length ? { ok: true, why: `${said(figures, otherwise)}\nsome of it had to be left out`, lowers: leftOut.join("; ") } : { ok: true, why: said(figures, otherwise) };
/** What a run says: its figures, and then what a reader has to know about them. */
export const say = (figures: Figures, notes: readonly string[] = []): string => [...figureLines(figures), ...notes].join("\n") || "the records give no figure";
/** One note that names what was left out and why, or none. */
export const leftOut = (what: readonly string[], why: string): readonly string[] => what.length ? [`Left out, because ${why}: ${[...new Set(what)].join(", ")}`] : [];
/** The exit check of an activity that only works figures out: it says them, and beside them what a reader has to know. */
export const saysFigures = (words: string, reads: readonly RecordHandle[], figures: (_f: Facts) => Figures, notes?: (_f: Facts) => readonly string[]): Check =>
  ({ says: words, reads: reads.map(placeOf), check: (f) => ({ ok: true, why: say(figures(f), notes?.(f)) }) });
/** The figure when there is one, or null when nothing went into it. */
export const orUnknown = <A>(figures: Readonly<Record<string, A>>): Readonly<Record<string, A>> | null => (Object.keys(figures).length ? figures : null);
/** A figure worked out for one thing is said by itself, and one worked out for several is said for each by its id. */
export const oneOrEach = <A>(figures: Readonly<Record<string, A>>): A | Readonly<Record<string, A>> | null => {
  const [first, ...rest] = Object.values(figures);
  return first === undefined ? null : rest.length ? figures : first;
};
/** The same for a list of things and the figure of each. With none of them it is an empty list. */
export const forEachOne = <T>(things: readonly T[], idOf: (_t: T) => string, figure: (_t: T) => unknown): unknown =>
  things.length ? oneOrEach(Object.fromEntries(things.map((t) => [idOf(t), figure(t)]))) : {};

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();
/** Whether a text says a word, a name or an amount as itself, in any case: `800 USD` is not in `1800 USD`, and `TT-1` is not in `TT-19`. */
export const says = (text: string, words: string): boolean => {
  const said = oneLine(words).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w-])(?<![.,](?=\\d))${said}(?![\\w-]|[.,]\\d)`, "i").test(oneLine(text));
};

/** How a model's words begin, what they must say as it is, what they may not say, and what they may name besides. */
export interface Held {
  /** The words are code's to here, so only what follows is held to the rest. */
  readonly opens?: string;
  readonly must: readonly string[];
  readonly never?: readonly string[];
  readonly may?: readonly string[];
  /** All the model is shown. Set, the words may hold no day and no number that is not in it. Unset, only amounts and days are looked at. */
  readonly shows?: unknown;
  /** The most that all the amounts a model proposes itself may come to, where proposing one is what it is asked for. */
  readonly proposes?: number;
  /** Others add to these words, so a figure that is not known here is no fault of theirs. */
  readonly grows?: true;
}
const AMOUNT = /\d[\d,]*(?:\.\d+)? [A-Z]{3}\b/g, DAY = /\b\d{4}-\d\d-\d\d\b/g;
/** Every number written in words, so that 8,000 and 8000 are one. */
export const numbersIn = (text: string): readonly number[] => (text.replace(/(?<=\d),(?=\d{3})/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const quoted = (words: readonly string[]): string => words.map((w) => JSON.stringify(w)).join(" and ");
/** The amounts, days or numbers no record holds. */
const madeUp = (text: string, { must, may = [], shows }: Held): readonly (string | number)[] => {
  if (shows === undefined) return [...new Set([...text.match(AMOUNT) ?? [], ...text.match(DAY) ?? []])].filter((x) => ![...must, ...may].some((k) => says(k, x.replaceAll(",", ""))));
  const known = JSON.stringify([shows, must, may]), shown = new Set(numbersIn(known)), days = [...new Set(text.match(DAY) ?? [])].filter((d) => !known.includes(d));
  return [...days, ...[...new Set(numbersIn(days.reduce((left, d) => left.replaceAll(d, ""), text)))].filter((n) => !shown.has(n))];
};
/**
 * What is wrong with a model's words, or null: something they had to say and do not, something that no longer holds, or a
 * figure no record holds. The same rule tells whether words written earlier still say what the records say, so nothing is
 * worded again while they do.
 */
export const wrongWith = (words: string, held: Held): string | null => {
  const { opens = "" } = held, text = words.slice(opens.length);
  if (!words.startsWith(opens)) return `it has to begin with ${JSON.stringify(opens)}, word for word`;
  const missing = held.must.filter((m) => !says(text, m)), gone = (held.never ?? []).filter((n) => says(text, n)), strange = madeUp(text, held);
  if (missing.length) return `it does not say ${quoted(missing)}, word for word`;
  if (gone.length) return `it may not say ${quoted(gone)}, because that no longer holds`;
  if (held.proposes !== undefined) return total(strange.filter((x) => typeof x === "number"), Number) <= held.proposes ? null : `the amounts it proposes come to more than ${held.proposes}`;
  return strange.length && !held.grows ? `it says ${strange.join(" and ")}, which no record says` : null;
};

/** Whether a record already holds every one of these fields as they should be. A field that is unset here is not looked at. */
export const agrees = (record: object, fields: object): boolean => {
  const has = new Map(Object.entries(record));
  return Object.entries(fields).every(([k, v]) => v === undefined || isDeepStrictEqual(has.get(k), v));
};
