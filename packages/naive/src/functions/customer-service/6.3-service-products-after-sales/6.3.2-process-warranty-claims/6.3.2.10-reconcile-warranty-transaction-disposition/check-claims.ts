// The last look at a claim: whether what was done and what it cost match what was agreed. A plain yes says that all of it
// matches, and that ends the claim. A claim with a difference stays open for whoever follows it up, and a person is asked
// about it again on a later day.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { asClaim, claimShown, decisionOn, isOver, money, wrongDay, type Claim, type Step } from "../claim-steps.ts";

export const CHECK: Step = {
  needs: "it says what was done", asks: "whether the claim matches its records",
  at: (c, f) => (isOver(c, f) || (c.checked && (!c.checked.differs || c.checked.on >= f.today)) ? "past" : c.done ? "due" : "early"),
};

export const MATCHES = `Does this claim match its records? Compare what was done and what it cost with what was agreed and with your bills. Say yes with nothing else when all of it matches, and the claim is finished. When something does not match, say yes and give in checked what differs, who follows it up in by, and the day in on. The claim then stays open. Say no if nobody has looked yet, and you are asked again.
Typed at the terminal, checked is {"on":"2026-12-01","by":"who-follows-up","differs":"The bill for the part is missing"}.`;
/** Whether the work cost more than was agreed, which the sums say when they are in one currency. */
const overrun = ({ cost, approved_up_to: most }: Claim): string => (cost && most && cost.currency === most.currency && cost.amount > most.amount ? " That is more than was agreed." : "");
export const checkShown = (r: Rec, f: Facts): string => {
  const c = asClaim(r), d = decisionOn(f, c), before = asClaim({ id: r.id, value: r.asked ?? r.value }).checked;
  const sums = c.done?.what === "refused" ? "" : ` ${c.cost ? `The work cost ${money(c.cost)}.` : "Nobody said what the work cost."} ${c.approved_up_to ? `It was allowed to cost up to ${money(c.approved_up_to)}.` : "Nobody agreed a sum for it."}${overrun(c)}`;
  return `${claimShown(c, f)}${d ? ` It was ${d.answer === "approve" ? "approved" : "rejected"}.` : ""} It was ${c.done?.what} on ${c.done?.on}.${sums}${before?.differs ? ` On ${before.on} something did not match, and ${before.by} follows it up: ${before.differs}.` : ""}`;
};
/** What the person said of the check now, and nothing when the record still says what it said before they were asked. */
const saidNow = (r: Rec): Claim["checked"] => { const now = asClaim(r).checked; return JSON.stringify(now) === JSON.stringify(r.asked?.["checked"]) ? undefined : now; };
export const checkWrong = (r: Rec, f: Facts): string | null => wrongDay("the day of the check", saidNow(r)?.on, f, { day: asClaim(r).done?.on, was: "it was done" });
/** What a yes writes: the check itself when the person gave none, and the end of the claim unless something differs. */
export const checkSays = (r: Rec, f: Facts, by: string) => {
  const checked = saidNow(r) ?? { on: f.today, by };
  return { checked, ...(checked.differs ? {} : { status: "resolved" }) };
};
