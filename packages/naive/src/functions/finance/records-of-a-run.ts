// How Finance's programs read the records a run holds: each one typed, and a guard that says exactly what it waits for.
import { SchemaInvalid } from "../../core/effect/errors.ts";
import { filesOf, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import type { Facts, Guard, Rec } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { validateValue } from "../../records/validate.ts";
import { listed } from "./figures-and-words.ts";

/** One record of a run, typed as its schema says. */
export type Kept<T> = { readonly id: string; readonly value: T };

/** The money summary lies in the folder of the money accounts, and is no account. */
const SUMMARY = "_summary";
const rows = (f: Facts, type: RecordHandle): readonly Rec[] => (f.records.get(placeOf(type)) ?? []).filter((r) => type.id === "money-summary" || r.id !== SUMMARY);
/** What each value read so far is found to be, so a record is held against its schema once however often it is read. */
const checked = new WeakMap<object, boolean>();
const isSound = (type: RecordHandle, value: Rec["value"]): boolean => {
  // Its copy is held against the schema. That looks at every field, and the runner takes the last field a guard looks at for the one that holds the work back.
  const known = checked.get(value) ?? validateValue(type.schema, { ...value }).status === 0;
  checked.set(value, known);
  return known;
};
const fits = <T>(type: TypedHandle<T>, value: Rec["value"]): value is Rec["value"] & T => isSound(type, value);
/** Which records of a list their schema refuses, by the type they are read as. The runner tries a guard thousands of times with one record changed, and the other lists stay the same ones. */
const refusals = new WeakMap<readonly Rec[], Map<string, readonly string[]>>();
const refusedOf = (f: Facts, type: RecordHandle): readonly string[] => {
  const all = f.records.get(placeOf(type));
  if (!all) return [];
  const by = refusals.get(all) ?? new Map<string, readonly string[]>(), known = by.get(type.id) ?? rows(f, type).filter((r) => !isSound(type, r.value)).map((r) => `${type.id} ${r.id}`);
  refusals.set(all, by.set(type.id, known));
  return known;
};
/** A value as its record type has it, or null when its schema refuses it. */
export const asRecord = <T>(type: TypedHandle<T>, value: Rec["value"]): T | null => fits(type, value) ? value : null;
/** Every record of a type, typed. One its schema refuses is not among them, and `refused` names it. */
export const kept = <T>(f: Facts, type: TypedHandle<T>): readonly Kept<T>[] =>
  rows(f, type).flatMap(({ id, value }) => fits(type, value) ? [{ id, value }] : []);
/** One record read as its type, as when a person has just filled some of it in, or undefined when it does not fit. */
export const asKept = <T>(type: TypedHandle<T>, { id, value }: Rec): Kept<T> | undefined => fits(type, value) ? { id, value } : undefined;
/** The record of a type with this id. */
export const one = <T>(f: Facts, type: TypedHandle<T>, id: string | undefined): Kept<T> | undefined => kept(f, type).find((r) => r.id === id);
/** The same records without their ids, for a rule that looks only at what they say. */
export const valuesOf = <T>(f: Facts, type: TypedHandle<T>): readonly T[] => kept(f, type).map((r) => r.value);
/** Whether the business has any record of a type, which is not the same as having one that says anything. */
export const hasAny = (f: Facts, type: RecordHandle): boolean => rows(f, type).length > 0;
/** The records of these types their schemas refuse, as `type id`. A guard stays shut on them, so no figure leaves one out in silence. */
export const refused = (f: Facts, types: readonly RecordHandle[]): readonly string[] => types.flatMap((t) => refusedOf(f, t));
/** The runner asks a guard what it lacks with a record nobody has written yet, under this id (engine/program/looked-at.ts). */
const NOT_WRITTEN = " stated";
/** The same records in a sentence each, as a guard says what it waits for. One nobody has written yet is not there to be mended. */
export const toMend = (f: Facts, types: readonly RecordHandle[]): readonly string[] =>
  [...new Set(refused(f, types).map((r) => r.endsWith(NOT_WRITTEN) ? "every record it reads says all it has to" : `a mended ${r}, which its schema refuses`))];

/**
 * Reads the records of one type from the facts of a run. One that does not fit its schema stops the run with its name, as
 * an unreadable file does, so no figure is worked out from half a record. With `ids`, only the records whose id begins
 * that way are read, for a type many functions write, such as a decision.
 */
export const readerOf = <T>(type: TypedHandle<T>, ids = ""): ((_f: Facts) => readonly Kept<T>[]) => (f) => rows(f, type).filter((r) => r.id.startsWith(ids)).map(({ id, value }) => {
  if (!fits(type, value)) throw new SchemaInvalid({ schema: type.schema, errors: [`${id} is not a valid ${type.id}`] });
  return { id, value };
});

/** The file a record is kept in, as a citation of a decision names it. */
export const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);

