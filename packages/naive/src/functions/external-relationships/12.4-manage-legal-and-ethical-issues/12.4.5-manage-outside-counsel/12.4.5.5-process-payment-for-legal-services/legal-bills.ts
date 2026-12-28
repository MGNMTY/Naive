// 12.4.5.5 "Process payment for legal services": each bill a law firm sends for a matter is held against the agreement, the
// budget the business accepted and the work it checked. Code lays what it found before a person as one decision for each
// bill, and asks again when the sum or the firm changes. The answer itself names both, so a yes covers only what the person read. Only a person says pay, and
// the owner of payments is then asked to pay it. Nothing here moves money.

import { create, modify, modifyRaised, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts } from "../../../../../engine/program/program.ts";
import { wantIn } from "../../../../../engine/program/request-id.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { CounselWork as Work, DecisionRecord as Decision, Invoice as Bill, LegalMatter as Matter, Request as RequestRecord } from "../../../../../records/types/records.d.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { askedFor, citedIn, DRAFTED_BY, idle, KEPT_TRUE, lastAsked, overtaken, owed, toCorrect, toPut, toRaise, toReword, unput, type Ask, type Question } from "../asks.ts";
import { answerOn, billsOf, cancelledButPaid, costsOf, firmOn, leftOn, payAnswer, paymentsOn, payOn, placedAway, received, REFUSE, sellsLegalWork, stateOf, whichMatter } from "../bills.ts";
import { acceptedBudget, totalOf } from "../budgets.ts";
import { contractWith, matters } from "../matters.ts";
import { nameOf } from "../privacy.ts";
import { all, amounts, basisRef, count, fileOf, money, named, partyName, sums } from "../records.ts";

/** How the ids of this activity's decisions begin. */
const NAMED = { ids: ["pay-", "matter-for-"] } as const;
type Reason = NonNullable<Decision["reasons"]>[number];
type Row = { readonly m: Matter; readonly bill: Bill };
/** Every bill of the matters this run is for. */
const bills = (f: Facts): readonly Row[] => matters(f).flatMap((m) => billsOf(f, m).map((bill) => ({ m, bill })));
const number = (b: Bill): string => (b.invoice_number ?? b.id).trim().toLowerCase();
const same = (a: Bill, b: Bill): boolean => a.payable_amount.value === b.payable_amount.value && a.payable_amount.currency === b.payable_amount.currency;
const sender = (f: Facts, b: Bill): string => { const p = firmOn(f, b); return p ? partyName(f, p) : "the sender"; };
const HOURS = /\b(hours?|hrs?)\b/i;

/** The requests to pay a bill that were made while it was placed with another matter, and that nobody turned down. */
const askedElsewhere = (f: Facts, m: Matter, bill: Bill): readonly RequestRecord[] => all<RequestRecord>(f, Request).filter((r) => r.wants === Payment.id && (r.status === "requested" || r.status === "approved") && r.about.startsWith("Pay ") && !r.basis?.includes(basisRef(LegalMatter, m.id))
  && all<Decision>(f, DecisionRecord).some((d) => r.basis?.includes(basisRef(DecisionRecord, d.id)) && citedIn(d).includes(fileOf(Invoice, bill.id))));

