// How the tests of Finance's programs hand a rule the records of a small business, and read back what an exit check said.
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Program, Rec } from "../../engine/program/program.ts";
import type { Policy } from "../../records/types/policy.record.ts";
import type { Rec as Made } from "./silent-activities/example.ts";

export const money = (currency: string) => (value: number): { value: number; currency: string } => ({ value, currency });
/** What a run on this day would read when these are all the records there are. */
export const factsOf = (today: string, ...made: readonly Made[]): Facts => {
  const records = new Map<string, Rec[]>();
  for (const { record, id, value } of made) records.set(placeOf(record), [...(records.get(placeOf(record)) ?? []), { id, value: { ...value } }]);
  return { today, records, met: new Set(), verdicts: new Map() };
};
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
