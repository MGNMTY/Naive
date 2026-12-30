// How the specification of an activity in specified.ts is written, and how it is played. Each activity says
// which record it writes, each field and what the field comes from, and for each input what the activity does when the
// input is missing, not good enough, changed or taken back. The answers are data, so a test plays each one against the
// activity's own program. Nothing here runs in the product.
// real-run-for-tests.ts holds the player to the real runner.

import { Effect } from "effect";
import { allows, placeOf, raisedElsewhere } from "../../../engine/program/acts.ts";
import { placesOf, type Facts, type ComputeTask, type Program, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { validateValue } from "../../../records/validate.ts";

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
/** Words a text must hold, and words it must not: what a sentence has to say without fixing how it says it. */
export type Words = { readonly says: readonly string[]; readonly not?: readonly string[] };
/**
 * What is written in one case, by the key of the write. A field given as null is left out, and a write given as null is
 * not written. An activity that goes on writes every other record as in the worked example; one that writes again
 * writes the records named here and no other.
 */
export type Gives = Readonly<Record<string, Value | null>>;
export type Answer<D extends Does> = D extends "goes-on" | "writes-again" ? { readonly does: D; readonly says: string; readonly gives: Gives } : { readonly does: D; readonly says: string };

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
  /** The value the worked example gives, or for a text the words it must hold. */
  readonly example: unknown;
};
export type Write = {
  /** What the cases call it: the measure of a reading, and otherwise the kind of record. */
  readonly key: string;
  readonly record: RecordHandle;
  readonly fields: readonly Field[];
  /** The type is never edited, so a correction is a new record beside the old one. */
  readonly appended?: true;
};

export type Specified = {
  readonly activity: string;
  readonly writes: readonly Write[];
  readonly inputs: readonly Input[];
  /** The records of the worked example, by record type. Every value is a test value. */
  readonly given: Readonly<Record<string, readonly Value[]>>;
  /** Types the activity also keeps with a person's answers. What it writes of them is held by ../asked-activities/asked.ts, and left out here. */
  readonly beside?: readonly RecordHandle[];
  /** What this leaves for a record type that is not on main, or for another activity. */
  readonly leaves?: string;
};

/** The day the worked examples are played on. */
export const TODAY = "2026-12-01";

export type Records = ReadonlyMap<string, readonly Rec[]>;
/** Where a write is put that the runner would refuse, so no case that finds one can pass. */
const REFUSED = "refused";
export type Wrote = { readonly place: string; readonly rec: Rec };

const facts = (records: Records): Facts => ({ today: TODAY, records, met: new Set(), verdicts: new Map() });
const unknownType = (type: string): never => { throw new TypeError(`${type} is given and is no input`); };
/** The records of an example by the place each type is kept at, which is how a program reads them. */
export const recordsOf = (s: Specified): Records =>
  new Map(Object.entries(s.given).map(([type, all]) => [placeOf(s.inputs.find((i) => i.record.id === type)?.record ?? unknownType(type)), all.map((value) => ({ id: String(value["id"] ?? type), value }))]));

/** A record with other values in some fields. A field given as null is left out. */
export const patched = (value: Value, as: Value): Value => Object.fromEntries(Object.entries({ ...value, ...as }).filter(([, v]) => v !== null));
/** The same records with these ones changed, or taken away. What the activity wrote itself is left alone, also where it is of the same type. */
export const withPatch = (records: Records, place: string, ids: ReadonlySet<string>, as: Value): Records =>
  new Map(records).set(place, (records.get(place) ?? []).map((r) => (ids.has(r.id) ? { id: String(as["id"] ?? r.id), value: patched(r.value, as) } : r)));
const without = (records: Records, place: string, ids: ReadonlySet<string>): Records => {
  const left = (records.get(place) ?? []).filter((r) => !ids.has(r.id)), out = new Map(records);
  if (left.length) out.set(place, left); else out.delete(place);
  return out;
};

