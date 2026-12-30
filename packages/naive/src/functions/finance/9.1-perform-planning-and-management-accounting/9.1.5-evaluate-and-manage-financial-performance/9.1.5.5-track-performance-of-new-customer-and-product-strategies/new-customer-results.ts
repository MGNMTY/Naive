// How the customers who joined in the last year are doing (9.1.5.5). A customer joins in the month of their first bill.
// Stayed means they bought in the last month as much as in the month before or less, and grew means more.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { accountTypesOrGuess, billLines, currenciesOf, monthAfter, monthOf, monthsFrom, net, postingsOf } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, needs, tidy, together, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** How many months a customer counts as new. */
const NEW_FOR = 12;

/** The figure for sales a goal gives, with the months it is for when it names a year or a quarter. */
interface Plan { readonly id: string; readonly target: number; readonly currency: string | undefined; /** Whether only sales to new customers count towards it. */ readonly fromNew: boolean; readonly cycle: Goal["cycle"] }
const isFigure = (target: string | number | undefined): boolean => target !== undefined && target !== "" && Number.isFinite(Number(target));
const plansOf = (f: Facts): readonly Plan[] => valuesOf(f, Goal).filter((g) => g.status !== "superseded" && g.status !== "proposed").flatMap((g) => {
  const about = (g.measures ?? []).filter((m) => isFigure(m.target) && /\b(sales|revenue|turnover|sold)\b/i.test(m.statement)), m = about.find((x) => x.primary) ?? about[0];
  return m ? [{ id: g.id, target: Number(m.target), currency: m.unit, fromNew: /\bnew\b/i.test(`${m.statement} ${g.statement}`), cycle: g.cycle }] : [];
});
const inCycle = (month: string, cycle: Goal["cycle"]): boolean => cycle === undefined || (Number(month.slice(0, 4)) === cycle.year && (cycle.quarter === undefined || Math.ceil(Number(month.slice(5, 7)) / 3) === cycle.quarter));

const money = (f: Facts): Worked => {
  const last = lastMonth(f.today), before = monthAfter(last, -1), first = monthAfter(last, 1 - NEW_FOR), inWindow = (m: string): boolean => m >= first && m <= last;
  const lines = billLines(f, "issued").flatMap((l) => l.customer && l.month <= last ? [{ ...l, customer: l.customer }] : []), joined = new Map<string, string>();
  for (const l of lines) if (!l.credits && l.month < (joined.get(l.customer) ?? "9")) joined.set(l.customer, l.month);
  const isNew = (customer: string): boolean => inWindow(joined.get(customer) ?? ""), isOlder = (customer: string): boolean => (joined.get(customer) ?? "9") < first;
  const all = postingsOf(f), typeOf = accountTypesOrGuess(f, all), costs = all.flatMap((p) => p.customer && typeOf(p) === "expense" && inWindow(p.month) ? [{ ...p, customer: p.customer }] : []), served = costs.filter((p) => !isOlder(p.customer));
  const traced = valuesOf(f, JournalEntry).length > 0 && (all.length === 0 || costs.length > 0), plans = plansOf(f), sales = lines.filter((l) => isNew(l.customer));
  const charges = valuesOf(f, SpendRegister).filter((s) => s.campaign && s.last_charged && inWindow(monthOf(s.last_charged)));

  const inCurrency = (currency: string): Worked => {
    const own = sales.filter((l) => l.currency === currency), total = sum(own.map((l) => l.amount)), win = sum(charges.filter((s) => s.currency === currency).map((s) => s.amount)), serve = traced ? net(served.filter((p) => p.currency === currency)) : null;
    const group = (month: string) => {
      const members = own.filter((l) => joined.get(l.customer) === month), bought = (customer: string, m: string): number => tidy(sum(members.filter((l) => l.customer === customer && l.month === m).map((l) => l.amount)));
      const moves = distinct(members.map((l) => l.customer)).filter((c) => bought(c, before) > 0).map((c) => bought(c, last) <= 0 ? "left" : bought(c, last) > bought(c, before) ? "grew" : "stayed"), many = (move: string): number => moves.filter((m) => m === move).length;
      return { sales: byName(monthsFrom(month, last), (m) => sum(members.filter((l) => l.month === m).map((l) => l.amount))), stayed: many("stayed"), grew: many("grew"), left: many("left") };
    };
    const reached = (p: Plan): number => sum((p.fromNew ? own : lines.filter((l) => l.currency === currency && inWindow(l.month))).filter((l) => inCycle(l.month, p.cycle)).map((l) => l.amount));
    return { notes: [], figures: {
      "Sales from each group of customers who joined together, period by period, and how many stayed, grew or left": byName(distinct(own.map((l) => joined.get(l.customer))), group),
      "What it cost to win and to serve them, and the profit left": { win, serve, left: serve === null ? null : total - win - serve },
      "How far each plan is from its target": Object.fromEntries(plans.filter((p) => p.currency === undefined || p.currency === currency).map((p) => [p.id, reached(p) - p.target])),
    } };
  };
  const currencies = currenciesOf(...lines.filter((l) => inWindow(l.month)), ...charges, ...served), worked = forEach(currencies, inCurrency), again = distinct(charges.filter((s) => s.cadence !== "one-time").map((s) => s.id)), other = plans.filter((p) => p.currency !== undefined && !currencies.includes(p.currency)).map((p) => p.id);
  return { ...worked, notes: [
    ...worked.notes,
    ...(traced ? [] : ["No cost in the ledger names a customer, so what it costs to serve them is not known."]),
    ...(again.length ? [`${listed(again)} is charged again and again, and only its last charge is counted.`] : []),
    ...(other.length ? [`${listed(other)} has a target in a currency the business did not sell in.`] : []),
  ] };
};

const reasons = (f: Facts): Worked => {
  const why = valuesOf(f, Opportunity).filter((o) => o.pipeline_stage === "won" || o.pipeline_stage === "lost").map((o) => o.outcome?.category ?? "unknown");
  return { notes: [], figures: { "How often each reason for winning or losing came up": byName(distinct(why), (r) => why.filter((w) => w === r).length) } };
};

export const newCustomerResults = {
  entry: both(
    needs(Goal, "a goal that gives a figure for sales", (_goals, f) => plansOf(f).length > 0),
    needs(Invoice, "sales bills that name the customer", (bills) => bills.some((i) => i.direction === "issued" && i.customer)),
    needs(Opportunity, "the deals that were won and lost"),
    needs(SpendRegister, "what the business is charged for"),
  ),
  exit: figuresOf("each group of new customers is followed", [Goal, Invoice, Opportunity, JournalEntry, SpendRegister, LedgerAccount], (f) => together(money(f), reasons(f))),
};
