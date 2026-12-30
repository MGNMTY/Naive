// 6.5.4.2: of the claims decided last month, the share that was approved, and for each product sold, how many claims came
// last month and how many units are out there. A claim is counted by the support case it came in on, one with
// the reason warranty.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { CLAIM_DECISION, held } from "../../../activity-tasks.ts";
import { grouped, lastFullMonth, taken, twoDecimals, within } from "../../monthly-measures.ts";

export const APPROVED = "warranty-claims-approved", CLAIMS = "warranty-claims";

export const approvedReadings = (f: Facts): readonly Rec[] => {
  const month = lastFullMonth(f.today), decided = held(f, DecisionRecord).filter((d) => d.id.startsWith(CLAIM_DECISION) && d.status === "decided" && within(d.decided_at, month));
  const share = decided.filter((d) => d.answer === "approve").length / decided.length;
  return taken(f, APPROVED, decided.length ? [{ value: twoDecimals(share), count: decided.length }] : []).map((t) => t.reading);
};

/** While a claim names no product, no product gets a figure, because one of them would be too low. */
export const claimReadings = (f: Facts): readonly Rec[] => {
  const month = lastFullMonth(f.today), claims = held(f, SupportCase).filter((c) => c.reason === "warranty" && within(c.opened, month));
  if (claims.some((c) => c.product === undefined)) return [];
  const sold = held(f, SalesOrder).filter((o) => o.status !== "draft" && o.status !== "void" && o.issue_date <= month.end).flatMap((o) => o.lines);
  const figures = grouped(sold, (l) => l.product).map(([entity, lines]) => ({ entity, value: claims.filter((c) => c.product === entity).length, count: lines.reduce((n, l) => n + l.quantity, 0) }));
  return taken(f, CLAIMS, figures.filter((x) => x.count > 0), { restsOn: (x) => x.value + (x.count ?? 0) }).map((t) => t.reading);
};
