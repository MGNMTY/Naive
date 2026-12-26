// Which bill belongs to which legal matter, and what is still owed on it. A bill record names no matter, so code reads
// the matter's number on it, or takes the only matter the firm acts in. When it cannot tell, a person says. Pure.

import type { Facts } from "../../../../engine/program/program.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import type { Invoice as Bill, LegalMatter as Matter, Payment as Paid, Supplier as SupplierRecord } from "../../../../records/types/records.d.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { askedOn, citedIn, lastAsked, type Question } from "./asks.ts";
import { firmsOf, matters, otherMatters, underWay } from "./matters.ts";
import { all, fileOf, money, partyName, sums, type Money } from "./records.ts";

const LEGAL = /\b(law|legal|lawyers?|counsel|attorneys?|solicitors?)\b/i;
/** Whether a supplier sells legal work. */
export const sellsLegalWork = (s: Pick<SupplierRecord, "supplies">): boolean => s.supplies.some((x) => LEGAL.test(x));
/** Where a bill stands. A record that says nothing starts as a draft. */
export const stateOf = (b: Bill): NonNullable<Bill["status"]> => b.status ?? "draft";
/** The bills others sent the business, without those that were cancelled. */
export const received = (f: Facts): readonly Bill[] => all<Bill>(f, Invoice).filter((b) => b.direction === "received" && stateOf(b) !== "void");
const supplierOn = (f: Facts, b: Bill): SupplierRecord | undefined => all<SupplierRecord>(f, Supplier).find((s) => s.id === b.supplier);
export const firmOn = (f: Facts, b: Bill): string | null => supplierOn(f, b)?.party ?? null;

const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const textOf = (b: Bill): string => [b.payment_terms ?? "", ...b.lines.map((l) => l.description)].join("\n");
/** Whether a bill carries a matter's number. A short plain number, such as 12, could be anything, so it never counts. */
const carries = (b: Bill, m: Matter): boolean => {
  const id = m.client_matter_id?.trim();
  return id !== undefined && ((/\p{L}/u.test(id) && /\d/.test(id)) || id.replace(/\D/g, "").length > 4) && new RegExp(`(?:^|[^\\w-])${escaped(id)}(?:$|[^\\w-])`, "im").test(textOf(b));
};
/** Whether a bill says it is for some matter by a number such as `Matter ACME-009`. */
const saysNumber = (b: Bill): boolean => /\b(?:matter|file|case)\b\W*(?:(?:no|number|id)\b\W*)?[a-z]+-?\d/im.test(textOf(b));

const placeOn = (b: Bill): { readonly base: string; readonly on: readonly string[] } => ({ base: `matter-for-${b.id}`, on: [fileOf(Invoice, b.id)] });
/** The answer that says a bill is for no legal matter. */
export const NO_MATTER = "no-matter";
type Place = { readonly is: "of"; readonly matter: string } | { readonly is: "ask"; readonly among: readonly string[] } | { readonly is: "none" };
/** The matter a bill is for, those it could be for, or none. What a person said comes first, then the number on the bill, and a bill already put to a person stays where it was. */
export const placeOfBill = (f: Facts, b: Bill): Place => {
  const every = [...matters(f), ...otherMatters(f)], firm = firmOn(f, b), s = supplierOn(f, b);
  const said = lastAsked(f, placeOn(b));
  if (said?.status === "decided" && said.answer === NO_MATTER) return { is: "none" };
  if (said?.status === "decided" && every.some((m) => m.id === said.answer)) return { is: "of", matter: said.answer! };
  const numbered = every.filter((m) => carries(b, m));
  if (numbered.length === 1) return { is: "of", matter: numbered[0]!.id };
  const put = askedOn(f, payId(b), [fileOf(Invoice, b.id)]).at(-1), before = put ? every.find((m) => citedIn(put).includes(fileOf(LegalMatter, m.id))) : undefined;
  if (before) return { is: "of", matter: before.id };
  const acts = numbered.length ? numbered : firm === null ? [] : every.filter((m) => firmsOf(f, m).includes(firm));
  if (acts.length === 1 && !saysNumber(b)) return { is: "of", matter: acts[0]!.id };
  // A law firm's bill that no matter explains could be for any matter under way.
  const among = acts.length ? acts : s && sellsLegalWork(s) ? every.filter(underWay) : [];
  return among.length ? { is: "ask", among: among.map((m) => m.id).toSorted() } : { is: "none" };
};
/** Every bill placed with a matter, drafts too. */
export const billsOf = (f: Facts, m: Matter): readonly Bill[] => received(f).filter((b) => { const p = placeOfBill(f, b); return p.is === "of" && p.matter === m.id; });
/** The questions for the bills nobody can place, in the run of each matter they could be for. */
export const whichMatter = (f: Facts, m: Matter): readonly Question[] => received(f).flatMap((b): readonly Question[] => {
  const p = placeOfBill(f, b), firm = firmOn(f, b);
  if (p.is !== "ask" || stateOf(b) !== "issued" || !p.among.includes(m.id)) return [];
  return [{
    ...placeOn(b), question: `Which legal matter is bill ${b.invoice_number ?? b.id} from ${firm ? partyName(f, firm) : "a law firm"} for ${money(b.payable_amount)} for?`, options: [...p.among, NO_MATTER],
    reasons: [{ kind: "context", claim: "The bill gives no number that belongs to one matter on record", citations: [{ ref: fileOf(Invoice, b.id) }, ...p.among.map((id) => ({ ref: fileOf(LegalMatter, id) }))] }],
    note: `Answer with the id of the matter, or ${NO_MATTER}. The bill waits until you do.`,
  }];
});
/** What a person's answer on a bill's place leaves open, for the matters it was asked about. */
export const placedAway = (f: Facts, m: Matter): readonly string[] => received(f).flatMap((b): readonly string[] => {
  const d = lastAsked(f, placeOn(b));
  if (stateOf(b) !== "issued" || d?.status !== "decided" || !citedIn(d).includes(fileOf(LegalMatter, m.id))) return [];
  if (d.answer === NO_MATTER) return [`${b.id} is for no legal matter, by ${d.id}, so nobody is asked here to pay it`];
  return [...matters(f), ...otherMatters(f)].some((x) => x.id === d.answer) ? [] : [`the answer to ${d.id}, "${d.answer}", is no matter's id, so answer it again`];
});

