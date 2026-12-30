// The claims the business makes on its suppliers, as both activities of 6.3.3 read them: which decision and which case a
// claim came from, and what a person has to know about it before they answer. Pure.

import type { Check, Facts, Rec } from "../../../../engine/program/program.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import type { SupplierRecoveryClaim } from "../../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { held } from "../../activity-tasks.ts";
import { RECOVERY_DECISION } from "../warranty-claims.ts";

const CLAIM = "recovery-";
export const claimIdFor = (of: string): string => `${CLAIM}${of}`;
/** The case a claim was started from, by its id. A claim a person named otherwise came from none that is known. */
export const caseOf = (claim: string): string | undefined => (claim.startsWith(CLAIM) ? claim.slice(CLAIM.length) : undefined);

/** Each case for which a person chose a supplier to claim from. The answer "no claim" names none. */
export const chosenSuppliers = (f: Facts) => held(f, DecisionRecord).filter((d) => d.status === "decided" && d.id.startsWith(RECOVERY_DECISION)).flatMap((decision) => {
  const supplier = held(f, Supplier).find((s) => s.id === decision.answer);
  return supplier ? [{ decision, supplier, of: decision.id.slice(RECOVERY_DECISION.length) }] : [];
});

type Goods = NonNullable<SupplierRecoveryClaim["goods"]>;
type Costs = NonNullable<SupplierRecoveryClaim["costs"]>;
export const goodsInWords = (goods: Goods | undefined): string => goods?.length
  ? goods.map((g) => `${g.count} of ${g.what}${g.part_number === undefined ? "" : `, part number ${g.part_number}`}${g.ids?.length ? `, serial or batch ${g.ids.join(" and ")}` : ""}`).join("; ")
  : "no part is written down yet";
/** What the costs come to, each currency by itself, or null while there are none. */
export const claimedSum = (costs: Costs | undefined): string | null => {
  const sums = new Map<string, number>();
  for (const { sum } of costs ?? []) sums.set(sum.currency, (sums.get(sum.currency) ?? 0) + sum.amount);
  return sums.size ? [...sums].map(([currency, amount]) => `${Number(amount.toFixed(2))} ${currency}`).join(" and ") : null;
};

/** Done when nothing of these is left to do. */
export const noneLeft = (says: string, reads: readonly RecordHandle[], left: (_f: Facts) => readonly Pick<Rec, "id">[], lacks: string): Check => ({
  says, reads: reads.map(placeOf),
  check: (f) => { const ids = left(f).map((r) => r.id); return ids.length ? { ok: false, why: `${lacks} ${ids.join(", ")}` } : { ok: true, why: says }; },
});
