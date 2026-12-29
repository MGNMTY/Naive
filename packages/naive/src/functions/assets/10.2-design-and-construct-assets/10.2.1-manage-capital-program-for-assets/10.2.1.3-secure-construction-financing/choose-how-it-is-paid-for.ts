// What 10.2.1.3 does: it puts to a person how each planned purchase that cash does not cover is paid for. When they answer
// that the business borrows, it asks Finance, who own loans, for one. A line that says already how it is paid for is left alone.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { answerTo, asking, deciding, entryOf, exitOf, refOf, settledDecision, settledRequest, tasksOf, type Wants } from "../../../ask-and-decide.ts";
import { cashFor, costOf, heldTo, linesOf, money, nameOf, type Planned, plansOf, sayingWhatWaits, standing, text } from "../../planned-purchases.ts";

/** The name of the request for the loan a decision chose, as every process names it (EE-609). */
const named = (decision: string): string => requestIdFor(FinancialInstrument, { type: DecisionRecord, id: decision });

const PAY = "pay-for-";
/** The ways to pay, by the id an answer names. */
const WAYS = { "cash-later": "wait until cash covers it", loan: "borrow for it", lease: "lease it", used: "buy a used one", rent: "rent it", defer: "do without for now" };

const all = (f: Facts): readonly Planned[] => linesOf(plansOf(f));
const unpaid = (f: Facts): readonly Planned[] => all(f).filter((p) => !text(p.line, "funding"));
const lacks = (f: Facts): string | null => {
  if (!all(f).length) return "a maintenance-plan lists a planned purchase";
  const open = unpaid(f), priced = open.filter((p) => costOf(p.line)), dated = priced.filter((p) => text(p.line, "need_by")), cash = cashFor(f, all(f));
  if (!open.length) return null;
  if (!priced.length) return "a planned purchase in the maintenance-plan has a cost";
  if (!dated.length) return "a planned purchase in the maintenance-plan has a day it is needed";
  return dated.some((p) => cash.has(p.line)) ? null : `a budget in ${costOf(dated[0]?.line ?? {})?.currency} covers the month ${String(dated[0]?.line["item"])} is needed`;
};
/** The purchases nothing could be asked about yet, and why. */
const waits = (f: Facts): readonly string[] => {
  const cash = cashFor(f, all(f));
  return unpaid(f).filter((p) => !cash.has(p.line)).map((p) => `${String(p.line["item"])} waits, because ${!costOf(p.line) ? "it has no cost yet" : !text(p.line, "need_by") ? "no day it is needed is on record" : "no budget it may use covers that month in its currency"}`);
};

const wants: Wants = (f) => {
  const lines = all(f), cash = cashFor(f, lines);
  return unpaid(f).flatMap((p) => {
    const cost = costOf(p.line), has = cash.get(p.line), id = `${PAY}${nameOf(f, PAY, lines, p)}`, now = standing(f, id);
    // A question that is open already is kept true when cash comes to cover it, because only a person takes one back.
    if (!cost || !has || now === "withdrawn" || (has.covers && now !== "open")) return [];
    const plan = refOf(MaintenancePlan, p.plan), budget = refOf(Budget, has.budget), opens = has.budget["opening_cash"] as { readonly amount: number }, by = String(p.line["need_by"]);
    return [{
      id, settled: settledDecision(`How is ${String(p.line["item"])} paid for, needed by ${by}?`, "spend-money", by),
      shows: {
        ways: WAYS, purchase: { ref: plan, ...p.line }, may_cite: [plan, budget],
        budget: { ref: budget, opening_cash: has.budget["opening_cash"], opens_with: money({ value: opens.amount, currency: cost.currency }), left_for_this_purchase: money(has.left), cash_covers_it: has.covers },
      },
      mustSay: [money(cost), money({ value: opens.amount, currency: cost.currency }), money(has.left), plan, budget],
    }];
  });
};
const decide = heldTo(deciding({
  title: "Put to a person how a purchase is paid for", reads: [MaintenancePlan, Budget], mayRead: [], wants, ids: PAY,
  words: "Give one candidate for each of the ways shown, with the way's own id, proposed by the agent assets-agent. Each says in `why` what that way costs, and names no price, rate or fee that is not shown. Give a reason for what the purchase costs, citing the plan, and one for what the budget opens with and what it leaves for this purchase, citing the budget. Write each sum as it is shown. Add nothing that is not shown, and choose nothing.",
}), Object.keys(WAYS), wants);

// The answer is what counts here, so a loan is asked for even when the plan already says that it is borrowed.
const wantsLoan: Wants = (f) => {
  const lines = all(f);
  return lines.flatMap((p) => {
    const name = nameOf(f, PAY, lines, p), cost = costOf(p.line), by = text(p.line, "need_by");
    if (!cost || answerTo(f, `${PAY}${name}`) !== "loan") return [];
    return [{
      id: named(`${PAY}${name}`), settled: settledRequest("10.2.1.3", "financial-instrument", f.today, [refOf(MaintenancePlan, p.plan), `${DecisionRecord.id}/${PAY}${name}`]),
      shows: { amount: money(cost), buys: p.line["item"], needed_by: by ?? "no day is on record" },
      mustSay: [money(cost), String(p.line["item"]), ...(by ? [by] : [])],
    }];
  });
};
const borrow = asking({
  title: "Ask Finance for the loan", reads: [MaintenancePlan, DecisionRecord], mayRead: [], wants: wantsLoan, ids: named(PAY),
  words: "Say in `about` that a loan is asked for: the amount, what it buys and the day it is needed, each as it is shown. Name no lender, rate or term. Add nothing that is not shown.",
});

export const chooseHowItIsPaidFor = activity({
  title: "Secure construction financing",
  entry: entryOf("a planned purchase has a cost and a day, and a budget covers that month", [MaintenancePlan, Budget], lacks),
  exit: sayingWhatWaits(exitOf("a person has said how each purchase that cash does not cover is paid for, and each loan is asked for", [MaintenancePlan, Budget], decide, borrow), waits),
  tasks: tasksOf("10.2.1.3", decide, borrow),
});