const tasksOf = (program: Program, activity: string, beside: readonly RecordHandle[] = []) => {
  const left = new Set(beside.map(placeOf));
  return Object.entries(program.activities).filter(([id]) => id === activity || program.id === activity)
    .map(([, a]) => ({ ...a, tasks: Object.fromEntries(Object.entries(a.tasks).filter(([, t]) => !("writes" in t && left.has(t.writes)))) }));
};

/** The records a code task works out. Every rule of Customer Service is a plain function, so one that is an Effect is refused here and has to be run by the runner. */
export const computed = (t: ComputeTask, f: Facts): readonly Rec[] => {
  const made = t.compute(f);
  if (Effect.isEffect(made)) throw new TypeError(`${t.title}: its rule is an Effect, and only the runner runs one`);
  return made;
};

/** What an activity's own program writes from the records it is given: every code task in order, each seeing what the one before it wrote. A process with no activity under it is every activity its program holds. */
export const play = (program: Program, activity: string, records: Records, beside: readonly RecordHandle[] = []): { readonly wrote: readonly Wrote[]; readonly after: Records } => {
  const seen = new Map(records), wrote: Wrote[] = [];
  for (const a of tasksOf(program, activity, beside)) {
    if (!a.entry.holds(facts(seen))) continue;
    for (const [name, t] of Object.entries(a.tasks)) {
      if (t.kind !== "compute") continue;
      // A task sees only the types it says it reads, as the runner has it.
      const places = new Set(placesOf(t));
      for (const rec of computed(t, facts(new Map([...seen].filter(([place]) => places.has(place)))))) {
        const there = seen.get(t.writes) ?? [], was = there.find((r) => r.id === rec.id)?.value ?? null;
        // What the runner would do with it: a create leaves the record that is there, a modify changes only its own fields,
        // and a request another process raised is not written over. A write it refuses fails the task.
        const may = t.act ? allows(t.act, was, rec.value) : { go: "refuse" }, elsewhere = raisedElsewhere(t.act, was, name);
        if (may.go === "refuse" || elsewhere !== null) { wrote.push({ place: REFUSED, rec }); continue; }
        if (may.go === "there-already") continue;
        wrote.push({ place: t.writes, rec });
        seen.set(t.writes, [...there.filter((r) => r.id !== rec.id), rec]);
      }
    }
  }
  return { wrote, after: seen };
};

/** The records a person is asked to withdraw, of those the activity wrote. */
const askedToWithdraw = (program: Program, activity: string, records: Records, wrote: readonly Wrote[]): readonly Wrote[] =>
  wrote.filter((w) => tasksOf(program, activity).some((a) => Object.values(a.tasks).some((t) => {
    if (t.kind !== "person" || t.writes !== w.place || !(t.only?.(w.rec, facts(records)) ?? true)) return false;
    return (typeof t.confirm === "function" ? t.confirm(w.rec, facts(records), "test-person") : t.confirm)["status"] === "withdrawn";
  })));

/** What a program does that this player would not see: a task of another kind may write, and so may a person's yes. */
const unseen = (program: Program, s: Specified): string | null => {
  const places = new Set(s.writes.map((w) => placeOf(w.record)));
  const bad = tasksOf(program, s.activity, s.beside).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => {
    if (t.kind === "rule") return [];
    if (t.kind !== "compute" && t.kind !== "person") return [`${id} is a ${t.kind} task, and only code and a person act here`];
    return [...(places.has(t.writes) ? [] : [`${id} writes ${t.writes}`]), ...(t.kind === "person" && t.puts?.length ? [`${id} writes more than it asks about`] : [])];
  }));
  return bad.length ? bad.join("; ") : null;
};

