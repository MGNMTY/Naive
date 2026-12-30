// The question a person answers on each warranty claim: is it covered. It opens once its support case says why the
// product failed, and it shows that cause and the day of the sale, which is what a warranty is read against. A case with no
// cause yet gets no question until a person writes the cause on it. A claim with no sale is asked about all the same, so the person can ask for proof.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { CLAIM_DECISION, held, pathOf, record } from "../../../activity-tasks.ts";
import { context } from "../../warranty-claims.ts";

/** What the sale of a claim shows: the day, and what a person should know before they count from it. */
const saleOf = (claim: SupportCase, sales: readonly SalesOrder[]) => {
  const sale = sales.find((s) => s.id === claim.order);
  if (!sale) return context(claim.order ? `The claim names order ${claim.order}, and no sale was found` : "The claim names no order, so no sale was found", pathOf(SupportCase, claim.id));
  const other = sale.customer !== undefined && claim.customer !== undefined && sale.customer !== claim.customer;
  return context(`Sold on ${sale.issue_date} as order ${sale.id}${sale.status === "void" ? ", and the sale is void" : ""}${other ? `, to ${sale.customer} and not to ${claim.customer}, who claims` : ""}`, pathOf(SalesOrder, sale.id));
};

export const claimsToDecide = (f: Facts): readonly Rec[] => {
  const sales = held(f, SalesOrder);
  return held(f, SupportCase).filter((c) => c.reason === "warranty" && c.root_cause).map((c) => record({
    id: `${CLAIM_DECISION}${c.id}`, question: `Is this claim covered by the warranty? ${c.summary}`, options: ["approve", "reject"], status: "open",
    reasons: [context(`Why ${c.product ?? "it"} failed: ${c.root_cause}`, pathOf(SupportCase, c.id)), saleOf(c, sales)],
  }));
};
