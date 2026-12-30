// What the business has open in each currency that is not its own: money due in and out, cash, and the cover that is in
// place. From it follow what a bad move would cost and whether a person has to choose cover. All of it is worked out here.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { says, inWords, rounded, total } from "../../figures-and-words.ts";
import { DRAWN_UP, type Question } from "../../open-questions.ts";
import { inForce, numberIn, type Limit } from "../../policies-in-force.ts";
import { fileOf, groupedBy, readerOf, sortedBy, type Kept, type Sorted } from "../../records-of-a-run.ts";

const invoices = readerOf(Invoice), payments = readerOf(Payment), accounts = readerOf(LedgerAccount), entries = readerOf(JournalEntry), forecasts = readerOf(Forecast), rates = readerOf(ExchangeRate), instruments = readerOf(FinancialInstrument), asked = readerOf(DecisionRecord, "hedge-");
const values = <T>(all: readonly Kept<T>[]): readonly T[] => all.map((x) => x.value);
type PerCurrency<T> = Readonly<Record<string, T>>;

const isOpenBill = (i: Invoice): boolean => i.status === "issued" || i.status === "disputed";
const isCounted = (e: JournalEntry): boolean => e.status !== "void" && e.status !== "draft";
/** The accounts that hold the business's own cash. */
const cashAccounts = (f: Facts): readonly LedgerAccount[] => values(accounts(f)).filter((a) => a.status === "active" && a.money_account !== undefined);
/** Deals that fix a rate between two currencies. One that only fixes an interest rate is not one. */
const currencyDeals = (f: Facts): readonly FinancialInstrument[] => values(instruments(f)).filter((d) => d.kind === "hedge" && d.rate_index === undefined && !d.legs?.some((l) => l.index !== undefined));
const deals = (f: Facts, status: FinancialInstrument["status"]): readonly FinancialInstrument[] => currencyDeals(f).filter((d) => d.status === status && (d.maturity_date === undefined || d.maturity_date >= f.today));

const limitCurrencies = (f: Facts): readonly string[] => inForce(f, "treasury").flatMap((p) => p.limits ?? []).flatMap((l) => l.amount?.currency ?? []);
/** Every currency the records name, so that a business with one is asked for no rate and no cover. */
const currenciesSeen = (f: Facts): ReadonlySet<string> => new Set([
  ...values(invoices(f)).map((i) => i.payable_amount.currency), ...values(payments(f)).map((p) => p.amount.currency), ...cashAccounts(f).flatMap((a) => a.currency ?? []), ...values(rates(f)).flatMap((r) => [r.base_currency, r.quote_currency]),
  ...currencyDeals(f).flatMap((d) => d.principal?.currency ?? []), ...values(forecasts(f)).flatMap((x) => x.lines.flatMap((l) => l.amount?.currency ?? [])),
  ...limitCurrencies(f),
]);
export const hasOneCurrency = (f: Facts): boolean => currenciesSeen(f).size === 1;
/** The currency the business keeps its books in: the one its limits and most of its rates are written in. */
const ownCurrency = (f: Facts): string => {
  const quotes = groupedBy([...limitCurrencies(f), ...values(rates(f)).map((r) => r.quote_currency)], (c) => c);
  return [...quotes].toSorted((a, b) => b[1].length - a[1].length)[0]?.[0] ?? "";
};

type Rate = { readonly record: ExchangeRate; readonly own: number };
/** The newest rate from a currency to the business's own, whichever way round it was written down. An average or a budget rate is not what money costs today. */
const rateOf = (f: Facts, cur: string): Rate | undefined => {
  const own = ownCurrency(f), newest = values(rates(f)).filter((r) => r.kind !== "average" && r.kind !== "budget" && r.rate > 0).toSorted((a, b) => b.rate_date.localeCompare(a.rate_date));
  const record = newest.find((r) => (r.base_currency === cur && r.quote_currency === own) || (r.base_currency === own && r.quote_currency === cur));
  return record && { record, own: record.base_currency === cur ? record.rate : 1 / record.rate };
};

