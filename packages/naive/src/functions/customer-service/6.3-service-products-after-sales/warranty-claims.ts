// The support case a claim under a warranty came in on: a case with the reason warranty. The decision on the claim carries
// the case's id, so each activity finds the decision of a claim and never the decision of another one. What the claim itself
// holds is in the warranty-claim record that 6.3.2 writes.

import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../records/types/warranty-claim.record.ts";
import { CLAIM_DECISION, held } from "../activity-tasks.ts";

export const RECOVERY_DECISION = "recover-";

/** One reason of a question: a fact, with the record it was read from. */
export const context = (claim: string, ref: string) => ({ claim, kind: "context", citations: [{ ref }] });

/** What a person answered on each claim that is decided, with the claim. */
export const decidedClaims = (f: Facts): readonly { readonly claim: SupportCase; readonly decision: DecisionRecord; readonly answer: "approve" | "reject" }[] => {
  const decisions = new Map(held(f, DecisionRecord).map((d) => [d.id, d]));
  return held(f, SupportCase).flatMap((claim) => {
    const decision = decisions.get(`${CLAIM_DECISION}${claim.id}`), answer = decision?.answer;
    return decision?.status === "decided" && (answer === "approve" || answer === "reject") ? [{ claim, decision, answer }] : [];
  });
};
export const approvedClaims = (f: Facts) => decidedClaims(f).filter((c) => c.answer === "approve");
/** What the business gave back on a claim's case, or undefined while it names no amount. An amount is never guessed. */
export const costOf = (claim: SupportCase): string | undefined => (claim.refund && claim.refund.amount > 0 ? `${claim.refund.amount} ${claim.refund.currency}` : undefined);
/** What settling a claim cost the business: the parts and labour on its warranty claim, or else what was given back on its case. */
export const spentOn = (f: Facts, claim: SupportCase): string | undefined => {
  const cost = held(f, WarrantyClaim).find((w) => w.case === claim.id && w.status !== "withdrawn" && w.cost)?.cost;
  return cost ? `${cost.amount} ${cost.currency}` : costOf(claim);
};
