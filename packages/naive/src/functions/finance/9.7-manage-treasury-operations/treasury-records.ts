// How Treasury's activities (9.7) read the business: each record typed as its schema has it, and money that is added up
// only within one currency. The activities' own rules are in the folder of each one.
import type { Brief, Facts, Guard, Rec } from "../../../engine/program/program.ts";
import { placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { validateValue } from "../../../records/validate.ts";

/** A record as a rule reads it. */
export interface Kept<T> { readonly id: string; readonly value: T }
export interface Money { readonly value: number; readonly currency: string }

/** Every value checked once, because a rule reads the same records many times in one run. */
const checked = new WeakMap<object, boolean>();
const fits = <T>(type: TypedHandle<T>, value: Rec["value"]): value is Rec["value"] & T => {
  const known = checked.get(value) ?? validateValue(type.schema, value).status === 0;
  checked.set(value, known);
  return known;
};
/** The money summary is kept in the folder of the money accounts, and is no account. */
const SUMMARY = "_summary";
const all = (f: Facts, type: RecordHandle): readonly Rec[] => (f.records.get(placeOf(type)) ?? []).filter((r) => type.id === MoneySummary.id || r.id !== SUMMARY);

/** Every record of a type, typed. One its schema refuses is not among them, and `ready` stops the activity on it. */
export const kept = <T>(f: Facts, type: TypedHandle<T>): readonly Kept<T>[] =>
  all(f, type).flatMap((r) => { const value = r.value; return fits(type, value) ? [{ id: r.id, value }] : []; });

/** An entry guard over the records an activity cannot do without. It stays shut on a record its schema refuses, because a sum that leaves one out in silence is wrong. `mayRead` is what the rule looks at and can do without. */
export const ready = (says: string, needs: readonly TypedHandle<unknown>[], holds: (_f: Facts) => boolean, mayRead: readonly TypedHandle<unknown>[] = []): Guard => {
  const reads = [...needs, ...mayRead];
  const broken = (f: Facts): readonly string[] => reads.flatMap((t) => all(f, t).filter((r) => !fits(t, r.value)).map((r) => `${t.id} ${r.id}`));
  return {
    says, reads: reads.map(placeOf),
    lacks: (f) => { const bad = broken(f); return bad.length ? `a mended record in place of ${bad.join(", ")}, which its schema refuses` : says; },
    holds: (f) => !broken(f).length && needs.every((t) => all(f, t).length > 0) && holds(f),
  };
};

/**
 * What a run says: each figure on a line of its own, as its words and its value as JSON, and then what a reader has to
 * know about them. A figure that is null cannot be known, so it is not said.
 */
export const say = (figures: Readonly<Record<string, unknown>>, notes: readonly string[] = []): string =>
  [...Object.entries(figures).filter(([, v]) => v !== null).map(([what, v]) => `${what}: ${JSON.stringify(v)}`), ...notes].join("\n") || "nothing is left to do";
/** One note that names what was left out and why, or none. */
export const leftOut = (what: readonly string[], why: string): readonly string[] => what.length ? [`Left out, because ${why}: ${[...new Set(what)].join(", ")}`] : [];

/** Rounded to the hundredth, so a sum of cents shows no stray digits. */
export const cents = (n: number): number => Math.round(n * 100) / 100 + 0;
export const sum = (xs: readonly number[]): number => cents(xs.reduce((a, b) => a + b, 0));
/**
 * A figure for each of several currencies or accounts, by name. With one of them, or none, the figure stands on its own,
 * so amounts of two currencies are never added and a business with one currency reads no extra words.
 */
export const split = <T>(over: readonly string[], figure: (_one: string) => T): T | Readonly<Record<string, T>> => {
  const names = [...new Set(over)].toSorted();
  return names.length > 1 ? Object.fromEntries(names.map((n) => [n, figure(n)])) : figure(names[0] ?? "");
};
/** An amount a source keeps in the currency's smallest unit, in whole money. */
export const fromMinor = (amount: number, currency: string): number => amount / 10 ** (new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2);

const DAY = 86_400_000;
const at = (day: string): number => Date.parse(`${day.slice(0, 10)}T00:00:00Z`);
const day = (time: number): string => new Date(time).toISOString().slice(0, 10);
export const todayOf = (f: Facts): string => f.today.slice(0, 10);
export const daysBetween = (from: string, to: string): number => Math.round((at(to) - at(from)) / DAY);
export const addDays = (from: string, n: number): string => day(at(from) + n * DAY);
/** The first day of the month `n` months away from the month a day is in. */
export const monthStart = (from: string, n = 0): string => day(Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1 + n, 1));

