// The activity that writes one record: from records it reads, the fields a rule settles by code and the wording by a
// worker. Human Capital's activities that ask another function for a record, put a question to the founder or write a
// record of their own are all of this shape, and each says only its own part: what it reads and when that is good enough,
// what code settles, and what the worker is told.
//
//   It begins once every input it waits for is there and good enough. One it can do without lowers the grade of its run.
//   It is drawn up again when an input changes, and only while it is still open: once a person has answered or approved
//   the record, it stands (EE-543).
//
// One faulty input is never quietly used: a record that is not good enough counts as missing.
import { activity, task, type Activity, type Check, type Facts, type Guard, type Rec } from "../../engine/program/program.ts";
import { create, modify, own, placeOf, type FieldOf, type ModifyAct, type TypedHandle } from "../../engine/program/acts.ts";
import { routeOf } from "../../engine/program/records.ts";
import type { People } from "../../records/types/people.record.ts";
import { nowIso } from "../../platform/clock.ts";

type Value = Readonly<Record<string, unknown>>;
/** One input: the record type, when one of its records is good enough, and what that is in words. A valid record is good enough when it says nothing. */
export type Reads<T = unknown> = { readonly type: TypedHandle<T>; readonly waits: boolean; readonly says?: string; readonly good: (_v: Value) => boolean; readonly shows?: (_v: Value) => Value };
/** `shows` is what a worker is shown of the record, whole when it is left out. What it is not shown it can never write where others read it. */
type When<T> = { readonly says?: string; readonly good?: (_v: T) => boolean; readonly shows?: (_v: T) => Value };
const input = (waits: boolean) => <T>(type: TypedHandle<T>, when?: When<T>): Reads => ({ type: type as TypedHandle<unknown>, waits, ...(when?.says === undefined ? {} : { says: when.says }), good: (v) => when?.good?.(v as T) ?? true, ...(when?.shows === undefined ? {} : { shows: (v: Value) => when.shows?.(v as T) ?? {} }) });
/** An input the activity waits for. */
export const needs = input(true);
/** An input the activity goes on without, with its run graded lower. */
export const helps = input(false);

/** What a worker is shown of the people list where a name is nobody's business: each seat, by its role. */
export const seatsOf = (list: People): Value => ({ people: list.people.map((p) => ({ role: p.role })) });

/** The good records of each input, and the time, for what code settles. */
export type Given = {
  /** The good records of one type, by id. */
  readonly of: <T>(_type: TypedHandle<T>) => readonly { readonly id: string; readonly value: T }[];
  /** The route of every good record it reads, sorted. */
  readonly routes: readonly string[];
  readonly today: string;
  readonly now: string;
};

export type OneRecord<T> = {
  /** What the activity is called where a person reads it. */
  readonly title: string;
  readonly writes: TypedHandle<T>;
  readonly from: readonly [Reads, ...Reads[]];
  /** How its id begins, whole when it is always the same one. No other process writes a record of the type whose id begins so. */
  readonly named: string;
  /** The fields code settles, the id among them. */
  readonly settled: (_g: Given) => Partial<T> & { readonly id: string };
  /** The settled fields drawn up again when an input changes. The others are written once. */
  readonly renews?: readonly FieldOf<T>[];
  /** The settled fields written again with them that say when, so a new time alone draws nothing up again. */
  readonly stamps?: readonly FieldOf<T>[];
  /** The fields a worker words, what it is told, and which inputs it is shown when not all of them. */
  readonly worded?: { readonly fields: readonly [FieldOf<T>, ...FieldOf<T>[]]; readonly told: string; readonly shows?: readonly TypedHandle<never>[] };
  /** The record says which activity raised it (`from`), so it is changed only when an activity of the same process did. */
  readonly raised?: true;
  /** Whether nobody has answered or approved the record yet, so it may still be drawn up again. */
  readonly open: (_v: T) => boolean;
};

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const pick = (v: Value, keys: readonly string[]): Value => Object.fromEntries(Object.entries(v).filter(([k]) => keys.includes(k)));
const but = (v: Value, keys: readonly string[]): Value => Object.fromEntries(Object.entries(v).filter(([k]) => !keys.includes(k)));

