// The request for a payment on each claim a person approved. A person grants the request, and that is the authorization.
// A claim that names no amount waits, because an amount is never guessed.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";
import { held, request } from "../../../activity-tasks.ts";
import { approvedClaims, costOf, decidedClaims } from "../../warranty-claims.ts";

export const claimsToPay = (f: Facts): readonly Rec[] => approvedClaims(f).flatMap(({ claim, decision }) => {
  const cost = costOf(claim);
  return cost === undefined ? [] : [request(f, "6.3.2.8", Payment, { type: DecisionRecord, id: decision.id }, [`support-case/${claim.id}`],
    `Pay ${claim.customer ?? "the claimant, whom the claim does not name,"} ${cost} for the warranty claim ${claim.id}`)];
});
/** Whether somebody decided the claims and none of them is owed money: it was rejected, or the customer gets a repair or a replacement. A claim that says neither waits for its amount. */
export const nothingToPay = (f: Facts): boolean => {
  const gets = new Map(held(f, WarrantyClaim).filter((c) => c.status !== "withdrawn").map((c) => [c.case, c.remedy?.what ?? c.asks_for]));
  return decidedClaims(f).length > 0 && approvedClaims(f).every(({ claim }) => costOf(claim) === undefined && ["repair", "replacement"].includes(gets.get(claim.id) ?? ""));
};
