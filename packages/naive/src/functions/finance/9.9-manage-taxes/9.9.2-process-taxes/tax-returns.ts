// What each tax return shows, at home (9.9.2.2) and abroad (9.9.2.3), worked out from the bills, the books and the payments.
// Where the records leave two readings open, it says what it lacks and asks for no return.
import type { Facts } from "../../../../engine/program/program.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { unsaid, type Want } from "../../asks-for-records.ts";
import { leftOut, rounded } from "../../figures-and-words.ts";
import { asking, type Findings } from "../../findings.ts";
import { todayOf, valuesOf } from "../../records-of-a-run.ts";
import { byId, countryOf, dueOf, homeOf, isBooked, isEntryIn, isHeldBack, isIn, isOften, isProfitTax, isSalesTax, nameOfTax, ownerOf, paidFor, periodBefore, saysNothing, sum, taxLines, type Money, type Period } from "../tax-records.ts";

const nothing: Findings = { wants: [], lacks: [], figures: {} };
const unique = (xs: readonly string[]): readonly string[] => [...new Set(xs)];
const HOME = "which country the business is at home in, on a tax registration";
/** A figure for each of several registrations, or on its own when there is one. */
const each = <T>(of: readonly (readonly [string, T])[]): T | Readonly<Record<string, T>> => of.length === 1 && of[0] ? of[0][1] : Object.fromEntries(of);

/** One return a registration calls for: its period, its day and its duty. */
interface Return { readonly reg: TaxRegistration; readonly period: Period; readonly due: string; readonly duty?: Obligation }
/** The return each registration calls for next, what is still to be asked, and the ones whose period is not over. */
const returnsOf = (f: Facts, regs: readonly TaxRegistration[]): { readonly ready: readonly Return[]; readonly lacks: readonly string[]; readonly later: readonly string[] } => {
  const ready: Return[] = [], lacks: string[] = [], later: string[] = [];
  for (const reg of regs) {
    const n = dueOf(f, reg);
    if (reg.exemption_reason || reg.status === "proposed" || reg.filing_frequency === "on-event" || "none" in n) continue;
    if ("lacks" in n) { lacks.push(n.lacks); continue; }
    if (!isOften(reg.filing_frequency)) { lacks.push(`how often the return for the tax registration ${reg.id} is due`); continue; }
    const period = periodBefore(reg.filing_frequency, n.due);
    if (reg.deregistered_on && reg.deregistered_on < period.start) continue;
    if (period.end >= todayOf(f)) later.push(reg.id); else ready.push({ reg, period, due: n.due, ...(n.duty ? { duty: n.duty } : {}) });
  }
  return { ready, lacks, later };
};
/** The request to file a return, or to correct one that was agreed. */
const returnWant = ({ reg, period, due, duty }: Return, tax: Money, where: string, rests = ""): Want => {
  const what = `the ${nameOfTax(reg)} return for ${period.name}${where}${duty ? ` with the ${duty.authority}` : ""}`, amount = `${tax.value} ${tax.currency}`, stated = tax.value < 0 ? `${amount}, so that much is owed back` : amount;
  return {
    type: Filing, subject: { type: TaxRegistration, id: reg.id }, due: period.end, of: `tax-registration/${reg.id}`, basis: [...(duty ? [`obligation/${duty.id}`] : []), `tax-registration/${reg.id}`],
    about: `Sign and file ${what} by ${due}. The tax for the period is ${stated}.${rests}${reg.status === "retired" ? " It is the last return, because the registration has ended." : ""}`,
    beside: `Correct ${what}. The tax for the period is now ${stated}.${rests}`,
    // The return may be filed already, so silence would leave the authority with the wrong tax.
    news: unsaid([{ word: tax.value < 0 ? `refund-${-tax.value}` : `tax-${tax.value}`, says: amount }]),
  };
};
/** An amount with the bill, entry or payment it stands on. */
type Part = readonly [string, Money];
/** The tax on what was sold in a period, part by part: from the bills, and from the entries no bill stands behind. */
const salesTax = (f: Facts, { reg, period }: Return): { readonly parts: readonly Part[]; readonly lacks: readonly string[]; readonly unclaimed: readonly string[] } => {
  const regs = valuesOf(f, TaxRegistration).filter((r) => isSalesTax(r) && r.status !== "proposed"), reclaims = reg.tax_scheme === "vat" || reg.tax_scheme === "gst", parts: Part[] = [], lacks: string[] = [], unclaimed: string[] = [];
  const isOurs = (i: Invoice): boolean | null => { if (regs.length === 1) return true; const rates = i.lines.flatMap((l) => l.tax_percent ? [l.tax_percent] : []); return !rates.length ? null : regs.filter((r) => rates.includes(r.rate_percent ?? -1)).length > 1 ? null : rates.includes(reg.rate_percent ?? -1); };
  for (const i of valuesOf(f, Invoice).filter((x) => isBooked(x) && isIn(period, x.supply_date ?? x.issue_date) && (x.direction === "issued" || reclaims)).toSorted(byId)) {
    if (!i.tax_total) { if (i.direction === "issued") lacks.push(`the tax on the invoice ${i.id}`); else unclaimed.push(i.id); continue; }
    if (!i.tax_total.value && regs.length > 1) continue;
    const ours = isOurs(i);
    if (ours === null) lacks.push(`which tax registration the tax on the invoice ${i.id} belongs to, in the rate on its lines`);
    if (ours) parts.push([i.id, { ...i.tax_total, value: i.tax_total.value * (i.kind === "credit-note" ? -1 : 1) * (i.direction === "issued" ? 1 : -1) }]);
  }
  for (const e of valuesOf(f, JournalEntry).filter((x) => isEntryIn(period, x) && x.source !== "invoice").toSorted(byId)) for (const { account, tax } of taxLines(e)) {
    const owner = ownerOf(account, regs);
    if (!e.source) lacks.push(`what raised the journal entry ${e.id}, in its source`);
    else if (!owner) lacks.push(`which tax registration the account ${account} in the journal entry ${e.id} belongs to`);
    else if (owner.id === reg.id) parts.push([e.id, tax]);
  }
  return { parts, lacks: unique(lacks), unclaimed };
};
/** The money the business counts in, from its bills and its books. */
const currencyOf = (f: Facts): string => valuesOf(f, Invoice)[0]?.currency ?? valuesOf(f, JournalEntry).flatMap((e) => e.lines).flatMap((l) => [l.credit ?? l.debit]).find((m) => m)?.currency ?? "";
interface SalesReturn { readonly want: Want; readonly tax: Money; readonly lines: Readonly<Record<string, number>>; readonly paid: number }
const salesReturn = (f: Facts, r: Return, where: string): { readonly lacks: readonly string[] } | SalesReturn => {
  const { parts, lacks } = salesTax(f, r), paid = paidFor(valuesOf(f, Payment), r.reg.id, r.period), currencies = unique([...parts.map(([, m]) => m.currency), ...paid.map((m) => m.currency)]);
  if (lacks.length) return { lacks };
  if (currencies.length > 1) return { lacks: [`the ${nameOfTax(r.reg)} for ${r.period.name} in one currency, because the bills, the journal entries and the payments are in ${currencies.join(" and ")}`] };
  const lines: Record<string, number> = {};
  for (const [id, m] of parts) lines[id] = rounded((lines[id] ?? 0) + m.value);
  const tax = { value: sum(Object.values(lines)), currency: currencies[0] ?? currencyOf(f) };
  return { want: returnWant(r, tax, where), tax, lines, paid: sum(paid.map((m) => m.value)) };
};
const unsaidPayments = (f: Facts): readonly string[] => valuesOf(f, Payment).filter(saysNothing).map((p) => `which tax and period the payment ${p.id} was for, or what else it paid`);

