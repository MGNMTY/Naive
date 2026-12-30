// How the activities of 9.1 read their records and say what they worked out. Most of them store nothing: a figure that
// follows from records others wrote is said in the exit check's reason, one line each, and worked out again next time.
//
// Two rules hold for every figure here. Amounts in two currencies are never added, so a figure in one currency is said by
// itself and one in several is said for each currency by name. The same goes for products: one is said by itself, several
// by name. And what a figure leaves out is said beside it, which grades the run lower.
import { placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { figureLines, listed, rounded, type Figures } from "../figures-and-words.ts";
import { refused, toMend, valuesOf } from "../records-of-a-run.ts";

/** Says which record cannot be read, or else what the guard wants. A guard stays shut on such a record, because the figures would leave it out. */
const wants = (type: RecordHandle, says: string) => (f: Facts): string => toMend(f, [type]).join("; ") || says;
/** A guard on the records of one type: that there are any, or what `enough` asks of them. */
export const needs = <T>(type: TypedHandle<T>, says: string, enough: (_records: readonly T[], _f: Facts) => boolean = () => true): Guard => ({
  says, reads: [placeOf(type)], lacks: wants(type, says),
  holds: (f) => { const records = valuesOf(f, type); return records.length > 0 && enough(records, f) && !toMend(f, [type]).length; },
});
/** The same guard for a type the work can do without: it holds as well when the business has no record of it. */
export const needsIfAny = <T>(type: TypedHandle<T>, says: string, enough: (_records: readonly T[], _f: Facts) => boolean): Guard => ({
  says, reads: [placeOf(type)], lacks: wants(type, says),
  holds: (f) => { const records = valuesOf(f, type); return (records.length === 0 || enough(records, f)) && !toMend(f, [type]).length; },
});

/** What an activity worked out: its figures, and in whole sentences what they leave out. */
export interface Worked { readonly figures: Figures; readonly notes: readonly string[] }

export const distinct = (names: Iterable<string | undefined>): readonly string[] => [...new Set(names)].flatMap((n) => n === undefined || n === "" ? [] : [n]).toSorted();
export const byName = <V>(names: readonly string[], of: (_name: string) => V): Readonly<Record<string, V>> => Object.fromEntries(names.map((n) => [n, of(n)]));
/** The entries whose value is known. */
export const known = <V>(all: Readonly<Record<string, V | null>>): Readonly<Record<string, V>> => Object.fromEntries(Object.entries(all).flatMap(([k, v]) => v === null ? [] : [[k, v]]));
/** A number without the last digits that adding decimals leaves behind, so 0.1 and 0.2 are 0.3. */
export const tidy = (n: number): number => rounded(n, 6);
/** One number for each of another, or null where there is none of the other. */
export const per = (amount: number, count: number): number | null => tidy(count) === 0 ? null : tidy(amount / count);

/** Several parts of the same work as one. */
export const together = (...parts: readonly Worked[]): Worked =>
  ({ figures: Object.assign({}, ...parts.map((p) => p.figures)), notes: [...new Set(parts.flatMap((p) => p.notes))] });

/** The same work for each name. With one name, or none, its figures stand by themselves. With several, each figure is said for each name that has it. `outOf` is how many there are when some cannot be worked out, so the one that is left still says its name. */
export const forEach = (names: readonly string[], work: (_name: string) => Worked, outOf = names.length): Worked => {
  if (outOf < 2) return work(names[0] ?? "");
  const all = names.map((name) => ({ name, ...work(name) })), words = distinct(all.flatMap((w) => Object.keys(w.figures)));
  const saidFor = (word: string) => known(Object.fromEntries(all.map((w) => [w.name, w.figures[word] ?? null])));
  return { figures: byName(words, (word) => { const said = saidFor(word); return Object.keys(said).length ? said : null; }), notes: [...new Set(all.flatMap((w) => w.notes))] };
};

/**
 * The exit check of an activity whose result is figures. It passes once they are said, because the entry guard already
 * asked for what they need. `wrong` finds what is still to be done, for an activity that also writes a record.
 */
export const figuresOf = (says: string, reads: readonly RecordHandle[], work: (_f: Facts) => Worked, wrong: (_f: Facts) => string | null = () => null): Check => ({
  says, reads: reads.map(placeOf),
  check: (f) => {
    const why = wrong(f);
    if (why !== null) return { ok: false, why };
    const { figures, notes } = work(f), unread = refused(f, reads), left = [...notes, ...unread.length ? [`${listed(unread)} cannot be read, so nothing here counts it.`] : []], lines = figureLines(figures);
    // The runner puts what lowers the grade behind the last line, so that line is never a figure.
    return { ok: true, why: [...lines.length ? lines : ["There is no figure to say yet."], ...left.length ? ["What the figures leave out follows."] : []].join("\n"), ...(left.length ? { lowers: left.join(" ") } : {}) };
  },
});
