// The request for an agreement with each supplier a person chose to claim from. It names the recall of the same product
// when there is one, because the units of a recall are claimed with it.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Recall } from "../../../../../records/types/recall.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, request } from "../../../activity-tasks.ts";
import { RECOVERY_DECISION } from "../../warranty-claims.ts";

/** The recalls a claim falls under: the one its case names, or those of its product. When the case cannot be read, a recall counts only when it is the only one. */
const recallsOf = (f: Facts, claim: string): readonly Recall[] => {
  const live = held(f, Recall).filter((r) => r.status !== "withdrawn"), about = held(f, SupportCase).find((c) => c.id === claim);
  if (!about) return live.length === 1 ? live : [];
  return live.filter((r) => (about.recall === undefined ? r.product === about.product : r.id === about.recall));
};

export const claimsToAgree = (f: Facts): readonly Rec[] => held(f, DecisionRecord).filter((d) => d.status === "decided" && d.id.startsWith(RECOVERY_DECISION)).flatMap((d) => {
  const supplier = held(f, Supplier).find((s) => s.id === d.answer), claim = d.id.slice(RECOVERY_DECISION.length);
  if (!supplier) return [];
  const recalls = recallsOf(f, claim), units = recalls.map((r) => (r.units === undefined ? `the recall ${r.id}` : `${r.units} units of the recall ${r.id}`));
  return [request(f, "6.3.3.2", Contract, { type: DecisionRecord, id: d.id }, [`supplier/${supplier.id}`, ...recalls.map((r) => `recall/${r.id}`)],
    `Agree with ${supplier.name} what it pays back for the warranty claim ${claim}${units.length ? `, and for ${units.join(" and ")}` : ""}`)];
});
