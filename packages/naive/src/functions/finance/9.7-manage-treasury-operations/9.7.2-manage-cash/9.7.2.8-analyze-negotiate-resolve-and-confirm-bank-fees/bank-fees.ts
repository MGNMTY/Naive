// The bank's fee bills (9.7.2.8): each charge held against the price agreed and the payments really made, what is wrong
// written on the bill, the talk with the bank asked for, and the founder asked what to do. Only the reasons are a model's words.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/import.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { briefFor, cents, kept, leftOut, monthStart, ready, say, split, sum, todayOf, without, wrongWords, type Kept } from "../../treasury-records.ts";

const FROM = "9.7.2.8";
/** How the ids of this activity's questions begin. */
export const FEES = "bank-fees-";
type Bill = Kept<Invoice>;
type Line = Invoice["lines"][number];
type Fault = NonNullable<Invoice["exceptions"]>[number];
type Method = NonNullable<Payment["method"]>;

const accountsAt = (f: Facts, bank: string | undefined): readonly Kept<MoneyAccount>[] => kept(f, MoneyAccount).filter((a) => a.value.party !== undefined && a.value.party === bank);
/** Every bill from a bank the business has an account with, the settled ones too. */
const billed = (f: Facts): readonly Bill[] => kept(f, Invoice).filter(({ value: b }) =>
  b.direction === "received" && b.status !== "void" && b.status !== "draft" && (b.kind === undefined || b.kind === "invoice") && accountsAt(f, b.supplier).length > 0);
const readable = (b: Bill): boolean => b.value.lines.length > 0 && b.value.lines.every((l) => l.quantity !== undefined && l.unit_price !== undefined);
/** The fee bills still to be settled whose every charge says how many and at what price. */
const toCheck = (f: Facts): readonly Bill[] => billed(f).filter((b) => b.value.status !== "settled" && readable(b));

/** The price agreed for a service on the day of the bill, from the newest price list the bank gave by then. */
const agreed = (f: Facts, b: Bill, l: Line): number | undefined => kept(f, Quote).map((q) => q.value)
  .filter((q) => q.direction === "received" && (q.status === "issued" || q.status === "settled") && (q.supplier ?? q.party) === b.value.supplier && q.issue_date <= b.value.issue_date && (!q.valid_until || q.valid_until >= b.value.issue_date))
  .toSorted((x, y) => y.issue_date.localeCompare(x.issue_date))
  .flatMap((q) => q.lines).find((x) => x.description.trim().toLowerCase() === l.description.trim().toLowerCase() && x.unit_price?.currency === l.unit_price?.currency)?.unit_price?.value;

/** How a charge names the kind of payment it is for. */
const METHODS: readonly (readonly [Method, RegExp])[] = [["direct-debit", /direct debit/i], ["standing-order", /standing order/i], ["transfer", /transfer|\bwire|\bach\b|sepa/i], ["card", /\bcard/i], ["check", /\bche(?:ck|que)s?\b/i], ["cash", /\bcash\b/i]];
/** A charge for a stretch of time is not one for each payment. */
const BY_TIME = /\b(month|year|annual|quarter|week|account|rental)/i;
const FIRST_DAYS = 10;
/** The month a bill closes: a bill from the first days of a month is for the one before. */
const monthOf = (b: Bill): string => monthStart(b.value.issue_date, Number(b.value.issue_date.slice(8, 10)) <= FIRST_DAYS ? -1 : 0);
/** The days a bill covers: from where the bill before it stopped, or its own month when there is none. */
const daysOf = (f: Facts, b: Bill): { readonly from: string; readonly before: string } => {
  const month = monthOf(b), last = billed(f).filter((x) => x.value.supplier === b.value.supplier && monthOf(x) < month).map(monthOf).toSorted().at(-1);
  return { from: last && last >= monthStart(month, -12) ? monthStart(last, 1) : month, before: monthStart(month, 1) };
};
/** How many payments of the charged kind were made, or null when the charge is not for payments or no payment says how it was made. One the bank sent back still counts. */
const made = (f: Facts, b: Bill, l: Line): number | null => {
  const method = BY_TIME.test(l.description) ? undefined : METHODS.find(([, words]) => words.test(l.description))?.[0], accounts = new Set(accountsAt(f, b.value.supplier).map((a) => a.id));
  const known = kept(f, Payment).map((p) => p.value).filter((p) => p.status === "fulfilled" && p.money_account !== undefined && accounts.has(p.money_account) && p.method && p.value_date);
  if (!method || !known.length) return null;
  const { from, before } = daysOf(f, b), way = /outgoing|sent|\bout\b/i.test(l.description) ? "outgoing" : /incoming|received|\bin\b/i.test(l.description) ? "incoming" : null;
  return known.filter((p) => p.method === method && (way === null || p.direction === way) && (p.value_date ?? "") >= from && (p.value_date ?? "") < before).length;
};