/** One activity that writes one record. `element` is the activity's own id. */
export const writesOneRecord = <T>(element: string, one: OneRecord<T>): Activity => {
  const place = placeOf(one.writes), ownId = (f: Facts): string => one.settled(given(f)).id;
  const goodOf = (f: Facts, i: Reads): readonly Rec[] => (f.records.get(placeOf(i.type)) ?? []).filter((r) => i.good(r.value));
  const given = (f: Facts): Given => ({
    of: <V>(type: TypedHandle<V>) => one.from.filter((i) => i.type.id === type.id).flatMap((i) => goodOf(f, i)).map((r) => ({ id: r.id, value: r.value as V })),
    routes: one.from.flatMap((i) => goodOf(f, i).map((r) => routeOf(placeOf(i.type), r.id))).toSorted(),
    today: f.today, now: nowIso(),
  });
  const waits = one.from.filter((i) => i.waits), goesOn = one.from.filter((i) => !i.waits);
  const ready = (f: Facts): boolean => waits.every((i) => goodOf(f, i).length > 0);
  const mine = (f: Facts): Rec | undefined => (ready(f) ? f.records.get(place)?.find((r) => r.id === ownId(f)) : undefined);
  const renews: readonly string[] = one.renews ?? [], stamps: readonly string[] = one.stamps ?? [], words: readonly string[] = one.worded?.fields ?? [];
  /** The inputs of this activity's own record that changed since it was written from them. */
  const changed = (f: Facts, id: string): readonly string[] => (f.behind ?? []).filter((b) => b.element === element && b.place === place && b.id === id).map((b) => routeOf(b.record, b.input));
  /** The record when it is open and no longer says what its inputs do. */
  const outdated = (f: Facts): Rec | undefined => {
    const r = mine(f);
    if (r === undefined || !one.open(r.value as T)) return undefined;
    return changed(f, r.id).length > 0 || !same(pick(r.value, renews), pick({ ...r.value, ...one.settled(given(f)) }, renews)) ? r : undefined;
  };
  const named = (i: Reads): string => `${placeOf(i.type)} ${i.says === undefined ? "is there" : `holds ${i.says}`}`;
  const entry: Guard = {
    says: waits.map(named).join(", and "), reads: one.from.map((i) => placeOf(i.type)), holds: ready,
    lacks: (f) => waits.filter((i) => !goodOf(f, i).length).map(named).join(", and "),
  };
  const exit: Check = { says: `the ${one.writes.id} is written from its inputs as they stand`, reads: [place], check: (f) => {
    if (mine(f) === undefined) return { ok: false, why: `no ${one.writes.id} is written yet` };
    const old = outdated(f), without = goesOn.filter((i) => !goodOf(f, i).length).map((i) => placeOf(i.type));
    if (old) return { ok: false, why: `${old.id} was written from ${changed(f, old.id).join(" and ") || "inputs"} that changed since` };
    return { ok: true, why: `${ownId(f)} is written`, ...(without.length ? { lowers: `without ${without.join(" and ")}` } : {}) };
  } };
  const reads = waits.map((i) => i.type), mayRead = [...goesOn.map((i) => i.type), own(one.writes, [one.named])];
  const settled = (f: Facts): Value => one.settled(given(f)) as Value;
  /** What stands of the record, with the settled fields that are drawn up again. */
  const renewed = (f: Facts, r: Rec): Value => ({ ...r.value, ...pick(settled(f), [...renews, ...stamps]) });
  const names = { ids: [one.named] as const }, make = create(one.writes, "id", names), again = [...words, ...renews, ...stamps] as unknown as readonly [FieldOf<T>, ...FieldOf<T>[]];
  const change: ModifyAct = { ...modify(one.writes, again, names), ...(one.raised ? { raisedHere: true } : {}) };
  if (!one.worded) return activity({ title: one.title, entry, exit, tasks: {
    [`${element}.N1`]: task.code.compute({ title: `Write the ${one.writes.id}`, act: make, reads, mayRead, compute: (f) => (mine(f) ? [] : [{ id: ownId(f), value: settled(f) }]) }),
    [`${element}.N2`]: task.code.compute({ title: `Write the ${one.writes.id} again when an input changed`, act: change, reads, mayRead, compute: (f) => { const r = outdated(f); return r ? [{ id: r.id, value: renewed(f, r) }] : []; } }),
  } });
  const { told, shows } = one.worded;
  const shown = (f: Facts): Value => Object.fromEntries(one.from.filter((i) => shows === undefined || shows.some((t) => t.id === i.type.id)).map((i) => [i.type.id, goodOf(f, i).map((r) => i.shows?.(r.value) ?? r.value)] as const).filter(([, vs]) => vs.length > 0));
  return activity({ title: one.title, entry, exit, tasks: {
    [`${element}.N1`]: task.worker.generate({ title: `Word the ${one.writes.id}`, act: make, reads, mayRead, fills: words, prompt: { id: `${element}/word`, text: told },
      each: (f) => (mine(f) ? [] : [{ about: ownId(f), inputs: shown(f), fixed: settled(f) }]) }),
    [`${element}.N2`]: task.worker.generate({ title: `Word the ${one.writes.id} again when an input changed`, act: change, reads, mayRead, fills: words,
      prompt: { id: `${element}/word-again`, text: `${told}\nOne was written before from records that changed since. Write it from the records as they stand now. Where nothing it says has changed, keep its words.` },
      each: (f) => { const r = outdated(f); return r ? [{ about: r.id, inputs: { ...shown(f), before: pick(r.value, words) }, fixed: but(renewed(f, r), words) }] : []; } }),
  } });
};