/** What speaks against paying a bill as it stands, each with the record it rests on. Pure. */
export const against = (f: Facts, { m, bill }: Row): readonly Reason[] => {
  const no = (claim: string, ...refs: string[]): Reason => ({ kind: "against", claim, ...(refs.length ? { citations: refs.map((ref) => ({ ref })) } : {}) });
  const party = firmOn(f, bill), currency = bill.payable_amount.currency, out: Reason[] = [];
  if (party === null) out.push(no("It names no supplier that is a party on record, so nobody can tell who would be paid"));
  else {
    const b = acceptedBudget(f, m, party), before = costsOf(f, m).filter((x) => firmOn(f, x) === party && x.id !== bill.id && (x.issue_date < bill.issue_date || (x.issue_date === bill.issue_date && x.id < bill.id)));
    const total = sums([...before, bill].map((x) => x.payable_amount)).find((s) => s.currency === currency)!, agreed = b ? totalOf(b).find((s) => s.currency === currency) : undefined;
    const top = Math.max(-Infinity, ...(b?.rates ?? []).filter((r) => r.rate.currency === currency).map((r) => r.rate.value));
    const dear = top === -Infinity ? 0 : bill.lines.filter((l) => HOURS.test(l.description) && l.unit_price?.currency === currency && l.unit_price.value > top).length;
    if (!contractWith(f, m, party)) out.push(no(`No agreement with ${partyName(f, party)} is in force`));
    if (!b) out.push(no("The business has accepted no budget from this firm for this matter"));
    else if (!agreed) out.push(no(`The accepted budget has no figure in ${currency}`, fileOf(MatterBudget, b.id)));
    else if (total.value > agreed.value) out.push(no(`With this bill the matter has cost ${money(total)}, and the accepted budget is ${money(agreed)}`, fileOf(MatterBudget, b.id)));
    if (dear) out.push(no(`${count(dear, "line")} ${dear === 1 ? "charges" : "charge"} more an hour than any rate in the accepted budget`));
    if (!all<Work>(f, CounselWork).some((w) => w.matter === m.id && w.from === party && (w.status === "resolved" || w.status === "closed"))) out.push(no("No work from this firm has been checked for this matter"));
  }
  const twins = received(f).filter((x) => x.id !== bill.id && x.supplier === bill.supplier && (number(x) === number(bill) || (same(x, bill) && (!x.invoice_number || !bill.invoice_number))));
  for (const t of twins) out.push(no(number(t) === number(bill) ? `It has the same number as ${t.id}` : `It asks for the same sum as ${t.id} and may be the same bill`, fileOf(Invoice, t.id)));
  for (const t of cancelledButPaid(f)) if (t.supplier === bill.supplier && (number(t) === number(bill) || same(t, bill))) out.push(no(`${t.id} was cancelled and looks like the same bill, and ${amounts(sums(paymentsOn(f, t).map((p) => p.amount)))} is paid or being paid on it`, fileOf(Invoice, t.id)));
  for (const r of askedElsewhere(f, m, bill)) out.push(no(`${r.id} already asks for this bill to be paid, for another matter`));
  const wrong = bill.lines.filter((l) => l.quantity !== undefined && l.unit_price && l.unit_price.currency === l.line_amount.currency && Math.abs(l.quantity * l.unit_price.value - l.line_amount.value) >= 0.01).length;
  if (wrong) out.push(no(`${count(wrong, "line")} ${wrong === 1 ? "does" : "do"} not add up: the number times the price is not the amount`));
  const summed = sums([...bill.lines.map((l) => l.line_amount), bill.tax_total]);
  if (summed.length > 1 || summed[0]?.currency !== currency || bill.currency !== currency) out.push(no(`It mixes currencies: ${named([...new Set([bill.currency, currency, ...summed.map((s) => s.currency)])])}`));
  else if (summed[0].value !== bill.payable_amount.value) out.push(no(`Its lines and tax add up to ${amounts(summed)}, and it asks for ${money(bill.payable_amount)}`));
  return out;
};

/** The question for each bill that is sent, not paid in full, from a firm on record and placed with a matter. */
const payQuestions = (f: Facts): readonly Question[] => bills(f).filter(({ bill }) => stateOf(bill) === "issued" && firmOn(f, bill) !== null && leftOn(f, bill).value > 0).map((row): Question => {
  const { m, bill } = row, wrong = against(f, row), paid = paymentsOn(f, bill), contract = firmOn(f, bill) ? contractWith(f, m, firmOn(f, bill)!) : null;
  const due = bill.due_date ? bill.due_date < f.today ? ` was due on ${bill.due_date}, which has passed` : ` is due on ${bill.due_date}` : "";
  return {
    ...payOn(bill, m), exact: true, class: "spend-money", question: `Should the business pay ${sender(f, bill)} ${money(bill.payable_amount)} for ${nameOf(m)}?`,
    candidates: [{ id: payAnswer(f, bill), label: `Pay ${sender(f, bill)} ${money(bill.payable_amount)}`, proposed_by: DRAFTED_BY }, { id: REFUSE, label: "Do not pay", proposed_by: DRAFTED_BY }],
    reasons: [
      { kind: "context", claim: `Bill ${bill.invoice_number ?? bill.id} of ${bill.issue_date}${due}`, citations: [{ ref: fileOf(LegalMatter, m.id) }, { ref: fileOf(Invoice, bill.id) }] },
      ...(paid.length ? [{ kind: "context", claim: `${amounts(sums(paid.map((p) => p.amount)))} of it is paid or being paid already. A yes pays what is left of the bill when it is asked for, which is now ${money(leftOn(f, bill))}`, citations: paid.map((p) => ({ ref: fileOf(Payment, p.id) })) } satisfies Reason] : []),
      ...(wrong.length ? wrong : [{ kind: "for", claim: `It is within the accepted budget, the agreement ${contract?.id ?? ""} is in force, and work from this firm has been checked` } satisfies Reason]),
    ],
    ...(bill.due_date ? { due: `${bill.due_date}T00:00:00Z` } : {}),
  };
});
const asking = (f: Facts): readonly Question[] => [...matters(f).flatMap((m) => whichMatter(f, m)), ...payQuestions(f)];
const billReads = [DecisionRecord, Party, People, Supplier, Contract, MatterBudget, CounselWork, Payment] as const;
/** Lays each bill before a person. What the bill says of the matter stays in the bill. */
export const proposePayment = task.code.compute({
  title: "Ask a person whether to pay each bill, or which matter it is for",
  act: create(DecisionRecord, "id", NAMED),
  reads: [LegalMatter],
  mayRead: [Invoice, ...billReads],
  compute: (f) => toPut(f, asking(f)),
});
/** Keeps each open question true while it waits. */
export const updatePayment = task.code.compute({
  title: "Bring each open question about a bill up to date",
  act: modify(DecisionRecord, KEPT_TRUE, NAMED),
  reads: [LegalMatter],
  mayRead: [Invoice, ...billReads],
  compute: (f) => toReword(f, asking(f)),
});