/** What is still to come in (above nought) or go out (below) on a bill, after the payments that went through and did not come back. */
const leftOn = (f: Facts, i: Invoice): number => {
  const paid = total(values(payments(f)).filter((p) => p.invoice === i.id && p.status === "fulfilled" && !p.returned && p.amount.currency === i.payable_amount.currency), (p) => ((p.direction === "incoming") === (i.direction === "issued") ? p.amount.value : -p.amount.value));
  const left = i.payable_amount.value - paid, back = i.kind === "credit-note" ? -1 : 1;
  return rounded((i.direction === "issued" ? left : -left) * back);
};
const openBills = (f: Facts, cur: string): readonly (Invoice & { readonly left: number })[] => values(invoices(f)).filter((i) => isOpenBill(i) && i.payable_amount.currency === cur).map((i) => ({ ...i, left: leftOn(f, i) })).filter((i) => i.left !== 0);
/** Sales and costs an approved forecast expects from now on. They are only hoped for, so they are shown and never covered. */
type Expected = { readonly period: string; readonly value: number; readonly currency: string; readonly kind: string };
const isAhead = (f: Facts, period: string): boolean => period.slice(0, 7) >= f.today.slice(0, Math.min(period.length, 7));
const expectedFlows = (f: Facts): readonly Expected[] => {
  const live = values(forecasts(f)).filter((x) => x.status === "approved" && (x.kind === "sales" || x.kind === "cost")), base = live.filter((x) => x.scenario === "base");
  return (base.length ? base : live).flatMap((x) => x.lines.flatMap((l) => (l.amount && isAhead(f, l.period) ? [{ period: l.period, value: x.kind === "cost" ? -l.amount.value : l.amount.value, currency: l.amount.currency, kind: x.kind }] : [])));
};
/** Money due in and out of each currency, by the day it is due or the period it is expected in. */
export const flows = (f: Facts): PerCurrency<PerCurrency<number>> => {
  const bills = [...currenciesSeen(f)].flatMap((currency) => openBills(f, currency).map((i) => ({ currency, when: i.due_date ?? "no due date", value: i.left })));
  return Object.fromEntries([...groupedBy([...bills, ...expectedFlows(f).map((x) => ({ currency: x.currency, when: x.period, value: x.value }))], (x) => x.currency)]
    .map(([cur, all]) => [cur, Object.fromEntries([...groupedBy(all, (x) => x.when)].map(([when, xs]) => [when, rounded(total(xs, (x) => x.value))]))]));
};
/** The cash on the business's accounts in each currency, from the entries posted to them. */
export const cashHeld = (f: Facts): PerCurrency<number> => {
  const moved = cashAccounts(f).flatMap((a) => values(entries(f)).filter(isCounted).flatMap((e) => e.lines).filter((l) => l.account === a.id).map((l) => ({ currency: a.currency ?? "", value: (l.debit?.value ?? 0) - (l.credit?.value ?? 0) })));
  return Object.fromEntries([...groupedBy(moved, (m) => m.currency)].map(([cur, all]) => [cur, rounded(total(all, (m) => m.value))]));
};
/** How much of a currency a deal fixes, in that currency. */
const fixedBy = (d: FinancialInstrument, cur: string): number => {
  if (d.principal?.currency === cur) return d.principal.value;
  const r = d.contract_rate, at = r?.base_currency === cur ? r.rate : r?.quote_currency === cur ? 1 / r.rate : 0;
  return d.principal && at > 0 && (r?.base_currency === d.principal.currency || r?.quote_currency === d.principal.currency) ? d.principal.value / at : 0;
};

