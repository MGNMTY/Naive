// The question of when to pay and when to collect (9.7.2.5): the first week cash runs short, what could move, and what each
// choice would do. Code works out all of it, and a model says only why each choice is possible and what speaks for or against.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { openBills, type Bill } from "../../bills.ts";
import { cashAfter, flowsIn, type Flow } from "../../cash-forecast.ts";
import { amountsIn, briefFor, cents, daysBetween, fromMinor, kept, leftOut, limitsOn, policiesInForce, ready, say, split, sum, todayOf, weekOf, without, wordsOnly, wrongWords, type Kept, type Period } from "../../treasury-records.ts";

/** A balance older than this may no longer be true (the specification's week). */
const FRESH_DAYS = 7;
/** How the ids of this activity's questions begin. */
export const CASH = "cash-";

interface Cash { readonly amount: number; readonly currency: string }
const cashOf = (f: Facts): Cash | null => { const c = kept(f, MoneySummary)[0]?.value.cash; return c ? { amount: fromMinor(c.amount, c.currency), currency: c.currency } : null; };

/** The payments planned for a bill, that have not left yet. */
const planned = (f: Facts, b: Bill): readonly { readonly on: string; readonly amount: number }[] => kept(f, Payment).flatMap(({ value: p }) =>
  p.invoice === b.id && ["draft", "submitted", "approved"].includes(p.status ?? "") && p.requested_execution_date && p.amount.currency === b.currency ? [{ on: p.requested_execution_date, amount: p.amount.value }] : []);
const billsIn = (f: Facts, currency: string): readonly Bill[] => openBills(f).filter((b) => b.currency === currency);

/** Cash in and out from the bills alone, for a business with no forecast: a payment on the day it is planned for, and the rest of a bill when it is due. */
const flowsOfBills = (f: Facts, currency: string): readonly Flow[] => billsIn(f, currency).flatMap((b) => {
  const today = todayOf(f), later = (d: string): string => (d < today ? today : d), pays = planned(f, b), rest = cents(b.owed - sum(pays.map((p) => p.amount)));
  // A customer who is late already is not counted on.
  if (b.bill.direction === "issued") return b.bill.due_date && b.bill.due_date >= today ? [{ period: weekOf(b.bill.due_date), amount: b.owed }] : [];
  return [...pays.map((p) => ({ period: weekOf(later(p.on)), amount: -p.amount })), ...(rest > 0 && b.bill.due_date ? [{ period: weekOf(later(b.bill.due_date)), amount: -rest }] : [])];
});

/** The first period that ends with less than nothing, and by how much. */
const shortfall = (f: Facts): { readonly period: Period; readonly short: number; readonly currency: string } | null => {
  const cash = cashOf(f);
  if (!cash) return null;
  const forecast = flowsIn(f, cash.currency), first = cashAfter(cash.amount, forecast.length ? forecast : flowsOfBills(f, cash.currency)).find((x) => x.cash < 0);
  return first ? { period: first.period, short: -first.cash, currency: cash.currency } : null;
};

/** One thing that could move: what it says, how much cash it frees by the end of the short period, and for how many days. */
interface Choice { readonly id: string; readonly label: string; readonly frees: number; readonly days: number | null }
const choicesOf = (f: Facts): readonly Choice[] => {
  const gap = shortfall(f);
  if (!gap) return [];
  const { period: { start, end }, short, currency } = gap, today = todayOf(f);
  // A bill in dispute is settled by talking about it, and not by moving its date.
  const movable = billsIn(f, currency).filter((b) => b.owed > 0 && b.bill.status !== "disputed");
  return [
    ...movable.flatMap((b): readonly Choice[] => {
      const { due_date: due, customer = "the customer" } = b.bill, id = `chase-${b.id}`;
      if (b.bill.direction !== "issued" || !due || (due >= today && due <= end)) return [];
      return due < today ? [{ id, label: `Ask ${customer} to pay ${b.owed} ${currency} now, which was due on ${due}`, frees: b.owed, days: null }]
        : [{ id, label: `Ask ${customer} to pay ${b.owed} ${currency} now and not on ${due}`, frees: b.owed, days: daysBetween(start, due) }];
    }),
    ...movable.flatMap((b): readonly Choice[] => {
      const { due_date: due, supplier = "the supplier" } = b.bill, early = planned(f, b).filter((p) => p.on <= end), amount = Math.min(b.owed, sum(early.map((p) => p.amount))), on = early.map((p) => p.on).toSorted()[0];
      return b.bill.direction === "received" && due && due > end && on ? [{ id: `delay-${b.id}`, label: `Pay ${supplier} ${amount} ${currency} on ${due} and not on ${on}`, frees: amount, days: daysBetween(on, due) }] : [];
    }),
    ...linesOf(f, currency, start).map(({ id, limit, rate }): Choice => { const draws = Math.min(short, limit); return { id: `draw-${id}`, label: `Draw ${draws} ${currency} on ${id} at ${rate} percent a year`, frees: draws, days: null }; }),
  ];
};
/** The credit lines that could be drawn on a day, each with its limit and rate. */
const linesOf = (f: Facts, currency: string, on: string): readonly { readonly id: string; readonly limit: number; readonly rate: number }[] => kept(f, FinancialInstrument).flatMap(({ id, value: i }) =>
  i.status === "active" && (i.kind === "loan" || i.kind === "credit-card") && i.limit?.currency === currency && i.limit.value > 0 && i.rate_percent !== undefined && (!i.maturity_date || i.maturity_date >= on) ? [{ id, limit: i.limit.value, rate: i.rate_percent }] : []);