const homeReturns = (f: Facts): Findings => {
  const regs = valuesOf(f, TaxRegistration).toSorted(byId), home = homeOf(regs);
  if (!home) return { ...nothing, lacks: [HOME] };
  const here = regs.filter((r) => countryOf(r) === home), { ready, lacks, later } = returnsOf(f, here.filter(isSalesTax)), blind = ready.length ? unsaidPayments(f) : [];
  if (blind.length) return { ...nothing, lacks: blind };
  const all = ready.map((r) => ({ r, made: salesReturn(f, r, "") })), made = all.flatMap(({ r, made: m }) => "want" in m ? [{ r, ...m }] : []);
  return {
    wants: made.map((m) => m.want), lacks: [...lacks, ...all.flatMap((x) => "lacks" in x.made ? x.made.lacks : [])], ready: !lacks.length && !all.length,
    notes: [
      ...leftOut(later, "its period is not over yet"), ...leftOut(here.filter((r) => r.status !== "retired" && !isSalesTax(r)).map((r) => r.id), "the records do not say what this tax is worked out from, so its return is not prepared"),
      ...leftOut(made.flatMap(({ r }) => salesTax(f, r).unclaimed), "the bill does not show its tax, so none is claimed back"),
    ],
    figures: made.length ? { "The tax for the period line by line, before and after credits and payments already made": each(made.map((m) => [m.r.reg.id, { lines: m.lines, before: m.tax.value, after: rounded(m.tax.value - m.paid) }] as const)) } : {},
  };
};
export const returnsAtHome = asking({ from: "9.9.2.2", types: [Filing], dated: true, reads: [TaxRegistration, JournalEntry, Invoice, Payment], awaits: [Obligation], find: homeReturns });