/** The position in one currency. `open` is in the business's own currency and goes below nought when money is owed, or when more is covered than is open. */
export type Position = { readonly cur: string; readonly own: string; readonly rate: Rate; readonly open: number; readonly bills: readonly Invoice[]; readonly cover: readonly FinancialInstrument[]; readonly most: Limit["amount"] | undefined };
const limitFor = (f: Facts, cur: string): Limit["amount"] | undefined => {
  const all = inForce(f, "treasury").flatMap((p) => p.limits ?? []).filter((l) => l.amount?.currency === ownCurrency(f));
  return (all.find((l) => says(l.name, cur)) ?? all.find((l) => /\b(any|each|every|other|foreign)\b.*\bcurrenc/i.test(l.name)))?.amount;
};
const names = (d: FinancialInstrument, cur: string): boolean => d.principal?.currency === cur || d.contract_rate?.base_currency === cur || d.contract_rate?.quote_currency === cur || (!d.principal && !d.contract_rate);
const positionLacks = (f: Facts, cur: string): readonly string[] => {
  const rate = rateOf(f, cur)?.record;
  return [
    ...(!rate ? [`there is no exchange rate from ${cur} to ${ownCurrency(f)}`] : rate.source ? [] : [`the exchange rate ${rate.id} does not say where it was read`]),
    ...openBills(f, cur).filter((i) => i.due_date === undefined).map((i) => `the invoice ${i.id} of ${inWords(Math.abs(i.left), cur)} has no due date`),
    ...values(payments(f)).filter((p) => p.amount.currency === cur && p.status === "fulfilled" && p.invoice === undefined && p.spend === undefined && p.tax_period === undefined).map((p) => `the payment ${p.id} does not say which invoice it settles`),
    ...deals(f, "active").filter((d) => names(d, cur) && (!d.principal || !d.maturity_date || !d.contract_rate)).map((d) => `the financial instrument ${d.id} does not give its ${!d.principal ? "amount" : !d.maturity_date ? "end date" : "rate"}`),
    ...deals(f, "proposed").filter((d) => fixedBy(d, cur) > 0).map((d) => `the financial instrument ${d.id} is still being agreed`),
  ];
};
/** What no position can go without, whatever its currency. */
export const accountsLack = (f: Facts): readonly string[] => [
  ...cashAccounts(f).filter((a) => a.currency === undefined).map((a) => `the ledger account ${a.id} does not say its currency`),
  ...values(entries(f)).filter((e) => isCounted(e) && e.lines.some((l) => l.debit === undefined && l.credit === undefined && cashAccounts(f).some((a) => a.id === l.account))).map((e) => `the journal entry ${e.id} gives no amount`),
];
export const positions = (f: Facts): Sorted<Position> => {
  const own = ownCurrency(f), held = cashHeld(f), due = flows(f);
  const foreign = [...currenciesSeen(f)].filter((c) => c !== own && (due[c] !== undefined || held[c] !== undefined || deals(f, "active").some((d) => fixedBy(d, c) > 0) || values(invoices(f)).some((i) => i.payable_amount.currency === c))).toSorted();
  const { ready, waits } = sortedBy(foreign, (cur) => positionLacks(f, cur));
  return { waits, ready: ready.flatMap((cur) => {
    const rate = rateOf(f, cur), bills = openBills(f, cur), before = total(bills, (i) => i.left) + (held[cur] ?? 0), cover = deals(f, "active").filter((d) => fixedBy(d, cur) > 0);
    // A deal says which way it goes in its legs. One that does not covers what is there: it sells what comes in and buys what is owed.
    const covered = total(cover, (d) => { const leg = d.legs?.find((l) => l.amount.currency === cur)?.direction; return fixedBy(d, cur) * (leg === "receive" || (leg === undefined && before < 0) ? -1 : 1); });
    return rate ? [{ cur, own, rate, bills, cover, open: rounded((before - covered) * rate.own), most: limitFor(f, cur) }] : [];
  }) };
};

export const openPositions = (all: readonly Position[]): PerCurrency<number> => Object.fromEntries(all.map((p) => [p.cur, p.open]));
/** The size of the move the policy says to test, in percent. */
const moveToTest = (f: Facts): number | null => inForce(f, "treasury").flatMap((p) => p.limits ?? []).filter((l) => /\bmove\b/i.test(l.name)).map((l) => numberIn(l, "(%|percent)")).find((n) => n !== null) ?? null;
export const costOfABadMove = (f: Facts, all: readonly Position[]): PerCurrency<number> | null => {
  const move = moveToTest(f);
  return move === null ? null : Object.fromEntries(all.map((p) => [p.cur, rounded(Math.abs(p.open) * move / 100)]));
};