/** What falls due by the end of the short period and what a miss costs. One that says nothing of it is taken as one that may not be late. */
const dutiesOf = (f: Facts): readonly Obligation[] => { const end = shortfall(f)?.period.end ?? ""; return kept(f, Obligation).map((o) => o.value).filter((o) => (o.status === "upcoming" || o.status === "missed") && o.due_date <= end); };
const leastCash = (f: Facts) => limitsOn(f, /least|minimum|lowest/i, /cash|balance|reserve/i);

/** Everything the question says that does not come from a model, or null when cash does not run short. */
const questionOf = (f: Facts) => {
  const gap = shortfall(f);
  if (!gap) return null;
  const { period, short, currency } = gap;
  return {
    id: `${CASH}${period.name.toLowerCase()}`, question: `Cash runs ${short} ${currency} short in ${period.name}. What should move?`,
    outcomes: choicesOf(f).map((c) => { const left = cents(c.frees - short); return { id: c.id, projected: `Cash ends the ${period.word} ${Math.abs(left)} ${currency} ${left < 0 ? "below" : "above"} nothing`, by: period.name }; }),
  };
};
const shownFor = (f: Facts) => {
  const gap = shortfall(f), currency = gap?.currency ?? "";
  return {
    short: gap && { period: gap.period.name, amount: gap.short, currency }, choices: choicesOf(f).map(({ id, label }) => ({ id, label })),
    bills: billsIn(f, currency).map(({ id, bill, owed }) => ({ id, direction: bill.direction, due_date: bill.due_date, payment_terms: bill.payment_terms, owed })),
    duties: dutiesOf(f).map((o) => ({ title: o.title, kind: o.kind, due_date: o.due_date, if_late: o.cure ?? "not-curable" })),
    credit_lines: linesOf(f, currency, gap?.period.start ?? ""), least_cash_to_keep: amountsIn(leastCash(f), currency).map((n) => `${n} ${currency}`),
    policy_rules: policiesInForce(f).flatMap((p) => p.value.rules.map((r) => r.text)),
  };
};
/** What the reasons have to hold: each duty with its day, each rate a choice would cost, and the least cash to keep. */
const mustSay = (f: Facts): readonly string[] => { const s = shownFor(f); return [...s.duties.flatMap((d) => [d.title, d.due_date]), ...s.credit_lines.map((l) => `${l.rate} percent`), ...s.least_cash_to_keep]; };

type Decision = Kept<DecisionRecord>["value"];
type Candidate = NonNullable<Decision["candidates"]>[number];
const mine = (f: Facts): Kept<DecisionRecord> | undefined => { const id = questionOf(f)?.id; return kept(f, DecisionRecord).find((d) => d.id === id); };
/** The choices a person added, or withdrew, are theirs and stay as they are. */
const theirs = (d: Decision | undefined): readonly Candidate[] => (d?.candidates ?? []).filter((c) => c.proposed_by.kind === "person" || c.withdrawn_by);
const wrongReasons = (f: Facts, reasons: Decision["reasons"]): string | null => wrongWords((reasons ?? []).map((r) => r.claim).join("\n"), mustSay(f), shownFor(f));
/** Whether an open question no longer says what the records say. A person's answer is never touched. */
const outdated = (f: Facts): boolean => {
  const d = mine(f)?.value, q = questionOf(f);
  if (!d || !q || d.status !== "open") return false;
  const kept = new Set(theirs(d).map((c) => c.id)), told = (d.candidates ?? []).filter((c) => !kept.has(c.id)).map((c) => `${c.id} ${c.label}`), now = choicesOf(f).filter((c) => !kept.has(c.id)).map((c) => `${c.id} ${c.label}`);
  return d.question !== q.question || JSON.stringify(told) !== JSON.stringify(now) || JSON.stringify(d.outcomes?.map((o) => [o.id, o.projected])) !== JSON.stringify(q.outcomes.map((o) => [o.id, o.projected])) || wrongReasons(f, d.reasons) !== null;
};

