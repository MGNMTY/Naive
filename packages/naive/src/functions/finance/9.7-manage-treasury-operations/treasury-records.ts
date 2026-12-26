// How Treasury's activities (9.7) read the business: each record typed as its schema has it, and money that is added up
// only within one currency. The activities' own rules are in the folder of each one.
import type { TypedHandle } from "../../../engine/program/acts.ts";
import type { Facts, Guard } from "../../../engine/program/program.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { leftOut, type Money } from "../figures-and-words.ts";
import { addDays, goodEnough, kept, refused, todayOf, type Kept } from "../records-of-a-run.ts";

/** An entry guard over the records an activity cannot do without. It stays shut on a record its schema refuses, because a sum that leaves one out in silence is wrong. `mayRead` is what the rule looks at and can do without. */
export const ready = (says: string, needs: readonly TypedHandle<unknown>[], holds: (_f: Facts) => boolean, mayRead: readonly TypedHandle<unknown>[] = []): Guard => {
  const broken = (f: Facts): readonly string[] => refused(f, [...needs, ...mayRead]).map((r) => `a mended ${r}, which its schema refuses`);
  return goodEnough({ says, needs, weighs: mayRead, lacking: broken, opens: (f) => !broken(f).length && holds(f) });
};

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
export const daysBetween = (from: string, to: string): number => Math.round((at(to) - at(from)) / DAY);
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