const sameCharge = (a: Line, b: Line): boolean => a.description === b.description && a.quantity === b.quantity && a.unit_price?.value === b.unit_price?.value;
/** The charges of a bill, each once. */
const charges = (b: Bill): readonly Line[] => b.value.lines.filter((l, n, all) => all.findIndex((x) => sameCharge(x, l)) === n);
/** What is wrong with a bill, without the day it was found. */
const faults = (f: Facts, b: Bill): readonly Omit<Fault, "found_on">[] => charges(b).flatMap((l) => {
  const line = l.description, count = made(f, b, l), price = agreed(f, b, l), currency = l.unit_price?.currency, times = b.value.lines.filter((x) => sameCharge(x, l)).length;
  return [
    ...(times > 1 ? [{ kind: "duplicate" as const, line, detail: `charged ${times} times on one bill` }] : []),
    ...(count === null || count === l.quantity ? [] : [{ kind: "quantity" as const, line, detail: `${l.quantity} billed and ${count} made` }]),
    ...(price === undefined || price === l.unit_price?.value ? [] : [{ kind: "price" as const, line, detail: `${l.unit_price?.value} ${currency} charged and ${price} ${currency} agreed` }]),
  ];
});
const inWords = (f: Facts, b: Bill): readonly string[] => faults(f, b).map((w) => `${w.line}: ${w.detail}`);

/** The kinds of fault this activity finds. Any other on the bill, and one somebody has settled, belongs to whoever wrote it. */
const isOurs = (x: Fault): boolean => (x.kind === "quantity" || x.kind === "price" || x.kind === "duplicate") && x.line !== undefined && !x.resolved_on;
/** The bill's list of faults as it should stand. One found before keeps the day it was found and who is on it. */
const listed = (f: Facts, b: Bill): readonly Fault[] => {
  const was = b.value.exceptions ?? [], settled = (w: Omit<Fault, "found_on">) => was.some((x) => x.resolved_on && x.kind === w.kind && x.line === w.line && x.detail === w.detail);
  return [...was.filter((x) => !isOurs(x)), ...faults(f, b).filter((w) => !settled(w)).map((w) => ({ found_on: todayOf(f), ...was.find((x) => isOurs(x) && x.kind === w.kind && x.line === w.line), ...w }))];
};
const sorted = (xs: readonly Fault[]): string => JSON.stringify(xs.map((x) => `${x.kind} ${x.line} ${x.detail}`).toSorted());
const unmarked = (f: Facts, b: Bill): boolean => sorted(b.value.exceptions ?? []) !== sorted(listed(f, b));
export const markBills = (f: Facts): readonly Rec[] => toCheck(f).filter((b) => unmarked(f, b)).map((b) => ({ id: b.id, value: { ...b.value, exceptions: listed(f, b) } }));
/** A change to a bill that is live waits for a person's yes. These are the ones this activity left waiting. */
export const isMarked = (r: Rec, f: Facts): boolean => r.held !== undefined && toCheck(f).some((b) => b.id === r.id);
export const showFaults = (r: Rec, f: Facts): string => { const b = toCheck(f).find((x) => x.id === r.id); return b ? [`Bill ${b.value.invoice_number ?? b.id} from ${b.value.supplier}:`, ...inWords(f, b)].join("\n") : r.id; };

const talkOf = (f: Facts, b: Bill): Kept<Request> | undefined => kept(f, Request).find((r) => r.id === requestIdFor(Interaction, b.id));
const talkWords = (f: Facts, b: Bill): string => {
  const words = inWords(f, b), asks = `Put on record the talk with ${b.value.supplier} about bill ${b.value.invoice_number ?? b.id}`;
  return words.length ? `${asks}, and what it answers on each of these. ${words.map((w) => `${w}.`).join(" ")}` : `${asks}. Nothing on the bill is wrong any more.`;
};
const oldTalk = (f: Facts, b: Bill): boolean => { const r = talkOf(f, b)?.value; return r?.from === FROM && r.status === "requested" && r.about !== talkWords(f, b); };
export const askForTalk = (f: Facts): readonly Rec[] => toCheck(f).filter((b) => faults(f, b).length && !talkOf(f, b)).map((b) => {
  const id = requestIdFor(Interaction, b.id);
  return { id, value: { id, wants: Interaction.id, about: talkWords(f, b), from: FROM, basis: [...accountsAt(f, b.value.supplier).map((a) => a.id), b.id], raised: todayOf(f), status: "requested" } };
});
export const correctTalk = (f: Facts): readonly Rec[] => toCheck(f).filter((b) => oldTalk(f, b)).flatMap((b) => { const r = talkOf(f, b); return r ? [{ id: r.id, value: { ...r.value, about: talkWords(f, b) } }] : []; });