export const toAsk = (f: Facts): readonly Brief[] => {
  const q = questionOf(f), start = shortfall(f)?.period.start ?? "", today = todayOf(f);
  return !q || mine(f) ? [] : [{ about: q.id, inputs: shownFor(f), fixed: { ...q, status: "open", decides: { record: Payment.id }, due: `${start < today ? today : start}T00:00:00Z` } }];
};
export const toAskAgain = (f: Facts): readonly Brief[] => {
  const q = questionOf(f);
  if (!q || !outdated(f)) return [];
  return [{ about: q.id, inputs: shownFor(f), fixed: { ...without(mine(f)?.value, "candidates", "reasons"), ...q } }];
};
/** What a draft of the model says of each choice, by its id. */
const whys = (d: Rec): ReadonlyMap<string, string> => new Map((Array.isArray(d.value["candidates"]) ? d.value["candidates"] : []).flatMap((c: unknown): readonly [string, string][] =>
  typeof c === "object" && c !== null && "id" in c && "why" in c && typeof c.id === "string" && typeof c.why === "string" ? [[c.id, c.why]] : []));
export const refuseReasons = (d: Rec, f: Facts): string | null => {
  const brief = briefFor([...toAsk(f), ...toAskAgain(f)], d), said = whys(d), silent = choicesOf(f).find((c) => !said.get(c.id)?.trim());
  if (!brief) return `${d.id} is not the question to ask now`;
  if (silent) return `it has no why for the choice ${silent.id}`;
  const reasons = Array.isArray(d.value["reasons"]) ? d.value["reasons"].map((r: unknown) => typeof r === "object" && r !== null && "claim" in r ? String(r.claim) : "").join("\n") : "";
  return wrongWords(reasons, mustSay(f), brief.inputs) ?? wrongWords([...said.values()].join("\n"), [], brief.inputs);
};
/** The choices as code worked them out, with the model's words for why, and beside them the ones a person put in. */
export const withChoices = (d: Rec, f: Facts): Rec => {
  const said = whys(d), stay = theirs(mine(f)?.value), ids = new Set(stay.map((c) => c.id));
  return { ...d, value: { ...d.value, candidates: [...choicesOf(f).filter((c) => !ids.has(c.id)).map((c) => ({ id: c.id, label: c.label, why: said.get(c.id), proposed_by: { kind: "agent" } })), ...stay] } };
};

export const timingEntry = ready("a bank balance not more than a week old, a cash forecast with an amount on every line, the bills, the payments and the duties", [MoneySummary, Invoice, Payment, Obligation], (f) => {
  const summary = kept(f, MoneySummary)[0]?.value, currency = summary?.cash.currency ?? "";
  return summary !== undefined && daysBetween(summary.as_of, todayOf(f)) <= FRESH_DAYS && flowsIn(f, currency).every((x) => x.amount !== null);
}, [Forecast]);
export const timingExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const gap = shortfall(f), q = questionOf(f), bills = openBills(f), currency = cashOf(f)?.currency ?? "";
  if (q && (!mine(f) || outdated(f))) return { ok: false, why: `no open question says that ${q.question.replace(/\. .*$/, "").replace("Cash runs", "cash runs")}` };
  const old = kept(f, DecisionRecord).filter((d) => d.id.startsWith(CASH) && d.id !== q?.id && d.value.status === "open");
  return { ok: true, why: say({
    "The week cash runs short, and by how much": gap && { week: gap.period.name, short: gap.short },
    "What is still owed on each bill": split(bills.map((b) => b.currency), (c) => Object.fromEntries(bills.filter((b) => c === "" || b.currency === c).map((b) => [b.id, b.owed]))),
    "How many days of cash each choice frees": Object.fromEntries(choicesOf(f).flatMap((c) => c.days === null ? [] : [[c.id, c.days]])),
  }, [
    ...leftOut(bills.filter((b) => b.currency !== currency).map((b) => b.id), `cash is in ${currency}`),
    ...leftOut(bills.filter((b) => !b.bill.due_date).map((b) => b.id), "the bill has no due date"),
    ...leftOut(kept(f, Payment).filter((p) => !p.value.invoice && p.value.status !== "cancelled").map((p) => p.id), "the payment names no bill"),
    ...wordsOnly(leastCash(f)), ...(kept(f, Forecast).length ? [] : ["No forecast was made, so sales that are only expected are not counted."]),
    ...old.map((d) => `The question ${d.id} is still open, and cash no longer runs short as it says. A person can withdraw it.`),
  ]) };
};