/** The countries that count in the euro, and the money of others a small business sells to. One that is not here is asked about. */
const EURO: readonly string[] = ["AT", "BE", "BG", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"];
const MONEY: Readonly<Partial<Record<string, string>>> = { US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", JP: "JPY", CN: "CNY", IN: "INR", SG: "SGD", HK: "HKD", KR: "KRW", MX: "MXN", BR: "BRL", ZA: "ZAR", IL: "ILS", AE: "AED", TR: "TRY" };
const moneyOf = (country: string): string | undefined => EURO.includes(country) ? "EUR" : MONEY[country];
/** The average rate of a period from one currency to another, turned round where the record is the other way. */
const averageRate = (f: Facts, from: string, to: string, p: Period): number | null => {
  const all = valuesOf(f, ExchangeRate).filter((x) => x.kind === "average" && isIn(p, x.period_end ?? x.rate_date)), way = all.find((x) => x.base_currency === from && x.quote_currency === to), back = all.find((x) => x.base_currency === to && x.quote_currency === from);
  return way ? way.rate : back ? 1 / back.rate : null;
};
/** The records do not say which costs belong to a country, so whoever signs is told what the figure rests on. */
const BEFORE_COSTS = " That is the rate on what was sold there. Take the costs of those sales off first, which the records do not tell apart by country.";
interface ForeignProfit { readonly want: Want; readonly place: string; readonly held_back: number; readonly counts_at_home: number }
/** The return on the profit made in one country, and the tax held back there, in the money of the business. */
const profitReturn = (f: Facts, r: Return, home: { readonly country: string; readonly rate: number }, others: readonly TaxRegistration[]): { readonly lacks: readonly string[] } | ForeignProfit => {
  const { reg, period } = r, money = moneyOf(countryOf(reg)), own = moneyOf(home.country);
  if (!money || !own || money === own || others.some((x) => moneyOf(countryOf(x)) === money)) return { lacks: [`which invoices were sold in ${reg.jurisdiction}, because their currency does not say it`] };
  if (reg.rate_percent === undefined) return { lacks: [`the rate on the tax registration ${reg.id}`] };
  const bills = valuesOf(f, Invoice).filter((i) => isBooked(i) && i.direction === "issued" && i.currency === money && isIn(period, i.issue_date));
  const held = valuesOf(f, JournalEntry).filter((e) => isEntryIn(period, e)).flatMap((e) => e.lines.filter((l) => isHeldBack(l) && l.debit?.currency === money).map((l) => ({ entry: e, value: l.debit?.value ?? 0 }))), rate = averageRate(f, money, own, period);
  const lacks = [
    ...bills.filter((i) => !i.customer).map((i) => `who the customer of the invoice ${i.id} is`), ...held.filter((h) => !h.entry.source_record).map((h) => `the bill behind the journal entry ${h.entry.id}, because it says which country held the tax back`),
    ...(rate === null ? [`the average exchange rate from ${money} to ${own} for ${period.name}`] : []),
  ];
  if (lacks.length || rate === null) return { lacks: unique(lacks) };
  const income = sum(bills.flatMap((i) => i.lines.map((l) => l.line_amount.value * (i.kind === "credit-note" ? -1 : 1)))), heldBack = rounded(sum(held.map((h) => h.value)) * rate);
  return { want: returnWant(r, { value: Math.max(0, rounded(income * reg.rate_percent / 100)), currency: money }, ` in ${reg.jurisdiction}`, BEFORE_COSTS), place: reg.jurisdiction, held_back: heldBack, counts_at_home: Math.min(heldBack, Math.max(0, rounded(income * rate * home.rate / 100))) };
};
const foreignReturns = (f: Facts): Findings => {
  const regs = valuesOf(f, TaxRegistration).toSorted(byId), country = homeOf(regs);
  if (!country) return { ...nothing, lacks: [HOME] };
  const abroad = regs.filter((r) => countryOf(r) !== country && (isProfitTax(r) || isSalesTax(r))), { ready, lacks, later } = returnsOf(f, abroad);
  const own = regs.find((r) => isProfitTax(r) && countryOf(r) === country && r.jurisdiction === country), rate = own?.rate_percent, onProfit = ready.filter((r) => isProfitTax(r.reg));
  const profits = onProfit.map((r) => rate === undefined ? { lacks: [`the rate of the tax on profit at home, on a tax registration in ${country}`] } : profitReturn(f, r, { country, rate }, onProfit.filter((x) => x !== r).map((x) => x.reg)));
  const sales = ready.filter((r) => isSalesTax(r.reg)).map((r) => salesReturn(f, r, ` in ${r.reg.jurisdiction}`)), made = profits.flatMap((x) => "want" in x ? [x] : []);
  return {
    wants: [...made.map((m) => m.want), ...sales.flatMap((x) => "want" in x ? [x.want] : [])], lacks: unique([...lacks, ...[...profits, ...sales].flatMap((x) => "lacks" in x ? x.lacks : [])]), ready: !lacks.length && !ready.length, notes: leftOut(later, "its period is not over yet"),
    figures: made.length ? { "Tax held back in each country, and how much of it can be set against tax at home, which is never more than the tax at home on the same income": Object.fromEntries(made.map((m) => [m.place, { held_back: m.held_back, counts_at_home: m.counts_at_home }])) } : {},
  };
};
export const returnsAbroad = asking({ from: "9.9.2.3", types: [Filing], dated: true, reads: [TaxRegistration, JournalEntry, Invoice], awaits: [ExchangeRate, Obligation], mayRead: [Payment], find: foreignReturns });
