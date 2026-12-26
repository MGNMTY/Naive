// How Finance's programs read the records a run holds: each one typed, and a guard that says exactly what it waits for.
import { Option, Schema } from "effect";
import { SchemaInvalid } from "../../core/effect/errors.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import type { Facts, Guard } from "../../engine/program/program.ts";
import type { RecordHandle, RecordType } from "../../records/record-type.ts";

/** One record of a run, typed as its schema says. */
export type Kept<T> = { readonly id: string; readonly value: T };

/**
 * Reads the records of one type from the facts of a run. Each is checked against its schema once, and one that does not
 * fit stops the run with its name, as an unreadable file does, so no figure is worked out from half a record. With `ids`,
 * only the records whose id begins that way are read, for a type many functions write, such as a decision.
 */
export const readerOf = <T>(type: RecordType<string, T>, ids = ""): ((_f: Facts) => readonly Kept<T>[]) => {
  const good = new WeakMap<object, T>(), decode = Schema.decodeUnknownOption(type.view());
  return (f) => (f.records.get(placeOf(type)) ?? []).filter((r) => r.id.startsWith(ids)).map((r) => {
    const value = good.get(r.value) ?? Option.getOrThrowWith(decode(r.value), () => new SchemaInvalid({ schema: type.schema, errors: [`${r.id} is not a valid ${type.id}`] }));
    good.set(r.value, value);
    return { id: r.id, value };
  });
};

/** The file a record is kept in, as a citation of a decision names it. */
export const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);

/** The record types nobody has made a record of, each in a sentence. */
export const nobodyMade = (f: Facts, ...types: readonly RecordHandle[]): readonly string[] =>
  types.filter((t) => !(f.records.get(placeOf(t)) ?? []).length).map((t) => `there is no ${t.id.replaceAll("-", " ")}`);

/** An entry guard worked out as the list of what is still lacking. It holds once nothing is, and otherwise says all of it. */
export const lacksNothing = (says: string, reads: readonly RecordHandle[], lacks: (_f: Facts) => readonly string[]): Guard =>
  ({ says, reads: reads.map(placeOf), lacks: (f) => lacks(f).join("; "), holds: (f) => lacks(f).length === 0 });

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
