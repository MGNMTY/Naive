// A small business as Finance's activities read it, for the tests of General accounting (9.3) and Fixed asset projects (9.4).
// The businesses start from the worked examples of the specification and are changed from there.
import { equal } from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Task } from "../../engine/program/program.ts";
import { Request } from "../../records/types/request.record.ts";
import { validateValue } from "../../records/validate.ts";
import type { Example, Rec } from "./silent-activities/example.ts";

type Values = Readonly<Record<string, unknown>>;
type Kept = NonNullable<ReturnType<Facts["records"]["get"]>>[number];
const TODAY = "2026-03-02";
/** The records of a business. Each has to be one its schema takes, or the test would prove nothing. */
export const factsOf = (...all: readonly Rec[]): Facts => {
  const records = new Map<string, readonly Kept[]>();
  for (const { record, id, value } of all) {
    const kept: Record<string, unknown> = JSON.parse(JSON.stringify(value)), checked = validateValue(record.schema, kept), place = placeOf(record);
    equal(checked.status, 0, `${record.id} ${id}: ${checked.stdout}${checked.stderr}`);
    records.set(place, [...records.get(place) ?? [], { id, value: kept }]);
  }
  return { today: TODAY, records, met: new Set(), verdicts: new Map() };
};
/** A record with some fields changed. A new id makes it another record of the same kind. */
export const but = (r: Rec, change: Values): Rec => ({ ...r, id: typeof change["id"] === "string" ? change["id"] : r.id, value: { ...r.value, ...change } });
/** One record of an example, by its id. */
export const from = (e: Example, id: string): Rec => {
  const found = e.business.find((r) => r.id === id);
  if (!found) throw new Error(`the example has no ${id}`);
  return found;
};
/** The business of an example without the records named. */
export const without = (e: Example, ...ids: readonly string[]): readonly Rec[] => e.business.filter((r) => !ids.includes(r.id));

/** What code's tasks write one after the other, and the business after them. A model's tasks are not run here. */
export const runs = (f: Facts, tasks: Readonly<Record<string, Task>>): { readonly wrote: Readonly<Record<string, Values>>; readonly after: Facts } => {
  let after = f;
  const wrote: Record<string, Values> = {};
  for (const task of Object.values(tasks)) if (task.kind === "compute") for (const r of task.compute(after)) {
    wrote[r.id] = r.value;
    const others = (after.records.get(task.writes) ?? []).filter((x) => x.id !== r.id);
    after = { ...after, records: new Map([...after.records, [task.writes, [...others, r]]]) };
  }
  return { wrote, after };
};
/** The same requests over another business, with the state a person gave each. */
export const carried = (asked: Facts, to: Facts, status: Request["status"] = "requested"): Facts =>
  ({ ...to, records: new Map([...to.records, [placeOf(Request), (asked.records.get(placeOf(Request)) ?? []).map((r) => ({ ...r, value: { ...r.value, status } }))]]) });
/** What one field of each record written says. */
export const each = (wrote: Readonly<Record<string, Values>>, field: string): Values => Object.fromEntries(Object.entries(wrote).map(([id, value]) => [id, value[field]]));
