// The exit of an activity that writes what its records call for: it passes when nothing is owed, which it works out by
// looking at the records again. So a write the door refused leaves the activity unmet, and a run that had nothing to write is met.

import { placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import type { Check, Facts } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Waits } from "./what-an-activity-writes.ts";

/** Every record of a type, for an exit check, which is a plain function and so cannot yield `held`. */
export const valuesOf = <T>(facts: Facts, type: TypedHandle<T>): readonly T[] => (facts.records.get(placeOf(type)) ?? []).map((r) => r.value as T);

/** What an exit found: what should have been written and was not, a sentence each, and what waits on a record. */
export type Left = { readonly owed: readonly string[]; readonly waits: readonly Waits[] };

/** The exit that passes when nothing is owed. What waits does not hold the activity open, but the run says it and is graded lower. */
export const nothingOwed = (says: string, reads: readonly RecordHandle[], left: (_f: Facts) => Left): Check => ({
  says,
  reads: reads.map(placeOf),
  check: (f) => {
    const { owed, waits } = left(f);
    return owed.length ? { ok: false, why: owed.join(" ") } : { ok: true, why: says, ...(waits.length ? { lowers: waits.map((w) => w.why).join(" ") } : {}) };
  },
});
