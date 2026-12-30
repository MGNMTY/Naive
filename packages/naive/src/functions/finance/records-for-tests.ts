// How the tests of Finance's programs hand a rule the records of a small business, run what code writes, and read back what
// an exit check said. The businesses start from the worked examples of the specification and are changed from there.
import assert from "node:assert/strict";
import { Effect } from "effect";
import { equal } from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Program, Rec, Task } from "../../engine/program/program.ts";
import type { Policy } from "../../records/types/policy.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { validateValue } from "../../records/validate.ts";
import { raise, update, type Asking } from "./asks-for-records.ts";
import type { Example, Rec as Made } from "./silent-activities/what-an-activity-writes.ts";

type Values = Readonly<Record<string, unknown>>;
export const money = (currency: string) => (value: number): { value: number; currency: string } => ({ value, currency });
/** What a run on this day would read when these are all the records there are. Each has to be one its schema takes, or the test would prove nothing. */
export const factsOf = (today: string, ...made: readonly Made[]): Facts => {
  const records = new Map<string, readonly Rec[]>();
  for (const { record, id, value } of made) {
    const kept: Record<string, unknown> = JSON.parse(JSON.stringify(value)), checked = validateValue(record.schema, kept), place = placeOf(record);
    equal(checked.status, 0, `${record.id} ${id}: ${checked.stdout}${checked.stderr}`);
    records.set(place, [...records.get(place) ?? [], { id, value: kept }]);
  }
  return { today, records, met: new Set(), verdicts: new Map() };
};
/** A record with some fields changed. A new id makes it another record of the same kind. */
export const but = (r: Made, change: Values): Made => ({ ...r, id: typeof change["id"] === "string" ? change["id"] : r.id, value: { ...r.value, ...change } });
/** One record of an example, by its id. */
export const from = (e: Example, id: string): Made => {
  const found = e.business.find((r) => r.id === id);
  if (!found) throw new Error(`the example has no ${id}`);
  return found;
};
/** The business of an example without the records named. */
export const without = (e: Example, ...ids: readonly string[]): readonly Made[] => e.business.filter((r) => !ids.includes(r.id));

/** What a code step made. It may be an Effect since a step can fail with a reason, and none of Finance's steps read here is one. */
const madeNow = (made: ReturnType<Extract<Task, { readonly kind: "compute" }>["compute"]>): readonly Rec[] => {
  assert.ok(!Effect.isEffect(made), "a step that is an Effect is run, not read");
  return made;
};
/** What code's tasks write one after the other, and the business after them. A model's tasks are not run here. */
export const runs = (f: Facts, tasks: Readonly<Record<string, Task>>): { readonly wrote: Readonly<Record<string, Values>>; readonly after: Facts } => {
  let after = f;
  const wrote: Record<string, Values> = {};
  for (const task of Object.values(tasks)) if (task.kind === "compute") for (const r of madeNow(task.compute(after))) {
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

/** The requests code would raise now, and those it would bring up to date, by id with their words. */
export const asks = (a: Asking, f: Facts): { readonly raised: Values; readonly updated: Values } => {
  const words = (rs: readonly Rec[]) => Object.fromEntries(rs.map((r) => [r.id, r.value["about"]]));
  return { raised: words(madeNow(raise(a, "raise").compute(f))), updated: words(madeNow(update(a, "update").compute(f))) };
};
/** What a first run raised, as it stands after a person has answered it or before. */
export const raisedBy = (a: Asking, f: Facts, status: Request["status"] = "requested"): readonly Rec[] => madeNow(raise(a, "raise").compute(f)).map((r) => ({ id: r.id, value: { ...r.value, status } }));
/** The same business with these requests in it. */
export const withRequests = (f: Facts, place: string, requests: readonly Rec[]): Facts => ({ ...f, records: new Map([...f.records, [place, [...f.records.get(place) ?? [], ...requests]]]) });

/** An approved policy that is in force all year, with these limits. */
export const policyOf = (id: string, topic: Policy["topic"], limits: NonNullable<Policy["limits"]>, rule = "Ask first"): Policy => ({
  id, status: "approved", title: id, topic, purpose: "Say what is allowed", scope: "The whole business", owner: "lee", rules: [{ id: "rule", text: rule }], limits, effective_from: "2025-01-01", review_date: "2027-01-01",
});
/** What an activity waits for before it starts, or an empty text when nothing is lacking. */
export const waitsFor = (p: Program, id: string, f: Facts): string => p.activities[id]?.entry.lacks?.(f) ?? "";
/** What an activity says once it is done, and what it had to leave out. */
export const saidBy = (p: Program, id: string, f: Facts): { readonly ok: boolean; readonly why: string; readonly lowers?: string } => {
  const exit = p.activities[id]?.exit;
  return exit ? exit.check(f) : { ok: false, why: `there is no activity ${id}` };
};
