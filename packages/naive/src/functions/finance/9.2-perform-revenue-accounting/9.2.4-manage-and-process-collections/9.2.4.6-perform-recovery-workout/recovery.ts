// Carrying out what a person chose for a debt in default (9.2.4.6). With new terms the bill is to become a loan, whose
// rate and dates a person states, and the agreement is asked of external relationships. With a lawyer the loan and the
// agreement are dropped and a legal matter is asked for. Once somebody writes the agreement up, its terms stand. Pure.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E9_2_4_6 } from "../../../handles.ts";
import type { Work } from "../../business.ts";
import { currencyOf, inEach } from "../../money.ts";
import { requestOf, withWord, type Named, type Want } from "../../../asks-for-records.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { asKept, kept, one, type Kept } from "../../../records-of-a-run.ts";
import { billsOf, dueOf, fileOf, leftInWords, leftOn, mayBePaid, numberOf, type Bill } from "../../receivables.ts";

export const FROM: string = E9_2_4_6;
export const LOANS = "loan-";
type Loan = Kept<FinancialInstrument>;
/** One debt a person chose a route for that this activity carries out. */
interface Debt { readonly bill: Bill; readonly choice: Kept<DecisionRecord>; readonly name: string; readonly party: string; readonly customer: string; readonly route: "new terms" | "lawyer" }
const words = (d: Kept<DecisionRecord>): string => d.value.answer ?? "";
const routeOf = (d: Kept<DecisionRecord>): Debt["route"] | "elsewhere" | null =>
  /^agree new terms\b/i.test(words(d)) ? "new terms" : /^use a (lawyer|agency)\b/i.test(words(d)) ? "lawyer" : /^(settle for less|give up)\b/i.test(words(d)) ? "elsewhere" : null;
/** The choices a person made about debts in default (9.2.4.7 asks for them). */
const choices = (f: Facts): readonly Kept<DecisionRecord>[] => kept(f, DecisionRecord).filter((d) => d.id.startsWith("default-") && d.value.status === "decided");

/** The debts to carry a choice out for, and what the others lack. */
export const debts = (f: Facts): Work<Debt> => {
  const ready: Debt[] = [], blocked: string[] = [], open = billsOf(f).filter((b) => leftOn(f, b) > 0);
  for (const choice of choices(f)) {
    const route = routeOf(choice), bill = open.find((b) => fileOf(b) === choice.value.decides?.path), customer = one(f, Customer, bill?.value.customer), paid = bill ? mayBePaid(f, bill) : null;
    if (route === null) blocked.push(`the decision record ${choice.id} names no route to take`);
    if (route === null || route === "elsewhere" || !bill) continue;
    if (bill.value.status === "disputed") blocked.push(`the invoice ${numberOf(bill)} is in dispute, which needs an answer first`);
    else if (paid) blocked.push(paid);
    else if (!customer?.value.party || !customer.value.name) blocked.push(`nobody recorded the legal party behind the customer of ${numberOf(bill)}`);
    else ready.push({ bill, choice, name: customer.value.name, party: customer.value.party, customer: customer.id, route });
  }
  return { ready, blocked };
};

const loanOf = (f: Facts, b: Bill): Loan | undefined => one(f, FinancialInstrument, `${LOANS}${b.id}`);
const agreement = (b: Bill): Named => ({ type: Contract, subject: withWord({ type: Invoice, id: b.id }, "loan") });
const requestFor = (f: Facts, b: Bill): Kept<Request> | undefined => one(f, Request, requestOf(agreement(b)));
/** Whether somebody already writes the agreement up, so both sides would have to agree a change. */
const isWritten = (f: Facts, b: Bill): boolean => { const r = requestFor(f, b); return r !== undefined && (r.value.status === "approved" || r.value.status === "rejected"); };
const scheduled = (l: FinancialInstrument): number => sum((l.payment_schedule ?? []).map((p) => p.principal?.value ?? 0));
/** Whether a loan states the whole debt, with the rate and the days it is paid back on. */
const isStated = (f: Facts, b: Bill, l: Loan | undefined): l is Loan => l?.value.status === "proposed" && l.value.principal?.value === leftOn(f, b) && scheduled(l.value) === leftOn(f, b) && l.value.rate_percent !== undefined && l.value.rate_basis !== undefined;
const on = (f: Facts, route: Debt["route"]): readonly Debt[] => debts(f).ready.filter((d) => d.route === route);