const isWords = (x: unknown): x is Words => typeof x === "object" && x !== null && "says" in x;
const show = (x: unknown): string => JSON.stringify(x) ?? "nothing";
/** What is wrong with one field, or null. A text is read whole, a list of reasons with its citations included. */
const amiss = (path: string, got: unknown, want: unknown): string | null => {
  if (!isWords(want)) return show(got) === show(want ?? undefined) ? null : `${path} is ${show(got)} and not ${show(want)}`;
  const text = show(got), lacks = want.says.filter((x) => !text.includes(x)), has = (want.not ?? []).filter((x) => text.includes(x));
  return got !== undefined && !lacks.length && !has.length ? null : `${path} is ${text}, which lacks ${show(lacks)} and still says ${show(has)}`;
};
/** Fields every record may carry, which the specification does not name. */
const COMMON = new Set(["id", "venture", "updated"]);

/** What is wrong with everything that was written, against everything that should have been: a record too many, one too few, a field too many, a wrong value or an invalid record. */
const differs = (expected: readonly (readonly [Write, Value])[], wrote: readonly Wrote[]): string | null => {
  const left = [...wrote], out: string[] = [];
  for (const [w, more] of expected) {
    const n = left.findIndex((x) => x.place === placeOf(w.record) && (!w.appended || !("metric" in x.rec.value) || x.rec.value["metric"] === w.key));
    const [got] = n < 0 ? [] : left.splice(n, 1);
    if (!got) { out.push(`it writes no ${w.key}`); continue; }
    const want: Value = { ...Object.fromEntries(w.fields.map((f) => [f.path, f.example])), ...more };
    out.push(...Object.entries(want).flatMap(([path, v]) => amiss(path, got.rec.value[path], v) ?? []), ...Object.keys(got.rec.value).filter((k) => !(k in want) && !COMMON.has(k)).map((k) => `${w.key} has ${k}, which nothing specifies`));
    const valid = validateValue(`${w.record.id}.schema.json`, got.rec.value);
    if (valid.status !== 0) out.push(`${w.key} is not a valid record: ${valid.stdout}${valid.stderr}`);
  }
  return [...out, ...left.map((x) => `it also writes ${x.place}/${x.rec.id}`)].join("; ") || null;
};

/** How a record stands once a person has answered it. */
const answered = (w: Write, value: Value): Value => (w.record.id === "decision-record"
  ? { ...value, status: "decided", answer: (value["options"] as readonly string[] | undefined)?.[0], decided_at: `${TODAY}T09:00:00Z` } : { ...value, status: "approved" });

/** One thing the specification says, to play against a program. `holds` answers what is wrong, or null. */
export type Case = { readonly says: string; readonly holds: (_p: Program) => string | null };

