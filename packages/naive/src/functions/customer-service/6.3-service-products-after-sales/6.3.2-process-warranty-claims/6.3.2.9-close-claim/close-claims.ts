// How a claim ends once somebody decided it. The decision's own record says that it was rejected and when, so code writes
// a rejected claim down as refused. What was done about an approved one, and what it cost, is a person's to say.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { asClaim, claimShown, claimsOf, decisionOn, isOver, money, withFields, wrongDay, type Step } from "../claim-steps.ts";

/** The claims whose decision says something they do not: which one it is, and that they were refused. A claim that was approved after all is refused no longer. */
export const decidedOnRecord = (f: Facts): readonly Rec[] => claimsOf(f).flatMap((c) => {
  const d = isOver(c, f) ? undefined : decisionOn(f, c);
  if (!d) return [];
  const on = d.decided_at?.slice(0, 10), refused = d.answer === "reject" && !c.done && on !== undefined, undone = d.answer === "approve" && c.done?.what === "refused";
  return c.decision === d.id && !refused && !undone ? [] : [withFields(c, { decision: d.id, ...(refused ? { done: { what: "refused", on } } : undone ? { done: undefined } : {}) })];
});

export const DONE: Step = {
  needs: "somebody decided it", asks: "what was done about it",
  at: (c, f) => {
    if (isOver(c, f) || c.done) return "past";
    const answer = decisionOn(f, c)?.answer;
    return answer === "approve" ? "due" : answer === "reject" ? "past" : "early";
  },
};

export const WAS_DONE = `Was this claim settled with the customer? Say yes once it was, and give in done what was done and on what day: what is repaired, replaced, refunded or credited. Give in cost what the parts and the labour cost, when you know it. Money paid to the customer is not part of the cost. Say no if it is not done yet, and you are asked again.
Typed at the terminal, done is {"what":"repaired","on":"2026-12-01"} and cost is {"amount":35,"currency":"USD"}.`;
export const doneShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), on = decisionOn(f, c)?.decided_at?.slice(0, 10), gets = c.remedy?.what ?? c.asks_for;
  return `${claimShown(c, f)} The claim was approved${on ? ` on ${on}` : ""}. ${gets ? `The customer is to get a ${gets}. ` : ""}${c.approved_up_to ? `The work may cost up to ${money(c.approved_up_to)}.` : "Nobody agreed a sum for the work."}`;
};
export const doneWrong = (r: Rec, f: Facts): string | null => {
  const { done, failed_on } = asClaim(r);
  if (done?.what === "refused") return "done says refused, and this claim was approved. If it should be refused, change the decision";
  return wrongDay("the day it was done", done?.on, f, { day: failed_on, was: "the fault was found" });
};
