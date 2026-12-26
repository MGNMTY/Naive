// How the activities of 9.1 read their records and say what they worked out. Most of them store nothing: a figure that
// follows from records others wrote is said in the exit check's reason, one line each, and worked out again next time.
//
// Two rules hold for every figure here. Amounts in two currencies are never added, so a figure in one currency is said by
// itself and one in several is said for each currency by name. The same goes for products: one is said by itself, several
// by name. And what a figure leaves out is said beside it, which grades the run lower.
import { placeOf } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard } from "../../../engine/program/program.ts";
import type { RecordHandle, RecordType } from "../../../records/record-type.ts";
import { validateValue } from "../../../records/validate.ts";

/** A record type with the TypeScript type of its records, so what is read here is checked by the compiler. */
export type Kind<T> = RecordType<string, T>;
type Value = Readonly<Record<string, unknown>>;

/** Whether each value read so far is as its type says, so a record is checked once however often it is read. */
const checked = new WeakMap<Value, boolean>();
const isSound = (type: RecordHandle, value: Value): boolean => {
  const known = checked.get(value) ?? validateValue(type.schema, value).status === 0;
  checked.set(value, known);
  return known;
};
const fits = <T>(type: Kind<T>, value: Value): value is Value & T => isSound(type, value);

/** Every live record of a type, as its own type. One that is not as its type says is left out, and `figuresOf` says so. */
export const recordsOf = <T>(f: Facts, type: Kind<T>): readonly T[] =>
  (f.records.get(placeOf(type)) ?? []).flatMap(({ value }): readonly T[] => fits(type, value) ? [value] : []);

/** A guard on the records of one type: that there are any, or what `enough` asks of them. */
export const needs = <T>(type: Kind<T>, says: string, enough: (_records: readonly T[], _f: Facts) => boolean = () => true): Guard => ({
  says, reads: [placeOf(type)],
  holds: (f) => { const records = recordsOf(f, type); return records.length > 0 && enough(records, f); },
});
/** The same guard for a type the work can do without: it holds as well when the business has no record of it. */
export const needsIfAny = <T>(type: Kind<T>, says: string, enough: (_records: readonly T[], _f: Facts) => boolean): Guard => ({
  says, reads: [placeOf(type)],
  holds: (f) => { const records = recordsOf(f, type); return records.length === 0 || enough(records, f); },
});

/** Figures by the words that name them. Null says the figure cannot be known, and then no line says it. */
export type Figures = Readonly<Record<string, unknown>>;
/** What an activity worked out: its figures, and in whole sentences what they leave out. */
export interface Worked { readonly figures: Figures; readonly notes: readonly string[] }

export const sum = (numbers: Iterable<number>): number => { let total = 0; for (const n of numbers) total += n; return total; };
export const distinct = (names: Iterable<string | undefined>): readonly string[] => [...new Set(names)].flatMap((n) => n === undefined || n === "" ? [] : [n]).toSorted();
export const byName = <V>(names: readonly string[], of: (_name: string) => V): Readonly<Record<string, V>> => Object.fromEntries(names.map((n) => [n, of(n)]));
/** The entries whose value is known. */
export const known = <V>(all: Readonly<Record<string, V | null>>): Readonly<Record<string, V>> => Object.fromEntries(Object.entries(all).flatMap(([k, v]) => v === null ? [] : [[k, v]]));
/** A number without the last digits that adding decimals leaves behind, so 0.1 and 0.2 are 0.3. */
export const tidy = (n: number): number => Number(n.toFixed(6)) + 0;
/** One number for each of another, or null where there is none of the other. */
export const per = (amount: number, count: number): number | null => tidy(count) === 0 ? null : tidy(amount / count);
/** Names as a person reads them: `a`, `a and b`, `a, b and c`. */
export const listed = (names: readonly string[]): string => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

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

const spoken = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => typeof x === "number" ? tidy(x) : x);
/** The figures as the run says them, one line each: the figure's words, a colon and its value as JSON. */
export const inLines = (figures: Figures): readonly string[] => Object.entries(figures).flatMap(([words, v]) => v === null || v === undefined ? [] : [`${words}: ${spoken(v)}`]);

/** What a type's records that are not as their type says leave out of the figures. */
const unread = (f: Facts, type: RecordHandle): readonly string[] => {
  const place = placeOf(type), bad = (f.records.get(place) ?? []).filter((r) => !isSound(type, r.value)).map((r) => `${place}/${r.id}`);
  return bad.length ? [`${listed(bad)} cannot be read as a ${type.id.replaceAll("-", " ")}, so nothing here counts it.`] : [];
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
    const { figures, notes } = work(f), left = [...notes, ...reads.flatMap((type) => unread(f, type))], lines = inLines(figures);
    // The runner puts what lowers the grade behind the last line, so that line is never a figure.
    return { ok: true, why: [...lines.length ? lines : ["There is no figure to say yet."], ...left.length ? ["What the figures leave out follows."] : []].join("\n"), ...(left.length ? { lowers: left.join(" ") } : {}) };
  },
});
