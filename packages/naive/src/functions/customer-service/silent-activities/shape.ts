// How the specification of an activity that writes no record yet is written, and how it is played. Each activity says
// which record it writes, each field and what the field comes from, and for each input what the activity does when the
// input is missing, not good enough, changed or taken back. The answers are data, so a test plays each one against the
// activity's own program. Nothing here runs in the product.

import { placeOf } from "../../../engine/program/acts.ts";
import { type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";

export type Value = Readonly<Record<string, unknown>>;

/**
 * What the activity does.
 * - waits: it writes nothing, and says which record it needs.
 * - goes-on: it writes without what the input would have given.
 * - writes-again: what it wrote is corrected, or a new record is written where the type is never edited.
 * - withdraws: what it wrote is withdrawn.
 * - stands: what it wrote stays as it is.
 */
export type Does = "waits" | "goes-on" | "writes-again" | "withdraws" | "stands";
export type Answer<D extends Does> = { readonly does: D; readonly says: string };

export type Input = {
  readonly record: RecordHandle;
  /** The fields it reads, as field paths. */
  readonly reads: readonly string[];
  readonly missing: Answer<"waits" | "goes-on">;
  /** Not good enough: when that is so, and how a good record is spoiled to show it. */
  readonly poor: Answer<"waits" | "goes-on"> & { readonly when: string; readonly as: Value };
  /** Changed after the activity wrote, while nobody has approved what it wrote. */
  readonly changed: Answer<"writes-again" | "stands"> & { readonly as: Value };
  /** Taken back after the activity wrote, while nobody has approved what it wrote. */
  readonly taken_back: Answer<"writes-again" | "withdraws" | "stands">;
};

export type Field = {
  readonly path: string;
  /** What the field comes from: `<record type>.<field path>` for a value read, or a sentence for a rule. */
  readonly from: readonly string[];
  readonly rule: string;
  /** The value the worked example gives. Left out for words, which only have to be there. */
  readonly example?: unknown;
};
export type Write = { readonly record: RecordHandle; readonly fields: readonly Field[] };

export type Specified = {
  readonly activity: string;
  readonly writes: readonly Write[];
  readonly inputs: readonly Input[];
  /** The records of the worked example, by record type. Every value is a test value. */
  readonly given: Readonly<Record<string, readonly Value[]>>;
  /** What this leaves for a record type that is not on main, or for another activity. */
  readonly leaves?: string;
};

/** The day the worked examples are played on. */
export const TODAY = "2026-12-01";

type Records = ReadonlyMap<string, readonly Rec[]>;
type Wrote = { readonly place: string; readonly rec: Rec };

const facts = (records: Records): Facts => ({ today: TODAY, records, met: new Set(), verdicts: new Map() });
const unknownType = (type: string): never => { throw new TypeError(`${type} is given and is no input`); };
/** The records of an example by the place each type is kept at, which is how a program reads them. */
const recordsOf = (s: Specified): Records =>
  new Map(Object.entries(s.given).map(([type, all]) => [placeOf(s.inputs.find((i) => i.record.id === type)?.record ?? unknownType(type)), all.map((value) => ({ id: String(value["id"] ?? type), value }))]));

/** A record with other values in some fields. A field given as null is left out. */
export const patched = (value: Value, as: Value): Value => Object.fromEntries(Object.entries({ ...value, ...as }).filter(([, v]) => v !== null));
const withPatch = (records: Records, place: string, as: Value): Records => new Map(records).set(place, (records.get(place) ?? []).map((r) => ({ id: r.id, value: patched(r.value, as) })));
const without = (records: Records, place: string): Records => { const left = new Map(records); left.delete(place); return left; };

const tasksOf = (program: Program, activity: string) => Object.entries(program.activities).filter(([id]) => id === activity || program.id === activity).map(([, a]) => a);

/** What an activity's own program writes from the records it is given: every code task in order, each seeing what the one before it wrote. A process with no activity under it is every activity its program holds. */
export const play = (program: Program, activity: string, records: Records): { readonly wrote: readonly Wrote[]; readonly after: Records } => {
  const seen = new Map(records), wrote: Wrote[] = [];
  for (const a of tasksOf(program, activity)) {
    if (!a.entry.holds(facts(seen))) continue;
    for (const t of Object.values(a.tasks)) {
      if (t.kind !== "compute") continue;
      for (const rec of t.compute(facts(seen))) {
        const there = seen.get(t.writes) ?? [];
        if (JSON.stringify(there.find((r) => r.id === rec.id)?.value) === JSON.stringify(rec.value)) continue;
        wrote.push({ place: t.writes, rec });
        seen.set(t.writes, [...there.filter((r) => r.id !== rec.id), rec]);
      }
    }
  }
  return { wrote, after: seen };
};

/** Whether a person is asked to withdraw one of these records, once its reason is gone. */
const asksToWithdraw = (program: Program, activity: string, records: Records, wrote: readonly Wrote[]): boolean =>
  tasksOf(program, activity).some((a) => Object.values(a.tasks).some((t) => t.kind === "person" && wrote.some((w) => {
    const sets = typeof t.confirm === "function" ? t.confirm(w.rec, facts(records), "test-person") : t.confirm;
    return t.writes === w.place && (t.only?.(w.rec, facts(records)) ?? true) && sets["status"] === "withdrawn";
  })));

const same = (x: unknown, y: unknown): boolean => JSON.stringify(x) === JSON.stringify(y);
/** What is wrong with what was written, against one record the activity should write, or null. */
const lacking = (w: Write, wrote: readonly Wrote[]): string | null => {
  const ofType = wrote.filter((x) => x.place === placeOf(w.record));
  if (!ofType.length) return `it writes no ${w.record.id}`;
  const wrong = ofType.map((x) => w.fields.filter((f) => ("example" in f ? !same(x.rec.value[f.path], f.example) : !x.rec.value[f.path])).map((f) => `${f.path} is ${JSON.stringify(x.rec.value[f.path])}${"example" in f ? ` and not ${JSON.stringify(f.example)}` : ""}`));
  return wrong.some((p) => !p.length) ? null : `${w.record.id}: ${wrong[0]?.join("; ")}`;
};

/** One thing the specification says, to play against a program. `holds` answers what is wrong, or null. */
export type Case = { readonly says: string; readonly holds: (_p: Program) => string | null };

/** Every case of one activity: what it writes, that a second run writes nothing more, and the four answers of every input. */
export const casesOf = (s: Specified): readonly Case[] => {
  const given = recordsOf(s);
  const fresh = (p: Program, records: Records): readonly Wrote[] => play(p, s.activity, records).wrote;
  const fromScratch = (does: Does, records: Records) => (p: Program): string | null => {
    if (!fresh(p, given).length) return "it writes nothing even with everything there";
    const n = fresh(p, records).length;
    return does === "waits" ? (n ? `it writes ${n} records and should wait` : null) : n ? null : "it writes nothing and should go on";
  };
  const afterwards = (does: Does, change: (_r: Records) => Records) => (p: Program): string | null => {
    const first = play(p, s.activity, given);
    if (!first.wrote.length) return "it writes nothing even with everything there";
    const now = change(first.after), again = fresh(p, now);
    if (does === "writes-again") return again.length ? null : "it should write again and does not";
    if (again.length) return `it writes ${again.map((w) => w.place).join(", ")} again and should not`;
    const asked = asksToWithdraw(p, s.activity, now, first.wrote);
    return does === "withdraws" ? (asked ? null : "no person is asked to withdraw what it wrote") : asked ? "a person is asked to withdraw what should stand" : null;
  };
  return [
    ...s.writes.map((w): Case => ({ says: `writes a ${w.record.id} with ${w.fields.map((f) => f.path).join(", ")}`, holds: (p) => lacking(w, fresh(p, given)) })),
    { says: "writes nothing more when it runs again and nothing changed", holds: afterwards("stands", (r) => r) },
    ...s.inputs.flatMap((i): Case[] => {
      const t = i.record.id, at = placeOf(i.record);
      return [
        { says: `${t} missing: ${i.missing.does}`, holds: fromScratch(i.missing.does, without(given, at)) },
        { says: `${t} not good enough, ${i.poor.when}: ${i.poor.does}`, holds: fromScratch(i.poor.does, withPatch(given, at, i.poor.as)) },
        { says: `${t} changed: ${i.changed.does}`, holds: afterwards(i.changed.does, (r) => withPatch(r, at, i.changed.as)) },
        { says: `${t} taken back: ${i.taken_back.does}`, holds: afterwards(i.taken_back.does, (r) => without(r, at)) },
      ];
    }),
  ];
};