const choiceOf = (f: Facts, b: Bill): Kept<DecisionRecord> | undefined => kept(f, DecisionRecord).find((d) => d.id === `${FEES}${b.id}`);
const questionOf = (f: Facts, b: Bill) => ({
  question: `The bank charged ${b.value.payable_amount.value} ${b.value.payable_amount.currency} for ${accountsAt(f, b.value.supplier).map((a) => a.value.name ?? a.id).join(" and ")}. Do we accept that?`,
  options: ["Accept the fees", "Change the services used", "Move to another bank"],
});
const shownFor = (f: Facts, b: Bill) => ({
  wrong: inWords(f, b), charges: b.value.lines.map((l) => ({ service: l.description, quantity: l.quantity, unit_price: l.unit_price, line_amount: l.line_amount, agreed_price: agreed(f, b, l) ?? "none agreed" })),
});
const oldChoice = (f: Facts, b: Bill): boolean => {
  const d = choiceOf(f, b)?.value;
  return d?.status === "open" && (d.question !== questionOf(f, b).question || (d.reasons ?? []).length < inWords(f, b).length || wrongWords((d.reasons ?? []).map((r) => r.claim).join("\n"), inWords(f, b), shownFor(f, b)) !== null);
};
export const toAsk = (f: Facts): readonly Brief[] => toCheck(f).filter((b) => faults(f, b).length && !choiceOf(f, b)).map((b) => {
  const id = `${FEES}${b.id}`;
  return { about: id, inputs: shownFor(f, b), fixed: { id, status: "open", ...questionOf(f, b) } };
});
export const toAskAgain = (f: Facts): readonly Brief[] => toCheck(f).filter((b) => oldChoice(f, b)).map((b) => {
  return { about: `${FEES}${b.id}`, inputs: shownFor(f, b), fixed: { ...without(choiceOf(f, b)?.value, "reasons"), question: questionOf(f, b).question } };
});
export const refuseReasons = (d: Rec, f: Facts): string | null => {
  const b = toCheck(f).find((x) => `${FEES}${x.id}` === d.id), brief = briefFor([...toAsk(f), ...toAskAgain(f)], d);
  return b && brief ? wrongWords((Array.isArray(d.value["reasons"]) ? d.value["reasons"] : []).map((r: unknown) => typeof r === "object" && r !== null && "claim" in r ? String(r.claim) : "").join("\n"), inWords(f, b), brief.inputs) : `${d.id} is no question to ask now`;
};

/** What a bill should have come to, or null when a charge on it has no agreed price. */
const shouldBe = (f: Facts, b: Bill): number | null => {
  const totals = charges(b).map((l) => { const price = agreed(f, b, l); return price === undefined ? null : (made(f, b, l) ?? l.quantity ?? 0) * price; });
  return totals.includes(null) ? null : sum(totals.map((n) => n ?? 0));
};
/** What went to banks over the last twelve months: their bills, and what they kept back from a payment at the business's cost. */
const yearly = (f: Facts): readonly { readonly currency: string; readonly value: number }[] => {
  const today = todayOf(f), from = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`, lately = (d: string | undefined): boolean => d !== undefined && d >= from && d <= today;
  return [...billed(f).filter((b) => lately(b.value.issue_date)).map((b) => b.value.payable_amount),
    ...kept(f, Payment).flatMap(({ value: p }) => lately(p.value_date) && p.status === "fulfilled" && p.bank_charges?.amount && p.bank_charges.borne_by !== "them" ? [p.bank_charges.amount] : [])];
};

export const feesEntry = ready("an account whose bank is known, and a fee bill that shows how many of each service the bank charged and at what price", [MoneyAccount, Invoice], (f) => billed(f).some(readable));
export const feesExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const bills = toCheck(f), paid = yearly(f), should = bills.flatMap((b) => { const n = shouldBe(f, b); return n === null ? [] : [{ id: b.id, currency: b.value.currency, value: n }]; });
  const undone = bills.filter((b) => unmarked(f, b) || oldTalk(f, b) || oldChoice(f, b) || (faults(f, b).length > 0 && (!talkOf(f, b) || !choiceOf(f, b)))).map((b) => b.id);
  const unpriced = bills.flatMap((b) => charges(b).filter((l) => agreed(f, b, l) === undefined).map((l) => `${l.description} on ${b.id}`));
  // The figures are said even while a person still has to agree to a change to the bill.
  return { ok: !undone.length, why: say({
    "What the bank should have charged": should.length ? split(should.map((x) => x.currency), (c) => Object.fromEntries(should.filter((x) => x.currency === c).map((x) => [x.id, cents(x.value)]))) : null,
    "What the bank has cost the business over the last twelve months": split(paid.map((x) => x.currency), (c) => sum(paid.filter((x) => x.currency === c).map((x) => x.value))),
  }, [
    ...(undone.length ? [`What is wrong is not yet written down for ${undone.join(", ")}.`] : []),
    ...(unpriced.length ? [`No price was agreed for ${[...new Set(unpriced)].join(", ")}, so only the number was checked. Ask the bank for its price list.`] : []),
    ...(bills.some((b) => charges(b).some((l) => made(f, b, l) !== null)) || !bills.length ? [] : ["The number of payments was not checked, because no payment says how and when it was made."]),
    ...leftOut(billed(f).filter((b) => b.value.status !== "settled" && !readable(b)).map((b) => b.id), "the bill does not show each service, its quantity and its price"),
  ]) };
};