/** Every payment made or being made on a bill. */
export const paymentsOn = (f: Facts, b: Bill): readonly Paid[] => all<Paid>(f, Payment).filter((p) => p.invoice === b.id && p.direction === "outgoing" && (p.kind ?? "payment") === "payment" && p.status !== "rejected" && p.status !== "cancelled");
/** The bills that were cancelled and yet have money paid on them, or being paid. */
export const cancelledButPaid = (f: Facts): readonly Bill[] => all<Bill>(f, Invoice).filter((b) => b.direction === "received" && stateOf(b) === "void" && paymentsOn(f, b).length > 0);
/** What nobody has paid or is paying yet, never below zero. */
export const leftOn = (f: Facts, b: Bill): Money => {
  const paid = sums(paymentsOn(f, b).map((p) => p.amount)).find((s) => s.currency === b.payable_amount.currency)?.value ?? 0;
  return { value: Math.max(0, Math.round((b.payable_amount.value - paid) * 100) / 100), currency: b.payable_amount.currency };
};

export const REFUSE = "do-not-pay";
export const payId = (b: Bill): string => `pay-${b.id}`;
/** The answer that says yes. It names the sum and who gets it, so a yes to one sum or firm can never pay another. */
export const payAnswer = (f: Facts, b: Bill): string => `pay-${String(b.payable_amount.value).replace(".", "-")}-${b.payable_amount.currency.toLowerCase()}-to-${firmOn(f, b) ?? "nobody"}`;
/** The question of whether to pay a bill for one matter, by which its decision is found. */
export const payOn = (b: Bill, m: Matter): { readonly base: string; readonly on: readonly string[] } => ({ base: payId(b), on: [fileOf(LegalMatter, m.id), fileOf(Invoice, b.id)] });
/** What a person said of a bill as it stands now. An answer given to another sum or another firm is no answer. */
export const answerOn = (f: Facts, b: Bill, m: Matter): "not-asked" | "waiting" | "withdrawn" | "pay" | "refuse" | "unclear" => {
  const d = lastAsked(f, payOn(b, m));
  if (!d || (d.status !== "withdrawn" && !d.candidates?.some((c) => c.id === payAnswer(f, b)))) return "not-asked";
  if (d.status === "withdrawn") return "withdrawn";
  return d.status !== "decided" ? "waiting" : d.answer === payAnswer(f, b) ? "pay" : d.answer === REFUSE ? "refuse" : "unclear";
};
/** The bills that count as a matter's cost: neither a draft nor one a person refused. */
export const costsOf = (f: Facts, m: Matter): readonly Bill[] => billsOf(f, m).filter((b) => stateOf(b) !== "draft" && (stateOf(b) === "settled" || answerOn(f, b, m) !== "refuse"));
