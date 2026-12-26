// How the five processes of 9.2 read the business and say what they worked out. A record is read as its own type, checked
// against its schema, so a rule never guesses at a field. A figure is said and never stored: one line for each, its words
// and its value, because the records it follows from already hold it. Pure.

import { Schema } from "effect";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Guard, Rec, Verdict } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Policy } from "../../../records/types/policy.record.ts";

/** One record, read as its type. */
export interface Entry<T> { readonly id: string; readonly value: T }
/** A record type a rule can read by its handle. */
export type Readable<T> = RecordHandle & { readonly view: () => Schema.declare<T> };

/** Every record of a type that fits it. One that does not is left out, so a rule finds nothing there and says what it lacks. */
export const read = <T>(f: Facts, type: Readable<T>): readonly Entry<T>[] => {
  const fits = Schema.is(type.view());
  return (f.records.get(placeOf(type)) ?? []).flatMap((r) => fits(r.value) ? [{ id: r.id, value: r.value }] : []);
};
/** One record read as its type, as when a person has just filled some of it in, or undefined when it does not fit. */
export const asType = <T>(type: Readable<T>, r: Rec): Entry<T> | undefined => { const fits = Schema.is(type.view()); return fits(r.value) ? { id: r.id, value: r.value } : undefined; };
/** The record of a type with this id. */
export const one = <T>(f: Facts, type: Readable<T>, id: string | undefined): Entry<T> | undefined => read(f, type).find((r) => r.id === id);
/** Whether the business has any record of a type, which is not the same as having one that says anything. */
export const any = (f: Facts, type: RecordHandle): boolean => (f.records.get(placeOf(type)) ?? []).length > 0;

/** The approved policy on a subject that is in force today, the newest when there are more, or none. */
export const policyOn = (f: Facts, subject: RegExp): Entry<Policy> | undefined =>
  read(f, Policy).filter(({ value: p }) => p.status === "approved" && p.effective_from <= f.today && subject.test(`${p.title} ${p.purpose} ${p.scope}`))
    .toSorted((a, b) => b.value.effective_from.localeCompare(a.value.effective_from))[0];

/** What an activity can work on today, and what it cannot and why. */
export interface Work<T> { readonly ready: readonly T[]; readonly blocked: readonly string[] }
/**
 * The guard of an activity that works on several things. It holds when one of them can be worked on, or when there is
 * nothing to do. When everything there is lacks something, it stays shut and says what is lacking.
 */
export const workable = (says: string, needs: readonly RecordHandle[], work: (_f: Facts) => Work<unknown>): Guard => {
  const gone = (f: Facts) => needs.filter((t) => !any(f, t)).map((t) => `there is no ${t.id.replaceAll("-", " ")} yet`);
  const shut = (f: Facts): readonly string[] => { const lacks = gone(f); if (lacks.length) return lacks; const { ready, blocked } = work(f); return ready.length ? [] : blocked; };
  return { says, reads: needs.map(placeOf), lacks: (f) => shut(f).join("; ") || says, holds: (f) => shut(f).length === 0 };
};

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();
/** Whether a character carries on a name or a number, so that the one before it is not the whole of it. */
const goesOn = (c: string | undefined, next: string | undefined): boolean => c !== undefined && (/[\w-]/.test(c) || (/[.,]/.test(c) && next !== undefined && /\d/.test(next)));
/** Whether a text says a word, a name or an amount as itself, in any case. A number inside a longer one is another number. */
export const says = (text: string, what: string): boolean => {
  const t = oneLine(text).toLowerCase(), w = oneLine(what).toLowerCase();
  for (let at = t.indexOf(w); at >= 0; at = t.indexOf(w, at + 1)) {
    const end = at + w.length;
    if (!goesOn(t[at - 1], t[at]) && !goesOn(t[end], t[end + 1])) return true;
  }
  return false;
};
/** Every number a text holds, as it is written there. */
export const numbersIn = (text: string): readonly string[] => text.match(/\d+(?:[.,]\d+)*/g) ?? [];

/** The figures a run worked out, one line for each: its words and its value. One that cannot be known is null, and is not said. */
export type Figures = Readonly<Record<string, unknown>>;
/**
 * What an activity answers once its tasks have run. The figures come first, each alone on its line, then what was left
 * out, which lowers the grade of the run, and last what is still to do, which fails the check.
 */
export const answer = (figures: Figures, { leftOut = [], toDo = [] }: { readonly leftOut?: readonly string[]; readonly toDo?: readonly string[] } = {}): Verdict => {
  const lines = [
    ...Object.entries(figures).filter(([, v]) => v !== null).map(([what, v]) => `${what}: ${JSON.stringify(v)}`),
    ...leftOut.map((x) => `Left out: ${oneLine(x)}`), ...toDo.map((x) => `Still to do: ${oneLine(x)}`),
  ];
  return { ok: toDo.length === 0, why: lines.join("\n") || "there was nothing to do", ...(leftOut.length ? { lowers: `${leftOut.length} left out` } : {}) };
};
