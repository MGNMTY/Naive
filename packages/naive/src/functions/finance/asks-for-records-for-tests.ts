// A small business as an activity that asks reads it, for the tests of Internal controls (9.8) and Taxes (9.9).
import { equal } from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts } from "../../engine/program/program.ts";
import type { Request } from "../../records/types/request.record.ts";
import { validateValue } from "../../records/validate.ts";
import { raise, update, type Asker } from "./asks-for-records.ts";
import { type Rec, TEST_NOW } from "./silent-activities/example.ts";

/** The records of a business. Each has to be one its schema takes, or the test would prove nothing. */
export const factsOf = (...all: readonly Rec[]): Facts => {
  const records = new Map<string, { id: string; value: Record<string, unknown> }[]>();
  for (const r of all) {
    const checked = validateValue(r.record.schema, r.value);
    equal(checked.status, 0, `${r.record.id} ${r.id}: ${checked.stdout}${checked.stderr}`);
    records.set(placeOf(r.record), [...records.get(placeOf(r.record)) ?? [], { id: r.id, value: { ...r.value } }]);
  }
  return { today: TEST_NOW, records, met: new Set(), verdicts: new Map() };
};
/** The requests code would raise now, and those it would bring up to date, by id with their words. */
export const asks = (a: Asker, f: Facts): { readonly raised: Readonly<Record<string, unknown>>; readonly updated: Readonly<Record<string, unknown>> } => {
  const words = (rs: ReturnType<ReturnType<typeof raise>["compute"]>) => Object.fromEntries(rs.map((r) => [r.id, r.value["about"]]));
  return { raised: words(raise(a, "raise").compute(f)), updated: words(update(a, "update").compute(f)) };
};
/** What a first run raised, as it stands after a person has answered it or before. */
export const raisedBy = (a: Asker, f: Facts, status: Request["status"] = "requested"): readonly { readonly id: string; readonly value: Readonly<Record<string, unknown>> }[] =>
  raise(a, "raise").compute(f).map((r) => ({ id: r.id, value: { ...r.value, status } }));
/** The same business with these requests in it. */
export const withRequests = (f: Facts, place: string, requests: ReturnType<typeof raisedBy>): Facts => ({ ...f, records: new Map([...f.records, [place, [...f.records.get(place) ?? [], ...requests.map((r) => ({ id: r.id, value: { ...r.value } }))]]]) });