/** A stretch of time a forecast names, such as 2026-W11, 2026-04 or 2026-Q2, with its first and last day. */
export interface Period { readonly name: string; readonly word: "week" | "month" | "quarter" | "day"; readonly start: string; readonly end: string }
/** The Monday of a week, as ISO 8601 numbers them: the fourth of January is always in the first. */
const monday = (year: number, week: number): string => { const fourth = Date.UTC(year, 0, 4); return day(fourth + ((week - 1) * 7 - (new Date(fourth).getUTCDay() + 6) % 7) * DAY); };
export const periodOf = (name: string): Period | null => {
  const [, y = "", week, quarter, month, date] = /^(\d{4})-?(?:W(\d\d)|Q([1-4])|(\d\d)(-\d\d)?)$/.exec(name) ?? [], year = Number(y);
  if (week) { const start = monday(year, Number(week)); return { name, word: "week", start, end: addDays(start, 6) }; }
  if (date) return { name, word: "day", start: name, end: name };
  if (!quarter && !month) return null;
  const start = `${y}-${month ?? String((Number(quarter) - 1) * 3 + 1).padStart(2, "0")}-01`;
  return { name, word: quarter ? "quarter" : "month", start, end: addDays(monthStart(start, quarter ? 3 : 1), -1) };
};
/** The week a day is in. */
export const weekOf = (date: string): Period => {
  const thursday = addDays(date, 3 - (new Date(at(date)).getUTCDay() + 6) % 7), year = Number(thursday.slice(0, 4)), start = addDays(thursday, -3);
  return { name: `${year}-W${String(daysBetween(monday(year, 1), start) / 7 + 1).padStart(2, "0")}`, word: "week", start, end: addDays(start, 6) };
};

/** The treasury policies a person approved that are in force today. */
export const policiesInForce = (f: Facts): readonly Kept<Policy>[] => kept(f, Policy).filter(({ value: p }) => p.status === "approved" && p.topic === "treasury" && p.effective_from <= todayOf(f));
export interface Limit { readonly policy: string; readonly id: string; readonly name: string; readonly amount?: Money | undefined; readonly text?: string | undefined }
/**
 * The limits of those policies whose name says every one of these words. A policy has no field for what a limit is on, so
 * its name is all there is to find it by, and one that gives no amount cannot be compared with anything.
 */
export const limitsOn = (f: Facts, ...words: readonly RegExp[]): readonly Limit[] => policiesInForce(f).flatMap(({ id: policy, value }) =>
  (value.limits ?? []).filter((l) => words.every((w) => w.test(`${l.id.replaceAll("-", " ")} ${l.name}`))).map((l) => ({ policy, ...l })));
/** The amounts of those limits in one currency. */
export const amountsIn = (limits: readonly Limit[], currency: string): readonly number[] => limits.flatMap((l) => l.amount?.currency === currency ? [l.amount.value] : []);
/** The names of limits with no figure, for a reader to put right. */
export const wordsOnly = (limits: readonly Limit[]): readonly string[] => leftOut(limits.filter((l) => !l.amount).map((l) => l.name), "the policy gives no figure");

const numbers = (text: string): readonly number[] => (text.replace(/(?<=\d),(?=\d{3})/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
/**
 * What is wrong with words a model wrote, or null: each of `must` has to be there as it is, and every number has to be
 * one the model was shown. So a model can choose its words, and never make up an amount, a date or a rate.
 */
export const wrongWords = (words: string, must: readonly string[], shown: unknown): string | null => {
  const missing = must.find((m) => !words.toLowerCase().includes(m.toLowerCase()));
  if (missing !== undefined) return `it has to say ${JSON.stringify(missing)}, word for word`;
  const known = new Set(numbers(JSON.stringify(shown))), made = numbers(words).find((n) => !known.has(n));
  return made === undefined ? null : `${made} is in none of the records shown, so leave it out`;
};
/** The brief a draft answers. */
export const briefFor = (briefs: readonly Brief[], d: Rec): Brief | undefined => briefs.find((b) => b.about === d.id);
/** A record as it stands but for the fields a model is asked to write again. */
export const without = (value: object | undefined, ...fields: readonly string[]): Readonly<Record<string, unknown>> => Object.fromEntries(Object.entries(value ?? {}).filter(([k]) => !fields.includes(k)));