/** The loan to propose for each debt that gets new terms and has none. */
export const toPropose = (f: Facts): readonly Rec[] => on(f, "new terms").filter(({ bill: b }) => !loanOf(f, b)).map(({ bill: b, party }) => {
  const loan: FinancialInstrument = { id: `${LOANS}${b.id}`, status: "proposed", kind: "loan", counterparty: party, principal: { value: leftOn(f, b), currency: currencyOf(b) }, start_date: f.today };
  return { id: loan.id, value: { ...loan } };
});
/** The proposed loans whose debt changed, and the ones a lawyer replaces. */
export const toCorrect = (f: Facts): readonly Rec[] => debts(f).ready.flatMap(({ bill: b, route }): readonly Rec[] => {
  const l = loanOf(f, b);
  if (l?.value.status !== "proposed" || isWritten(f, b)) return [];
  if (route === "lawyer") return [{ id: l.id, value: { ...l.value, status: "retired" } }];
  return l.value.principal?.value === leftOn(f, b) ? [] : [{ id: l.id, value: { ...l.value, principal: { value: leftOn(f, b), currency: currencyOf(b) } } }];
});
/** Whether a person still has to state the terms of a loan: its rate, and the days and amounts it is paid back in. The loan is the one put to them, which may still be a draft. */
export const lacksTerms = (r: Rec, f: Facts): boolean => { const l = asKept(FinancialInstrument, r); return l?.value.status === "proposed" && on(f, "new terms").some(({ bill: b }) => l.id === `${LOANS}${b.id}` && !isWritten(f, b) && !isStated(f, b, l)); };
export const showLoan = (r: Rec, f: Facts): string => { const d = on(f, "new terms").find(({ bill: b }) => `${LOANS}${b.id}` === r.id); return d ? `${d.name} owes ${leftInWords(f, d.bill)} on bill ${numberOf(d.bill)}, which becomes a loan.` : r.id; };
/** Why the terms cannot stand: a rate, and parts that come to the whole debt on days still to come. */
export const refuseTerms = (r: Rec, f: Facts): string | null => {
  const l = asKept(FinancialInstrument, r)?.value, parts = l?.payment_schedule ?? [];
  if (l?.rate_percent === undefined || l.rate_basis === undefined || !parts.length || !l.principal) return "the loan needs a rate, whether it is fixed or floating, and the days and amounts it is paid back in";
  const { value, currency } = l.principal;
  if (l.rate_percent < 0) return "the rate cannot be below zero";
  if (parts.some((p) => p.principal?.currency !== currency || p.principal.value <= 0)) return `every part must pay back an amount above zero in ${currency}`;
  if (parts.some((p) => p.due < f.today)) return "a part cannot be due on a day that is past";
  return scheduled(l) === value ? null : `the parts come to ${inWords(scheduled(l), currency)}, and the loan is ${inWords(value, currency)}`;
};
/** The day a loan ends: the last day a part is paid back. */
export const maturity = (r: Rec): Partial<FinancialInstrument> => { const last = asKept(FinancialInstrument, r)?.value.payment_schedule?.map((p) => p.due).toSorted().at(-1); return last ? { maturity_date: last } : {}; };

/** What to ask another part of the business for: the agreement to repay, or a legal matter. */
export const wants = (f: Facts): readonly Want[] => debts(f).ready.flatMap(({ bill: b, choice, name, customer, route }): readonly Want[] => {
  const basis = [`decision-record/${choice.id}`, `invoice/${b.id}`], l = loanOf(f, b);
  if (route === "lawyer") {
    const why = (choice.value.reasons ?? []).map((r) => r.claim.replace(/\.$/, "")).join(". "), due = dueOf(f, b);
    return [{ type: LegalMatter, subject: { type: Invoice, id: b.id }, basis, about: `Recover ${leftInWords(f, b)} that ${name} owes on bill ${numberOf(b)}${due ? `, due since ${due}` : ""}. The business chose: ${words(choice)}.${why ? ` Its reasons: ${why}.` : ""}` }];
  }
  if (!isStated(f, b, l)) return [];
  const parts = (l.value.payment_schedule ?? []).map((p) => `${inWords(p.principal?.value ?? 0, currencyOf(b))} on ${p.due}`).join(" and ");
  return [{ ...agreement(b), basis: [...basis, `customer/${customer}`],
    about: `Write up and get signed the agreement to repay that ${name} made. It accepts that it owes ${leftInWords(f, b)} on bill ${numberOf(b)} as of ${l.value.start_date ?? f.today}. It pays ${parts}, at ${l.value.rate_percent} percent ${l.value.rate_basis} interest a year. While it pays on time, the business does not enforce the debt.` }];
});
/** Whether a request nobody has taken up is for an agreement a lawyer replaces, so that it is taken back. */
export const isReplaced = (r: Kept<Request>, f: Facts): boolean => on(f, "lawyer").some(({ bill: b }) => requestOf(agreement(b)) === r.id);
/** What is still to do about the loans, and what only a person can settle. */
export const unsettled = (f: Facts): { readonly toDo: readonly string[]; readonly leftOut: readonly string[] } => {
  const open = on(f, "new terms").filter(({ bill: b }) => !isWritten(f, b)), ended = open.filter(({ bill: b }) => loanOf(f, b)?.value.status === "retired");
  return {
    toDo: [...open.filter((d) => !ended.includes(d) && !isStated(f, d.bill, loanOf(f, d.bill))).map(({ bill: b }) => `a person has to accept the loan ${LOANS}${b.id} and state its terms`), ...toCorrect(f).map((r) => `the loan ${r.id} is out of date`)],
    leftOut: ended.map(({ bill: b }) => `the loan ${LOANS}${b.id} was retired, so a person has to propose it again`),
  };
};

/** The debt behind the choices. One debt is a plain amount, and more are said bill by bill. */
export const figures = (f: Facts): Figures => {
  const chosen = choices(f).filter((d) => routeOf(d) === "new terms" || routeOf(d) === "lawyer"), rows = debts(f).ready.map((d) => d.bill);
  return { "The debt to restate, before any interest both sides agree": !chosen.length ? null : rows.length > 1 ? inEach(rows.map(currencyOf), (c) => Object.fromEntries(rows.filter((b) => currencyOf(b) === c).map((b) => [b.id, leftOn(f, b)]))) : sum(rows.map((b) => leftOn(f, b))) };
};
