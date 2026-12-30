// The most the work on a claim may cost, agreed before it starts. Only a repair or a replacement is work: money back is
// a payment, which 6.3.2.8 asks for. A claim nobody is sure is covered gets no sum yet.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { asClaim, claimShown, faultShown, isSettled, type Step } from "../claim-steps.ts";

export const WORK: Step = {
  needs: "it is covered and says who answers for the fault", asks: "how much the work may cost",
  at: (c, f) => {
    if (isSettled(c, f) || c.approved_up_to || c.cover?.covered === "no" || c.asks_for === "refund" || c.asks_for === "credit") return "past";
    return c.responsible && c.asks_for && c.cover?.covered === "yes" ? "due" : "early";
  },
};

export const MAY_COST = `How much may the work on this claim cost? Say yes to agree to a sum, and give in approved_up_to the most it may cost. Give in remedy what the customer gets, when you know: what is repair, replacement, refund or credit, and meanwhile is what they get until it is done, such as a loan unit. Leave out remedy if it is not settled. Say no if you do not agree to a sum yet, and you are asked again.
Typed at the terminal, approved_up_to is {"amount":40,"currency":"USD"} and remedy is {"what":"repair","meanwhile":"a loan unit"}.`;
export const workShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), by = c.responsible;
  return `${claimShown(c, f)} They ask for a ${c.asks_for}. ${faultShown(c)} The examination found: ${c.investigation?.found ?? "nothing anybody wrote down"}. The ${by?.who === "supplier" && by.supplier ? `supplier ${by.supplier}` : by?.who} answers for it: ${by?.why}.`;
};
