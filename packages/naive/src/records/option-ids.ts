// One id names one option on a decision (EE-211): a candidate's id is what a person answers with, so two under one id
// would make the answer mean whichever was written first. The router asks this of a decision record's write, and the
// decision doors (engine/decisions.ts) of a proposal, an approval and a merge. Pure.

import type { DecisionRecord } from "./types/records.d.ts";

/** Why a decision cannot be read by its options' ids: the first id two of its candidates share, a withdrawn one included because its id stays its own. Null when each has its own. */
export function sharedId(d: Partial<Pick<DecisionRecord, "id" | "candidates">>): { id: string; why: string } | null {
  const ids = (d.candidates ?? []).map((c) => c.id), id = ids.find((x, i) => ids.indexOf(x) !== i);
  return id === undefined ? null : { id, why: `${d.id} holds two options under the id ${id}, so ${id} would name either one: give each its own id` };
}
