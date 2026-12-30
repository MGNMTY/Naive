// The question a person answers on each approved claim: should a supplier pay back what it cost, and which one. No case
// names the supplier of the part that failed, so every supplier that may have delivered is an option and the person picks.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, pathOf, record } from "../../../activity-tasks.ts";
import { approvedClaims, context, RECOVERY_DECISION, spentOn } from "../../warranty-claims.ts";

export const costsToRecover = (f: Facts): readonly Rec[] => {
  const suppliers = held(f, Supplier).filter((s) => s.status !== "candidate").toSorted((a, b) => (a.id < b.id ? -1 : 1));
  if (!suppliers.length) return [];
  return approvedClaims(f).filter(({ claim }) => claim.root_cause).map(({ claim, decision }) => ({ claim, decision, cost: spentOn(f, claim) })).map(({ claim, decision, cost }) => record({
    id: `${RECOVERY_DECISION}${claim.id}`, question: `Should a supplier pay back what the warranty claim ${claim.id} cost, and which one?`, options: [...suppliers.map((s) => s.id), "no claim"], status: "open",
    reasons: [
      context(`Why ${claim.product ?? "it"} failed: ${claim.root_cause}`, pathOf(SupportCase, claim.id)),
      context(`A person approved the claim, and ${cost === undefined ? "it does not say yet what it cost" : `it cost ${cost}`}`, pathOf(DecisionRecord, decision.id)),
      ...suppliers.map((s) => context(`${s.id} is ${s.name}, which supplies ${s.supplies.join(", ")}`, pathOf(Supplier, s.id))),
    ],
  }));
};