/** Every case of one activity. Each compares everything that was written, so a record or a field too many fails it as a missing one does. */
export const casesOf = (s: Specified): readonly Case[] => {
  const given = recordsOf(s);
  const fresh = (p: Program, records: Records): readonly Wrote[] => play(p, s.activity, records, s.beside).wrote;
  const whole = s.writes.map((w) => [w, {}] as const);
  /** Nothing else is judged until the worked example comes out right, so a program that does nothing passes no case. */
  const base = (p: Program): string | null => unseen(p, s) ?? differs(whole, fresh(p, given));
  const fromScratch = (a: Answer<"waits" | "goes-on">, records: Records) => (p: Program): string | null => base(p)
    ?? differs(a.does === "waits" ? [] : s.writes.flatMap((w) => { const more = a.gives[w.key]; return more === null ? [] : [[w, more ?? {}] as const]; }), fresh(p, records));
  const afterwards = (a: Answer<"writes-again" | "withdraws" | "stands">, change: (_r: Records) => Records) => (p: Program): string | null => {
    const first = play(p, s.activity, given, s.beside), now = change(first.after), again = fresh(p, now);
    const expected = a.does === "writes-again" ? s.writes.flatMap((w) => { const more = a.gives[w.key]; return more ? [[w, more] as const] : []; }) : [];
    const wrong = base(p) ?? differs(expected, again);
    if (wrong) return wrong;
    // A change that names a record's id wants another record, as a duty does that falls due on another day (EE-600). The one written before is then taken back.
    const anew = new Set(expected.filter(([, more]) => more["id"] !== undefined).map(([w]) => placeOf(w.record)));
    const misplaced = again.filter((x) => first.wrote.some((f) => f.place === x.place && f.rec.id === x.rec.id) === (anew.has(x.place) || s.writes.some((w) => w.appended && placeOf(w.record) === x.place)));
    if (misplaced.length) return `${misplaced.map((x) => x.rec.id).join(", ")}: a reading is never overwritten, and any other record is corrected in its place`;
    const open = first.wrote.filter((x) => !s.writes.some((w) => w.appended && placeOf(w.record) === x.place));
    const asked = askedToWithdraw(p, s.activity, now, first.wrote).map((x) => x.rec.id), due = open.filter((x) => a.does === "withdraws" || anew.has(x.place)).map((x) => x.rec.id);
    return show(asked) === show(due) ? null : `a person is asked to withdraw ${show(asked)} and not ${show(due)}`;
  };
  /** After a person answered what was written, the same change leaves their record as it stands. */
  const kept = (change: (_r: Records) => Records) => (p: Program): string | null => {
    const first = play(p, s.activity, given, s.beside), after = new Map(first.after), theirs: Wrote[] = [];
    for (const w of s.writes.filter((x) => !x.appended)) {
      const place = placeOf(w.record), ids = new Set(first.wrote.filter((x) => x.place === place).map((x) => x.rec.id));
      after.set(place, (after.get(place) ?? []).map((rec) => (ids.has(rec.id) ? { id: rec.id, value: answered(w, rec.value) } : rec)));
      theirs.push(...first.wrote.filter((x) => x.place === place));
    }
    const over = fresh(p, change(after)).filter((x) => x.place === REFUSED || theirs.some((t) => t.place === x.place && t.rec.id === x.rec.id));
    return base(p) ?? (over.length ? `it writes over ${over.map((x) => x.rec.id).join(", ")}, which a person answered` : null);
  };
  const stands = { does: "stands", says: "Nothing changed." } as const;
  return [
    { says: `writes ${s.writes.map((w) => `a ${w.key} with ${w.fields.map((f) => f.path).join(", ")}`).join(" and ")}, and nothing else`, holds: base },
    { says: "writes nothing more when it runs again and nothing changed", holds: afterwards(stands, (r) => r) },
    ...(s.writes.some((w) => !w.appended) ? [{ says: "leaves alone what a person answered when it runs again", holds: kept((r) => r) }] : []),
    ...s.inputs.flatMap((i): Case[] => {
      const t = i.record.id, at = placeOf(i.record), ids = new Set((given.get(at) ?? []).map((x) => x.id));
      const change = (r: Records): Records => withPatch(r, at, ids, i.changed.as), gone = (r: Records): Records => without(r, at, ids);
      const answers = (a: Answer<Does>, how: string, to: (_r: Records) => Records): Case[] => (a.does === "writes-again" && s.writes.some((w) => !w.appended && a.gives[w.key])
        ? [{ says: `${t} ${how} after a person answered: their record stays as it is`, holds: kept(to) }] : []);
      return [
        { says: `${t} missing: ${i.missing.does}`, holds: fromScratch(i.missing, gone(given)) },
        { says: `${t} not good enough, ${i.poor.when}: ${i.poor.does}`, holds: fromScratch(i.poor, withPatch(given, at, ids, i.poor.as)) },
        { says: `${t} changed: ${i.changed.does}`, holds: afterwards(i.changed, change) },
        ...answers(i.changed, "changed", change),
        { says: `${t} taken back: ${i.taken_back.does}`, holds: afterwards(i.taken_back, gone) },
        ...answers(i.taken_back, "taken back", gone),
      ];
    }),
  ];
};
