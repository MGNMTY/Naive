// Whether an activity, as its element and program stand, does what its specification says (./specified.ts).
//
//   heldTo(id, spec, written)   what does not hold yet, in words; empty when the activity is written as specified
//   built(id, spec)             the smallest activity that would hold, made from the specification alone
//
// `built` writes nothing and is no program. It proves that every specification can be met, so an acceptance test that
// fails does so because the activity is not written, and not because the test asks for something impossible.

import { placeOf } from "../../engine/program/acts.ts";
import { type Activity, type Facts, type Rec, writesOfTask } from "../../engine/program/program.ts";
import { isOwed, type RecordRef } from "../../records/record-type.ts";
import { readDataModel } from "../../records/index.ts";
import type { Read, Specification, Write } from "./specified.ts";

type Values = Readonly<Record<string, unknown>>;
/** An activity as it stands: what its element says it leaves, and its guard, its check and the places its tasks write. */
export type Written = {
  readonly outputs: readonly RecordRef[];
  readonly activity: Pick<Activity, "entry" | "exit"> | undefined;
  readonly places: readonly string[];
};
export const placesWritten = (a: Activity | undefined): readonly string[] => Object.values(a?.tasks ?? {}).flatMap(writesOfTask);

/** The file of a record type's schema, as the data model names it: a few types share one under another name. */
export const schemaOf = (type: string): string =>
  readDataModel().records.find((r) => r.id === type)?.schema?.replace(/^.*\//, "").replace(/\.schema\.json$/, "") ?? type;

const without = (v: Values, field: string): Values => Object.fromEntries(Object.entries(v).filter(([k]) => k !== field));
const rec = (value: Values, fallback: string): Rec => ({ id: typeof value["id"] === "string" ? value["id"] : fallback, value });
const input = (r: Read, over: Values): Rec => rec({ ...r.good, ...over }, `the-${r.record.id}`);
/** What a run would read: each input there and good, unless `reads` says otherwise, and each record written, unless `writes` does. */
const facts = (s: Specification, reads: (_r: Read) => Rec | null, writes: ((_w: Write) => Values | null) | null): Facts => {
  const records = new Map<string, Rec[]>();
  // What is written takes the place of the record with its id, as a change to a record does.
  const put = (place: string, r: Rec, id: unknown = r.id) => records.set(place, [...(records.get(place) ?? []).filter((x) => x.id !== r.id && x.id !== id), r]);
  // More good records stand beside a good one. An input that is not good enough is so for all of its type.
  for (const r of s.reads) { const one = reads(r); if (one) for (const x of [one, ...(JSON.stringify(one.value) === JSON.stringify(r.good) ? r.also ?? [] : []).map((v) => rec(v, `the-${r.record.id}`))]) put(placeOf(r.record), x); }
  if (writes) for (const w of s.writes) { const one = writes(w); if (one) put(placeOf(w.record), rec(one, `the-${w.record.id}`), whole(s, w)["id"]); }
  return { today: "2026-01-02", records, met: new Set(), verdicts: new Map() };
};
const good = (r: Read): Rec => input(r, {});
/** The whole record a write leaves behind: for a change, the record read with the changed fields laid over it. */
export const whole = (s: Specification, w: Write): Values =>
  w.act === "create" ? w.example : { ...s.reads.find((r) => r.record.id === w.record.id)?.good, ...w.example };

/** What the activity must do before it is written as specified, one sentence each. Pure. */
export const heldTo = (id: string, s: Specification, now: Written): readonly string[] => {
  const out: string[] = [];
  for (const w of s.writes) {
    const said = now.outputs.some((o) => o.id === w.record.id || (isOwed(o) && ((o.owed === "decision" && w.record.id === "decision-record") || (o.owed === "request" && w.record.id === "request"))));
    if (!said) out.push(`its element does not say it leaves a ${w.record.id}`);
    if (!now.places.includes(placeOf(w.record))) out.push(`no task of it writes a ${w.record.id}`);
  }
  if (!now.activity) return [...out, `its program holds no activity ${id}`];
  const { entry, exit } = now.activity;
  if (!entry.holds(facts(s, good, null))) out.push("it does not open when everything it reads is there");
  else for (const r of s.reads) {
    const gone = entry.holds(facts(s, (x) => (x === r ? null : good(x)), null));
    if (r.needed && gone) out.push(`it opens with no ${r.record.id}`);
    if (!r.needed && !gone) out.push(`it does not open without a ${r.record.id}, which it can do without`);
    const poor = entry.holds(facts(s, (x) => (x === r ? input(x, x.poor.like) : good(x)), null));
    const stops = "wait" in r.poor.then || "ask" in r.poor.then;
    if (stops && poor) out.push(`it opens on a ${r.record.id} that is not good enough: ${r.poor.when}`);
    if (!stops && !poor) out.push(`it does not open on a ${r.record.id} it could go on with: ${r.poor.when}`);
  }
  const done = exit.check(facts(s, good, (w) => whole(s, w)));
  if (!done.ok) return [...out, `it is not met by the records it should leave: ${done.why}`];
  if (exit.check(facts(s, good, null)).ok) out.push("it is met with nothing written");
  for (const w of s.writes) for (const f of Object.keys(w.fields)) {
    // Taking the only new field from a change not due every time leaves the record as it was read, which is allowed.
    const read = w.act === "modify" && w.only_when !== undefined ? s.reads.find((r) => r.record.id === w.record.id)?.good : undefined;
    if (read && Object.keys(w.fields).every((k) => k === f ? read[k] === undefined : JSON.stringify(whole(s, w)[k]) === JSON.stringify(read[k]))) continue;
    const v = exit.check(facts(s, good, (x) => (x === w ? without(whole(s, x), f) : whole(s, x))));
    if (v.ok) out.push(`it is met by a ${w.record.id} with no ${f}`);
    else if (!v.why.includes(f)) out.push(`a ${w.record.id} with no ${f} is sent back without naming ${f}`);
  }
  for (const w of s.writes.filter((x) => x.only_when !== undefined)) {
    if (!exit.check(facts(s, good, (x) => (x === w ? null : whole(s, x)))).ok) out.push(`it is not met without a ${w.record.id}, which is only due when ${w.only_when}`);
  }
  // A type it also writes is left out: once the activity has written one, nothing shows that none was there to read.
  for (const r of s.reads.filter((x) => !x.needed && !s.writes.some((w) => w.record.id === x.record.id))) {
    const v = exit.check(facts(s, (x) => (x === r ? null : good(x)), (w) => whole(s, w)));
    if (!v.ok || !v.lowers) out.push(`it does not say it was done without a ${r.record.id}`);
  }
  return out;
};

const sameAs = (v: Values, like: Values): boolean => Object.entries(like).every(([k, x]) => JSON.stringify(v[k]) === JSON.stringify(x));
/** The smallest activity that would hold, made from the specification alone. */
export const built = (s: Specification): Written => {
  const at = (f: Facts, r: Read) => f.records.get(placeOf(r.record)) ?? [];
  const poor = (r: Read) => ("wait" in r.poor.then || "ask" in r.poor.then ? r.poor.like : null);
  return {
    outputs: s.writes.map((w) => w.record),
    places: s.writes.map((w) => placeOf(w.record)),
    activity: {
      entry: { says: s.leaves, reads: s.reads.map((r) => placeOf(r.record)), holds: (f) => s.reads.every((r) => {
        const there = at(f, r), bad = poor(r);
        return (!r.needed || there.length > 0) && (bad === null || !there.some((x) => sameAs(x.value, bad)));
      }) },
      exit: { says: s.leaves, reads: s.writes.map((w) => placeOf(w.record)), check: (f) => {
        for (const w of s.writes) {
          const found = f.records.get(placeOf(w.record))?.find((x) => x.id === whole(s, w)["id"] || x.id === `the-${w.record.id}`);
          if (!found && w.only_when !== undefined) continue;
          if (!found) return { ok: false, why: `no ${w.record.id}` };
          const before = w.act === "modify" ? s.reads.find((r) => r.record.id === w.record.id)?.good : undefined;
          const untouched = before !== undefined && Object.keys(w.fields).every((k) => JSON.stringify(found.value[k]) === JSON.stringify(before[k]));
          if (untouched && w.only_when !== undefined) continue;
          const lacks = Object.keys(w.fields).filter((k) => found.value[k] === undefined);
          if (lacks.length) return { ok: false, why: `${found.id} has no ${lacks.join(", ")}` };
          if (untouched) return { ok: false, why: `${found.id} stands as it was read` };
        }
        const gone = s.reads.filter((r) => !r.needed && !s.writes.some((w) => w.record.id === r.record.id) && !at(f, r).length).map((r) => r.record.id);
        return { ok: true, why: s.leaves, ...(gone.length ? { lowers: `done with no ${gone.join(" and no ")}` } : {}) };
      } },
    },
  };
};