const isDay = (d: string | undefined): d is string => d !== undefined;
/** Whether an earlier question on a currency still settles it. An answer holds until the day it was to be covered by, and one with no such day until there is one. */
const stands = (f: Facts, d: DecisionRecord, day: string | undefined): boolean => d.status === "open" || (d.due ? d.due.slice(0, 10) >= f.today : day === undefined);
/** Whether a deal fixes a rate worse than the one today: less for money that comes in, or more for money that goes out. */
const isWorse = (p: Position, d: FinancialInstrument): boolean => { const r = d.contract_rate, at = r?.base_currency === p.cur ? r.rate : r ? 1 / r.rate : p.rate.own; return p.open < 0 ? at > p.rate.own : at < p.rate.own; };
/** The figures the reasons have to give, so that a question left open is brought up to date when one of them moves. */
const mustSay = (p: Position, hoped: readonly Expected[]): readonly string[] => [
  inWords(Math.abs(p.open), p.own), String(p.rate.record.rate), ...(p.most ? [inWords(p.most.value, p.own)] : []), ...p.cover.flatMap((d) => (d.contract_rate ? [String(d.contract_rate.rate)] : [])), ...(hoped.length ? [inWords(Math.abs(total(hoped, (x) => x.value)), p.cur)] : []), "not counted",
];
const whyNothingExpected = (f: Facts): string => {
  const all = values(forecasts(f));
  return !all.length ? "no forecast was looked at, so expected sales are not counted" : all.some((x) => x.status === "approved") ? "the forecast gives no amount of money in this currency, so expected sales are not counted" : "the forecast was withdrawn or is not approved, so expected sales are not counted";
};
/** The question about one position, as it should be put now, or none while no more is open than the policy allows. Where the policy sets no limit a person decides about anything that is open. */
const questionOn = (f: Facts, p: Position): readonly Question[] => {
  const { cur, own } = p, open = Math.abs(p.open), most = p.most?.value ?? null;
  if (open <= (most ?? 0)) return [];
  const day = p.bills.map((i) => i.due_date).filter(isDay).filter((d) => d >= f.today).toSorted()[0];
  const start = `hedge-${cur.toLowerCase()}-`, standing = asked(f).filter((d) => d.id.startsWith(start) && stands(f, d.value, day)).toSorted((a, b) => b.id.localeCompare(a.id))[0];
  const hoped = expectedFlows(f).filter((x) => x.currency === cur), policies = inForce(f, "treasury"), rate = p.rate.record, cash = cashHeld(f)[cur] ?? 0, must = mustSay(p, hoped);
  return [{
    id: `${start}${f.today}`, ...(standing ? { standing } : {}),
    opensWith: DRAWN_UP, settled: {
      question: `How much of our open ${cur} do we cover${day === undefined ? "" : ` before ${day}`}?`, ...(day === undefined ? {} : { due: `${day}T00:00:00Z` }),
      options: [...(most === null ? [] : [`Cover ${inWords(open - most, own)} of it, which leaves the ${inWords(most, own)} the policy allows`]), `Cover all ${inWords(open, own)} of it`, "Cover nothing and carry the risk"],
    },
    inputs: {
      "what is open": { currency: cur, worth: inWords(open, own), "which way": p.open < 0 ? "the business owes it" : "the business is owed it", at: rate.rate, "rate read on": rate.rate_date, file: fileOf(ExchangeRate, rate.id) },
      bills: p.bills.map((i) => ({ file: fileOf(Invoice, i.id), direction: i.direction, payable_amount: i.payable_amount, due_date: i.due_date })), "cash held": inWords(cash, cur),
      "the most the policy allows": most === null ? "no policy says how much may be open" : inWords(most, own), "policy rules": policies.map((x) => ({ file: fileOf(Policy, x.id), rules: x.rules.map((r) => r.text) })),
      "cover in place": p.cover.map((d) => ({ file: fileOf(FinancialInstrument, d.id), kind: d.derivative_type, amount: d.principal, ends: d.maturity_date, rate: d.contract_rate?.rate, "against the rate today": isWorse(p, d) ? "worse for us" : "no worse for us" })),
      "expected and not counted": hoped.length ? hoped.map((x) => ({ period: x.period, what: x.kind, amount: inWords(Math.abs(x.value), cur) })) : whyNothingExpected(f), "must say": must,
    },
    held: { must, may: [
      ...(most === null ? [] : [inWords(open - most, own)]), inWords(cash, cur), rate.rate_date, ...p.bills.flatMap((i) => [inWords(i.payable_amount.value, cur), i.due_date ?? ""]), ...p.cover.flatMap((d) => [d.principal ? inWords(d.principal.value, d.principal.currency) : "", d.maturity_date ?? ""]), ...hoped.map((x) => inWords(Math.abs(x.value), cur)),
    ].filter(Boolean) },
    cites: [...p.bills.map((i) => fileOf(Invoice, i.id)), ...p.cover.map((d) => fileOf(FinancialInstrument, d.id)), fileOf(ExchangeRate, rate.id), ...policies.map((x) => fileOf(Policy, x.id)), ...forecasts(f).filter((x) => x.value.status === "approved").map((x) => fileOf(Forecast, x.id))],
  }];
};
export const coverQuestions = (f: Facts): readonly Question[] => positions(f).ready.flatMap((p) => questionOn(f, p));
/** Which way a reason speaks, from the record it rests on: what is open speaks for cover, a deal at a worse rate against, and the rest is context. */
export const reasonsWithKinds = (f: Facts, d: DecisionRecord): DecisionRecord["reasons"] => {
  const cover = new Map(positions(f).ready.flatMap((p) => p.cover.map((x) => [fileOf(FinancialInstrument, x.id), isWorse(p, x)] as const)));
  const forCover = new Set([...invoices(f).map((i) => fileOf(Invoice, i.id)), ...inForce(f, "treasury").map((p) => fileOf(Policy, p.id))]);
  return (d.reasons ?? []).map((r) => {
    const refs = (r.citations ?? []).map((c) => c.ref), deal = refs.find((x) => cover.has(x));
    return { ...r, kind: deal !== undefined ? (cover.get(deal) ? "against" : "for") : refs.some((x) => forCover.has(x)) ? "for" : "context" };
  });
};