/** The installments nobody has paid, in words, the earliest counted as paid first. */
const unpaid = (by: NonNullable<Bill["installments"]>, paid: number): readonly string[] => {
  let over = Math.round(paid * 100);
  return by.toSorted((a, b) => a.due_date.localeCompare(b.due_date)).flatMap((i) => {
    const cents = Math.round(i.amount.value * 100), rest = Math.max(0, cents - over);
    over = Math.max(0, over - cents);
    return rest ? [`${money({ value: rest / 100, currency: i.amount.currency })} by ${i.due_date}`] : [];
  });
};
/** When what is left of a bill falls due: by its installments when they add up to it, otherwise in one sum. */
const when = (f: Facts, b: Bill): string => {
  const by = b.installments ?? [], whole = sums(by.map((i) => i.amount)), left = leftOn(f, b);
  if (whole.length === 1 && whole[0]!.currency === left.currency && whole[0]!.value === b.payable_amount.value) return `, in parts: ${named(unpaid(by, b.payable_amount.value - left.value))}`;
  return b.due_date ? `, due on ${b.due_date}` : "";
};
/** The part of a request to pay that names who gets the money and how much. */
const paying = (f: Facts, b: Bill): string => `Pay ${sender(f, b)} ${money(leftOn(f, b))} for bill`;
/** The payments to ask for: one for each yes, for what is left on the bill. */
const payments = (f: Facts): readonly Ask[] => bills(f).filter(({ m, bill }) => stateOf(bill) === "issued" && answerOn(f, bill, m) === "pay" && leftOn(f, bill).value > 0).map(({ m, bill }): Ask => {
  const yes = lastAsked(f, payOn(bill, m))!;
  return {
    wants: Payment, matter: m, on: [DecisionRecord, yes.id], once: true, from: "12.4.5.5", figure: paying(f, bill),
    about: `${paying(f, bill)} ${bill.invoice_number ?? bill.id} (invoice ${bill.id})${when(f, bill)}. A person decided it in ${yes.id}.`,
  };
});
/** Asks for each approved bill to be paid. */
export const askPayment = task.code.compute({
  title: "Ask for each approved bill to be paid",
  act: create(Request),
  reads: [LegalMatter],
  mayRead: [Invoice, DecisionRecord, Request, Party, People, Supplier, Payment, CounselWork, MatterBudget],
  compute: (f) => toRaise(f, payments(f)),
});

/**
 * Keeps each request to pay true while nobody has answered it: what is left to pay, or that nothing is, because the bill
 * changed, was cancelled, was paid another way or was answered again.
 */
export const correctPayment = task.code.compute({
  title: "Correct or take back a payment asked for when its bill changes",
  act: modifyRaised(Request, ["about"]),
  reads: [LegalMatter],
  mayRead: [Invoice, DecisionRecord, Request, Party, People, Supplier, Payment, CounselWork, MatterBudget],
  compute: (f) => matters(f).flatMap((m) => toCorrect(f, "12.4.5.5", m, payments(f))),
});

