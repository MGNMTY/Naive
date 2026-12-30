// How much each customer could cost the business if they never paid (9.7.5.4): what they owe, how late they pay, and how far
// they are over the credit they were given once what backs the debt is taken off. Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { billsOf, type Bill } from "../../bills.ts";
import { daysBetween, ready, split } from "../../treasury-records.ts";
import { leftOut, rounded, say, sum } from "../../../figures-and-words.ts";
import { kept, one, todayOf, type Kept } from "../../../records-of-a-run.ts";

type OwnedBill = Bill & { readonly customer: string };
const sent = (f: Facts): readonly Bill[] => billsOf(f).filter((b) => b.bill.direction === "issued");
/** Every bill whose customer is known, the settled ones too, because they say how late the customer pays. */
const ofCustomers = (f: Facts): readonly OwnedBill[] => sent(f).flatMap((b) => b.bill.customer ? [{ ...b, customer: b.bill.customer }] : []);
const owned = (f: Facts): readonly OwnedBill[] => ofCustomers(f).filter((b) => b.bill.status !== "settled");
const received = (f: Facts): readonly Kept<Payment>[] => kept(f, Payment).filter((p) => p.value.direction === "incoming" && p.value.status === "fulfilled" && !p.value.returned);

/** Contracts in which somebody promises to pay when the customer does not. Any other contract with the customer backs nothing. */
const promises = (f: Facts): readonly Kept<Contract>[] => kept(f, Contract).filter(({ value: c }) => c.status === "issued" && /guarant|surety|collateral|promise to pay|pays? (?:if|when|what)|security for/i.test([c.title, ...(c.terms ?? []).map((t) => t.text)].join("\n")));
const isWhole = ({ value: c }: Kept<Contract>): boolean => c.amount !== undefined && c.ends !== undefined;
const backing = (f: Facts, customer: string, currency: string): number => { const today = todayOf(f), party = one(f, Customer, customer)?.value.party; return sum(promises(f).filter(isWhole).map((c) => c.value).filter((c) => (c.counterparty === customer || (party !== undefined && c.counterparty === party)) && (c.starts ?? "") <= today && (c.ends ?? "") >= today).flatMap((c) => c.amount?.currency === currency ? [c.amount.value] : [])); };

/** The decisions on a customer's credit: the first one, and each review of it. Their ids say whose they are (9.2.1). */
const decisionsOn = (f: Facts, customer: string): readonly DecisionRecord[] => kept(f, DecisionRecord).map((d) => d.value).filter((d) => d.status === "decided" && new Set([`credit-${customer}`, `credit-review-${customer}`]).has(d.id.replace(/-\d{4}-\d\d$/, "")))
  .toSorted((a, b) => (a.decided_at ?? "").localeCompare(b.decided_at ?? ""));
/** The amount an answer gives in a currency, or null when it gives none. */
const amountIn = (answer: string, currency: string): number | null => { const m = new RegExp(`(?:([\\d.,]*\\d)\\s?${currency}|${currency}\\s?([\\d.,]*\\d))`).exec(answer), said = m?.[1] ?? m?.[2]; return said === undefined ? null : Number(said.replaceAll(",", "")); };
/** The credit a customer has now. A review that gives no new amount leaves the last one, and one that stops the credit leaves nothing. */
const allowed = (f: Facts, customer: string, currency: string): number | null => decisionsOn(f, customer).reduce<number | null>((was, d) => amountIn(d.answer ?? "", currency) ?? (/^(stop|no credit|refuse)/i.test(d.answer ?? "") ? 0 : was), null);
const isUnclear = (f: Facts, b: OwnedBill): boolean => decisionsOn(f, b.customer).length > 0 && allowed(f, b.customer, b.currency) === null;

const middle = (xs: readonly number[]): number => { const s = xs.toSorted((a, b) => a - b), half = Math.floor(s.length / 2); return s.length % 2 ? s[half] ?? 0 : ((s[half - 1] ?? 0) + (s[half] ?? 0)) / 2; };

/** Whether a list is empty or has one that will do, so one bad record among good ones is named and holds nothing up. */
const someGood = <T>(all: readonly T[], good: (_x: T) => boolean): boolean => !all.length || all.some(good);
export const creditEntry = ready("the bills, payments that name the bill they are for, the credit each customer was given as an amount, and the contracts that back a debt with their amount and end", [Contract, Invoice, Payment, DecisionRecord], (f) =>
  someGood(received(f), (p) => p.value.invoice !== undefined) && someGood(promises(f), isWhole) && someGood(owned(f).filter((b) => decisionsOn(f, b.customer).length), (b) => !isUnclear(f, b)));
export const creditExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const bills = owned(f), today = todayOf(f), customers = [...new Set(bills.map((b) => b.customer))].toSorted();
  const owes = (of: readonly OwnedBill[]): number => sum(of.map((b) => b.owed)), late = (b: OwnedBill): boolean => b.bill.due_date !== undefined && b.bill.due_date < today;
  /** A figure for each customer in one currency, without the ones it cannot be given for. */
  const each = <T>(c: string, figure: (_customer: string, _bills: readonly OwnedBill[]) => T | null) => Object.fromEntries(customers.flatMap((customer) => { const mine = bills.filter((b) => b.customer === customer && b.currency === c), n = mine.length ? figure(customer, mine) : null; return n === null ? [] : [[customer, n]]; }));
  const byCurrency = <T>(figure: (_customer: string, _bills: readonly OwnedBill[], _currency: string) => T | null) => split(bills.map((b) => b.currency), (c) => each(c, (customer, of) => figure(customer, of, c)));
  const history = ofCustomers(f), daysLate = [...new Set(history.map((b) => b.customer))].toSorted().flatMap((customer) => { const days = history.filter((b) => b.customer === customer).flatMap((b) => { const { due_date: due } = b.bill; return due ? b.paid.flatMap((p) => p.value.value_date ? [daysBetween(due, p.value.value_date)] : []) : []; }); return days.length ? [[customer, middle(days)]] : []; });
  const limited = bills.some((b) => allowed(f, b.customer, b.currency) !== null);
  return { ok: true, why: say({
    "What each customer owes now, and how much of it is late": byCurrency((_, of) => ({ owed: owes(of), late: owes(of.filter(late)) })),
    "How many days late the customer usually pays": Object.fromEntries(daysLate),
    "How much more each customer owes than they were allowed, after what backs the debt": bills.length && !limited ? null
      : byCurrency((customer, of, c) => { const most = allowed(f, customer, c), over = most === null ? 0 : rounded(owes(of) - backing(f, customer, c) - most); return over > 0 ? over : null; }),
  }, [
    ...leftOut(sent(f).filter((b) => !b.bill.customer).map((b) => b.id), "the bill names no customer"),
    ...(bills.some((b) => !b.bill.due_date) ? [`Counted as owed and not late, because no due date is given: ${bills.filter((b) => !b.bill.due_date).map((b) => b.id).join(", ")}`] : []),
    ...leftOut(received(f).filter((p) => !p.value.invoice).map((p) => p.id), "the payment names no bill"),
    ...leftOut(promises(f).filter((c) => !isWhole(c)).map((c) => c.id), "the promise does not say how much or until when"),
    ...(customers.some((c) => !decisionsOn(f, c).length) ? [`No credit was agreed for ${customers.filter((c) => !decisionsOn(f, c).length).join(", ")}.`] : []),
    ...(bills.some((b) => isUnclear(f, b)) ? [`The credit agreed gives no amount for ${[...new Set(bills.filter((b) => isUnclear(f, b)).map((b) => b.customer))].join(", ")}.`] : []),
  ]) };
};