/** The day of a run. */
export const todayOf = (f: Facts): string => f.today.slice(0, 10);
/** The day so many days after another, or before it when `n` is below zero. */
export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** The record types nobody has made a record of, each in a sentence. */
export const nobodyMade = (f: Facts, ...types: readonly RecordHandle[]): readonly string[] =>
  types.filter((t) => !hasAny(f, t)).map((t) => `there is no ${t.id.replaceAll("-", " ")}`);

/** An entry guard worked out as the list of what is still lacking. It holds once nothing is, and otherwise says all of it. A record a schema refuses comes first, since nothing can be worked out over it. */
export const lacksNothing = (says: string, reads: readonly RecordHandle[], lacks: (_f: Facts) => readonly string[]): Guard => {
  const all = (f: Facts): readonly string[] => { const broken = toMend(f, reads); return broken.length ? broken : lacks(f); };
  return { says, reads: reads.map(placeOf), lacks: (f) => all(f).join("; "), holds: (f) => all(f).length === 0 };
};

/**
 * The guard that opens on records good enough to work from. `needs` are the types the activity cannot do without, and
 * `weighs` the others the guard looks at: it opens when there is no record of one, and stays shut on one that is not in
 * order. `lacking` says what is wrong with the records, each named by its type. One thing wrong closes the guard, unless
 * `opens` says that enough is left to work on. A record a schema refuses always closes it, because `kept` leaves that
 * record out and the work would go on as if it were not there.
 */
export const goodEnough = (g: { readonly says: string; readonly needs: readonly RecordHandle[]; readonly weighs?: readonly RecordHandle[]; readonly lacking: (_f: Facts) => readonly string[]; readonly opens?: (_f: Facts) => boolean }): Guard => {
  const none = (f: Facts) => g.needs.filter((t) => !hasAny(f, t));
  const broken = (f: Facts) => toMend(f, [...g.needs, ...g.weighs ?? []]);
  return {
    says: g.says, reads: [...g.needs, ...g.weighs ?? []].map(placeOf),
    lacks: (f) => { const gone = none(f); return gone.length ? `a record of ${listed(gone.map((t) => t.id))}` : [...broken(f), ...g.lacking(f)].join("; ") || g.says; },
    holds: (f) => !none(f).length && (g.opens ? g.opens(f) : !g.lacking(f).length) && !broken(f).length,
  };
};

/** The records an activity can work from, and why each of the others has to wait. */
export type Sorted<A> = { readonly ready: readonly A[]; readonly waits: readonly string[] };

/** Splits what an activity could work on by what each one still lacks, so one poor record holds up only itself. */
export const sortedBy = <A>(all: readonly A[], lacks: (_a: A) => readonly string[]): Sorted<A> => {
  const each = all.map((a) => ({ a, why: lacks(a) }));
  return { ready: each.flatMap(({ a, why }) => (why.length ? [] : [a])), waits: each.flatMap(({ why }) => why) };
};
/** What a guard says of sorted records: nothing while one is ready, or every reason. */
export const whileNoneIsReady = <A>(s: Sorted<A>, none: string): readonly string[] => (s.ready.length ? [] : s.waits.length ? s.waits : [none]);
/** The groups of a list by a key, in the order the keys first come. */
export const groupedBy = <A>(all: readonly A[], keyOf: (_a: A) => string): ReadonlyMap<string, readonly A[]> => {
  const out = new Map<string, A[]>();
  for (const a of all) { const k = keyOf(a), had = out.get(k); if (had) had.push(a); else out.set(k, [a]); }
  return out;
};
