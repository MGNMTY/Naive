// What the written activities of category 3.0 read, and what their guards and exit checks say of it: the records a run was
// given in their own types, the files they are kept in, and the moment it is. Pure, but for the clock.
import { filesOf, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import type { Check, Facts, Guard, Rec, Verdict } from "../../engine/program/program.ts";
import { nowIso } from "../../platform/clock.ts";
import type { RecordHandle } from "../../records/record-type.ts";

/** A record in its own type, with the id it is known by. The one reader has checked it against its schema already. */
export type Kept<T> = T & { readonly id: string };
/** One record or draft as its type says it is. The runner holds a draft to the schema before any rule here reads it. */
export const drafted = <T extends object>(_of: TypedHandle<T>, r: Rec): Kept<T> => ({ ...(r.value as T), id: r.id });
/** Every record of a type the run was given. */
export const all = <T extends object>(f: Facts, type: TypedHandle<T>): readonly Kept<T>[] => (f.records.get(placeOf(type)) ?? []).map((r) => drafted(type, r));
/** The file a record is kept in, as a reason or a choice cites it. A type the business keeps one record of needs no id. */
export const fileOf = (type: RecordHandle, id = ""): string => (filesOf(type)[0] ?? placeOf(type)).replace("*", id);
/** The moment it is by the business clock, to the second. */
export const thisMoment = (): string => nowIso().replace(/\.\d+Z$/, "Z");

/** A guard over the records of some types. `on` names only the types whose absence closes it, because the runner asks for those. `lacks` says which part does not hold yet. */
export const needs = (says: string, on: readonly RecordHandle[], holds: Guard["holds"], lacks?: (_f: Facts) => string): Guard => ({ says, reads: on.map(placeOf), holds, ...(lacks ? { lacks } : {}) });
/** A guard of an activity that can always be done, because what it says when a record is missing is part of its work. */
export const always: Guard = needs("it can be done with whatever is on record", [], () => true);

// What our processes read of the types that many processes write, such as a decision. A guard, a check or a code task that
// only looks for what its own process wrote says so with `ofOwn` and `own`, so another process's decision gives it nothing
// to do. A task that a model or a person does cannot say it. The runner hands every task the type it writes, so such a
// task leaves that type out of what it reads, and finds its own by their names. One that needs another process's record
// of the type, such as the last exchange with a customer (3.5.2.4), names the type.

/** An exit check's answer from all that is still wrong. `left` says what the work had to do without. */
export const verdict = (wrong: readonly string[], fine: string, left: readonly (string | null)[] = []): Verdict => {
  const lowers = left.filter((x) => x !== null).join("; ");
  return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: fine, ...(lowers ? { lowers } : {}) };
};
/** An exit check over the records of some types, which passes once nothing is wrong. */
export const nothingWrong = (says: string, on: readonly RecordHandle[], wrong: (_f: Facts) => readonly string[], left: (_f: Facts) => readonly string[] = () => []): Check =>
  ({ says, reads: on.map(placeOf), check: (f) => verdict(wrong(f), says, left(f)) });
/** What each of these tasks was refused for, for an exit check, so old words never pass for words gone through. A record a worker had no cause to write is no fault. */
export const refusedIn = (f: Facts, ...tasks: readonly string[]): readonly string[] => tasks.flatMap((t) => { const why = f.undrafted?.get(t); return why === undefined ? [] : [`${t} wrote nothing that holds up: ${why}`]; });
