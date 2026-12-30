// Plays one activity of a 6.5 program on any day, for the tests of this process group. The player of
// silent-activities/shape.ts plays on one day and says what was written; this one also says how the activity ends and
// whom it asks to withdraw something. It holds each write to its act, as the runner does.

import { allows, placeOf, raisedElsewhere } from "../../../engine/program/acts.ts";
import { placesOf, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { validateValue } from "../../../records/validate.ts";
import { computed, type Records, type Value } from "../silent-activities/shape.ts";

export const given = (...all: readonly (readonly [RecordHandle, readonly Value[]])[]): Records =>
  new Map(all.map(([type, values]) => [placeOf(type), values.map((value) => ({ id: String(value["id"]), value }))]));
/** The same records with some of one type added, or put in the place of those with their ids. */
export const having = (records: Records, type: RecordHandle, ...values: readonly Value[]): Records => {
  const ids = new Set(values.map((v) => v["id"])), place = placeOf(type);
  return new Map(records).set(place, [...(records.get(place) ?? []).filter((r) => !ids.has(r.id)), ...values.map((value) => ({ id: String(value["id"]), value }))]);
};
/** The same records without these. */
export const lacking = (records: Records, type: RecordHandle, ...ids: readonly string[]): Records =>
  new Map(records).set(placeOf(type), (records.get(placeOf(type)) ?? []).filter((r) => !ids.includes(r.id)));

export type Played = {
  readonly wrote: readonly Value[];
  readonly after: Records;
  /** The records a person is asked to withdraw. */
  readonly asks: readonly string[];
  readonly ends: "waits" | "done" | "not done";
};
export const playOn = (program: Program, id: string, today: string, records: Records): Played => {
  const a = program.activities[id], after = new Map(records), wrote: Value[] = [], asks: string[] = [];
  if (!a) throw new TypeError(`${program.id} has no activity ${id}`);
  const facts = (all: Records): Facts => ({ today, records: all, met: new Set(), verdicts: new Map() });
  if (!a.entry.holds(facts(after))) return { wrote, after, asks, ends: "waits" };
  for (const [name, t] of Object.entries(a.tasks)) {
    if (t.kind !== "compute" && t.kind !== "person") continue;
    const places = new Set(placesOf(t)), seen = facts(new Map([...after].filter(([place]) => places.has(place)))), there = after.get(t.writes) ?? [];
    if (t.kind === "person") { asks.push(...there.filter((r) => t.only?.(r, seen) ?? true).map((r) => r.id)); continue; }
    for (const rec of computed(t, seen)) {
      const now: readonly Rec[] = after.get(t.writes) ?? [], was = now.find((r) => r.id === rec.id)?.value ?? null, may = t.act ? allows(t.act, was, rec.value) : null;
      if (!t.act || !may || may.go === "refuse" || raisedElsewhere(t.act, was, name)) throw new TypeError(`${name} may not write ${rec.id}`);
      if (may.go === "there-already") continue;
      const valid = validateValue(t.act.record.schema, rec.value);
      if (valid.status !== 0) throw new TypeError(`${rec.id}: ${valid.stdout}${valid.stderr}`);
      wrote.push(rec.value);
      after.set(t.writes, [...now.filter((r) => r.id !== rec.id), rec]);
    }
  }
  return { wrote, after, asks, ends: a.exit.check(facts(after)).ok ? "done" : "not done" };
};
/** Some fields of each record written, as rows to compare. */
export const rows = (wrote: readonly Value[], ...fields: readonly string[]): readonly (readonly unknown[])[] => wrote.map((v) => fields.map((k) => v[k]));
