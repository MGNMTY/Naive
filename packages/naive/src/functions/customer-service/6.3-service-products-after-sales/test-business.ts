// What the activity tests of 6.3 play a program on: records by type, on a day, and what the program then writes and asks.

import { allows, placeOf, raisedElsewhere } from "../../../engine/program/acts.ts";
import { placesOf, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { validateValue } from "../../../records/validate.ts";
import { computed, type Value } from "../silent-activities/shape.ts";

export type Business = ReadonlyMap<string, readonly Rec[]>;
export const business = (...held: readonly (readonly [RecordHandle, readonly Value[]])[]): Business =>
  new Map(held.map(([type, all]) => [placeOf(type), all.map((value) => ({ id: String(value["id"] ?? type.id), value }))]));
/** The same business with these records in place of the ones of that type. */
export const having = (b: Business, type: RecordHandle, all: readonly Value[]): Business => new Map([...b, ...business([type, all])]);
export const all = (b: Business, type: RecordHandle): readonly Rec[] => b.get(placeOf(type)) ?? [];

const facts = (records: Business, today: string): Facts => ({ today, records, met: new Set(), verdicts: new Map() });

/** One run of an activity on a day: what it wrote, what it asks a person to withdraw, whether it opened and was done, and the business after it. Each task sees only what it says it reads, and a write its act refuses throws. */
export const run = (program: Program, activity: string, before: Business, today = "2026-12-01") => {
  const a = program.activities[activity];
  if (!a) throw new TypeError(`${program.id} has no activity ${activity}`);
  const wrote: Rec[] = [], withdraw: string[] = [], opened = a.entry.holds(facts(before, today));
  let now = before;
  for (const [id, t] of opened ? Object.entries(a.tasks) : []) {
    const seen = facts(new Map([...now].filter(([place]) => placesOf(t).includes(place))), today);
    if (t.kind === "person") withdraw.push(...(seen.records.get(t.writes) ?? []).filter((r) => t.only?.(r, seen) ?? true).map((r) => r.id));
    if (t.kind !== "compute" || !t.act) continue;
    for (const rec of computed(t, seen)) {
      const there = now.get(t.writes) ?? [], was = there.find((r) => r.id === rec.id)?.value ?? null, may = allows(t.act, was, rec.value), theirs = raisedElsewhere(t.act, was, id);
      const valid = validateValue(t.act.record.schema, rec.value);
      if (may.go === "refuse" || theirs !== null || valid.status !== 0) throw new TypeError(`${id} may not write ${rec.id}: ${may.go === "refuse" ? may.why : theirs ?? valid.stdout + valid.stderr}`);
      if (may.go === "there-already") continue;
      wrote.push(rec);
      now = new Map(now).set(t.writes, [...there.filter((r) => r.id !== rec.id), rec]);
    }
  }
  return { opened, wrote, withdraw, done: opened && a.exit.check(facts(now, today)).ok, after: now };
};
export const idsOf = (recs: readonly Rec[]): readonly string[] => recs.map((r) => r.id).toSorted();
/** The whole text of the record with this id, to look for words in. */
export const textOf = (recs: readonly Rec[], id: string): string => JSON.stringify(recs.find((r) => r.id === id)?.value ?? null);