/** What is still open on one bill, in words. */
const openOn = (f: Facts, { m, bill: b }: Row): readonly string[] => {
  const said = answerOn(f, b, m), id = lastAsked(f, payOn(b, m))?.id ?? payOn(b, m).base, paying = paymentsOn(f, b);
  switch (stateOf(b)) {
    case "draft": return [`${b.id} is still a draft, so nobody is asked to pay it`];
    case "disputed": return [`${b.id} is disputed`];
    case "settled": return b.spend !== undefined && all<{ readonly id: string }>(f, SpendRegister).some((s) => s.id === b.spend) ? [] : [`${b.id} is paid and not in the spend register`];
    default: return [
      ...(paying.length ? [`${amounts(sums(paying.map((p) => p.amount)))} of ${b.id} is in ${named(paying.map((p) => p.id))}`] : []),
      ...(said === "waiting" ? [`${id} waits for a person to decide`] : said === "unclear" ? [`the answer to ${id} is neither ${payAnswer(f, b)} nor ${REFUSE}`] : said === "withdrawn" ? [`${id} was withdrawn, so nobody has said whether to pay ${b.id}. Reopen it to answer`] : firmOn(f, b) === null ? [`${b.id} is from no supplier with a party on record, so nobody can be asked to pay it`] : said === "refuse" ? [`a person decided not to pay ${b.id}, and nobody has told the firm`] : said === "pay" && leftOn(f, b).value > 0 ? [`${b.id} is approved and not paid in full yet`] : []),
    ];
  }
};

/** The decision a request to pay carries out, or null for any other request. */
const paidFor = (id: string): string | null => { const want = wantIn(id); return want?.wants === Payment.id && want.about?.type === DecisionRecord.id ? want.about.id : null; };
/** Whether an approved request was carried out: its decision's bill is paid in full and still the bill a person said yes to. */
const settledBy = (f: Facts, id: string): boolean => bills(f).some(({ m, bill }) => leftOn(f, bill).value === 0 && answerOn(f, bill, m) === "pay" && paidFor(id) === (lastAsked(f, payOn(bill, m))?.id ?? null));

/** The activity's exit check: every bill of the matter was put to a person, and each approved one is asked to be paid. */
export const settled: Check = {
  says: "every bill for the matter was put to a person, and each one approved is paid or asked to be paid",
  reads: [LegalMatter, Invoice, Request, SpendRegister, ...billReads].map(placeOf),
  check: (f) => {
    const rows = bills(f), late = [...unput(f, asking(f)), ...owed(f, "12.4.5.5", matters(f), payments(f))];
    if (late.length) return { ok: false, why: `${named(late)} ${late.length === 1 ? "is" : "are"} not asked as the records stand` };
    const which = [...new Set(matters(f).flatMap((m) => whichMatter(f, m)).map((q) => `${q.base} waits for a person to say which matter the bill is for`))];
    const lowers = [...rows.flatMap((r) => openOn(f, r)), ...which];
    for (const a of payments(f)) {
      const r = askedFor(f, a);
      if (r?.status === "approved" && !r.about.includes(a.figure!)) lowers.push(`${r.id} was approved for another sum than is left on the bill now, so tell whoever pays it: ${a.about}`);
      if (r?.status === "rejected") lowers.push(`${r.id} was turned down`);
    }
    for (const m of matters(f)) {
      lowers.push(...placedAway(f, m), ...overtaken(f, "12.4.5.5", m, payments(f)).filter((id) => !settledBy(f, id)).map((id) => `${id} was approved, and its bill has changed or is paid, so check that it is not paid twice`));
      lowers.push(...["pay-", "matter-for-"].flatMap((p) => idle(f, p, fileOf(LegalMatter, m.id), asking(f))).map((id) => `${id} is not needed any more, so withdraw it`));
      lowers.push(...received(f).filter((b) => stateOf(b) === "issued" && b.supplier === undefined && sellsLegalWork({ supplies: b.lines.map((l) => l.description) })).map((b) => `${b.id} reads like a lawyer's bill and names no supplier, so nobody is asked to pay it`));
    }
    const paid = rows.filter(({ bill }) => stateOf(bill) === "settled").length;
    return { ok: true, why: rows.length ? `${count(rows.length, "bill")}, ${paid} paid` : "no bill for this matter", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
