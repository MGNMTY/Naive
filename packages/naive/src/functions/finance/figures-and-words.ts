// How Finance's programs say a figure, and how they hold a model's words to the figures of the records.
import { isDeepStrictEqual } from "node:util";
import type { Verdict } from "../../engine/program/program.ts";

export type Money = { readonly value: number; readonly currency: string };

/** A figure rounded to so many places, so 0.1 + 0.2 is said as 0.3 and a nought never carries a sign. */
export const rounded = (n: number, places = 2): number => Math.round((n + Number.EPSILON) * 10 ** places) / 10 ** places + 0;
export const total = <A>(all: readonly A[], of: (_a: A) => number): number => rounded(all.reduce((sum, a) => sum + of(a), 0), 6);
/** An amount as every request and question writes it, such as `1800 USD`. */
export const inWords = (value: number, currency: string): string => `${rounded(value)} ${currency}`;

/**
 * The figures of a run as its exit check says them: one line each, the words of the figure, a colon and its value as
 * JSON. A figure that cannot be known is left out. They are stored nowhere, because the records they follow from are.
 */
const said = (figures: Readonly<Record<string, unknown>>, otherwise = "there is no figure to say"): string =>
  Object.entries(figures).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n") || otherwise;
/** A passing exit check that says its figures. What had to be left out of them is named, which grades the run lower. */
export const metWith = (figures: Readonly<Record<string, unknown>>, leftOut: readonly string[] = [], otherwise?: string): Verdict =>
  leftOut.length ? { ok: true, why: `${said(figures, otherwise)}\nsome of it had to be left out`, lowers: leftOut.join("; ") } : { ok: true, why: said(figures, otherwise) };
/** The figure when there is one, or null when nothing went into it. */
export const orUnknown = <A>(figures: Readonly<Record<string, A>>): Readonly<Record<string, A>> | null => (Object.keys(figures).length ? figures : null);
/** A figure worked out for one thing is said by itself, and one worked out for several is said for each by its id. */
export const oneOrEach = <A>(figures: Readonly<Record<string, A>>): A | Readonly<Record<string, A>> | null => {
  const [first, ...rest] = Object.values(figures);
  return first === undefined ? null : rest.length ? figures : first;
};

/** Whether a text holds these words by themselves: `800 USD` is not in `1800 USD`, and `TT-1` is not in `TT-19`. */
export const holds = (text: string, words: string): boolean =>
  new RegExp(`(?<![\\w.,-])${words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-]|[.,]\\d)`, "i").test(text);

/** What a model's words must say, and the only amounts, dates and records they may name besides. */
export type Held = { readonly must: readonly string[]; readonly may?: readonly string[] };
const AMOUNT = /\d[\d,]*(?:\.\d+)? [A-Z]{3}\b/g, DAY = /\b\d{4}-\d\d-\d\d\b/g;
/**
 * What is wrong with a model's words, or null: a figure they had to say and do not, or an amount or a day no record
 * holds. The same rule tells whether words written earlier still say what the records say, so nothing is worded again
 * while they do.
 */
export const wrongWith = (text: string, { must, may = [] }: Held): string | null => {
  const missing = must.filter((m) => !holds(text, m));
  if (missing.length) return `it does not say ${missing.map((m) => JSON.stringify(m)).join(" and ")}, word for word`;
  const known = [...must, ...may], strange = [...text.match(AMOUNT) ?? [], ...text.match(DAY) ?? []].filter((x) => !known.some((k) => holds(k, x.replaceAll(",", ""))));
  return strange.length ? `it says ${[...new Set(strange)].join(" and ")}, which no record says` : null;
};

/** Whether a record already holds every one of these fields as they should be. A field that is unset here is not looked at. */
export const agrees = (record: object, fields: object): boolean => {
  const has = new Map(Object.entries(record));
  return Object.entries(fields).every(([k, v]) => v === undefined || isDeepStrictEqual(has.get(k), v));
};
