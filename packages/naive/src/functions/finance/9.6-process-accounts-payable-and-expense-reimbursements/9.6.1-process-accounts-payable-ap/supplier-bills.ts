// What the bills of a business's suppliers say: which came in by hand, which are held up and why, and what a supplier who
// asks can be told. Every figure and every settled word is worked out here from the records.
import type { Facts } from "../../../../engine/program/program.ts";
import { wantIn } from "../../../../engine/program/request-id.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { withWord, type Asking, type Want } from "../../asks-for-records.ts";
import { says, inWords, orUnknown, rounded, total, type Held } from "../../figures-and-words.ts";
import { groupedBy, readerOf, sortedBy, type Sorted } from "../../records-of-a-run.ts";

const invoices = readerOf(Invoice), suppliers = readerOf(Supplier), connections = readerOf(Connection), payments = readerOf(Payment), orders = readerOf(PurchaseOrder), shipments = readerOf(Shipment), exchanges = readerOf(Interaction), requests = readerOf(Request);
/** The bills suppliers sent. A credit note is the supplier taking something back, so it is no bill of its own. */
const received = (f: Facts): readonly Invoice[] => invoices(f).map((i) => i.value).filter((i) => i.direction === "received" && i.status !== "void" && i.status !== "draft" && (i.kind === undefined || i.kind === "invoice"));
const supplierOf = (f: Facts, id: string | undefined): Supplier | undefined => suppliers(f).find((s) => s.id === id)?.value;
const paidOn = (f: Facts, bill: Invoice): readonly Payment[] => payments(f).map((p) => p.value).filter((p) => p.invoice === bill.id && p.amount.currency === bill.payable_amount.currency);
const hasLeft = (p: Payment): boolean => p.status === "fulfilled" && p.returned === undefined;
/** What has left the bank for a bill and not come back. */
const amountPaid = (f: Facts, bill: Invoice): number => total(paidOn(f, bill).filter(hasLeft), (p) => (p.direction === "incoming" ? -p.amount.value : p.amount.value));

// 9.6.1.2: bills that come in by hand.

/** So many bills by hand in a year are worth a link. Fewer are typed in sooner than one is set up. */
const WORTH_A_LINK = 3, LINK = "9.6.1.2";
const links = (f: Facts): readonly Connection[] => connections(f).map((c) => c.value).filter((c) => c.status !== "revoked");
const carriesBills = (c: Connection): boolean => c.authoritative_for.some((a) => a.record === Invoice.id);
const yearBefore = (day: string): string => `${Number(day.slice(0, 4)) - 1}${day.slice(4)}`;
/** The bills of the last twelve months, when no link that works brings bills in. A bill with no day it came in counts by the day on it. */
const byHand = (f: Facts): readonly Invoice[] => links(f).some((c) => c.status === "connected" && carriesBills(c)) ? [] : received(f).filter((b) => (b.document?.received_on ?? b.issue_date) > yearBefore(f.today));
export const billsByHand = (f: Facts): Readonly<Record<string, number>> | null => orUnknown(Object.fromEntries([...groupedBy(byHand(f), (b) => b.supplier ?? "a supplier the bill does not name")].map(([s, all]) => [s, all.length])));
/** The supplier an earlier request for the link was named after. One link is for them all, so it is asked for once, whoever sends bills by then. */
const askedAbout = (f: Facts): string | undefined => requests(f).flatMap((r) => (r.value.from === LINK ? wantIn(r.id)?.about?.id ?? [] : []))[0];
const listed = (names: readonly string[]): string => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
/** The link to ask for, or none: a link that is being set up or is failing is somebody's work already, and a supplier not approved is left out. */
const linkWanted = (f: Facts): readonly Want[] => {
  const from = byHand(f).filter((b) => { const s = supplierOf(f, b.supplier); return b.supplier !== undefined && (!s || s.status === "approved" || s.status === "conditional"); }), names = links(f).map((c) => c.system ?? c.title ?? c.id).toSorted();
  if (from.length < WORTH_A_LINK || links(f).some(carriesBills)) return [];
  const ids = [...new Set(from.flatMap((b) => b.supplier ?? []))].toSorted(), known = ids.filter((id) => supplierOf(f, id));
  return [{
    type: Connection, subject: { type: Supplier, id: askedAbout(f) ?? ids[0] ?? "" }, basis: [...known.map((id) => `supplier/${id}`), ...from.map((b) => `invoice/${b.id}`).toSorted()],
    about: `A link that brings in the bills of ${listed(ids.map((id) => supplierOf(f, id)?.name ?? id))} electronically. ${names.length ? `The links in place are ${listed(names)}, and none of them brings in bills.` : "No link is in place."}`,
  }];
};
export const billLink: Asking = { from: LINK, types: [Connection], about: { [Connection.id]: [Supplier] }, reads: [Connection], mayRead: [Supplier, Invoice, Payment], wants: linkWanted };
const ELECTRONIC: ReadonlySet<Payment["method"]> = new Set<Payment["method"]>(["transfer", "card", "direct-debit", "standing-order"]);
/** Every electronic payment with where it stands and the reference it can be followed by. */
export const electronicPayments = (f: Facts): Readonly<Record<string, unknown>> | null => orUnknown(Object.fromEntries(payments(f).filter((p) => ELECTRONIC.has(p.value.method))
  .map(({ id, value: p }) => [id, { status: p.status ?? "not said", reference: p.end_to_end_id ?? null, ...(p.returned ? { returned: p.returned.on } : {}) }])));

// 9.6.1.7: bills held up by a problem.

type Problem = NonNullable<Invoice["exceptions"]>[number];
const slug = (words: string): string => words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const sameGoods = (a: string, b: string): boolean => slug(a) === slug(b);
const isAboutCount = (p: Problem): boolean => p.kind === "not-received" || p.kind === "short-or-damaged" || p.kind === "quantity";
/** The goods a problem is about. A bill with one line needs no name for it. */
const goodsOf = (bill: Invoice, p: Problem): string | undefined => p.line ?? (bill.lines.length === 1 ? bill.lines[0]?.description : undefined);
const linesFor = (bill: Invoice, goods: string): Invoice["lines"] => bill.lines.filter((l) => sameGoods(l.description, goods));
const orderOf = (f: Facts, bill: Invoice): PurchaseOrder | undefined => orders(f).find((o) => o.id === bill.order)?.value;
const deliveredFor = (f: Facts, bill: Invoice): Shipment["lines"] => shipments(f).map((s) => s.value).filter((s) => s.status === "completed" && s.direction === "inbound" && s.purchase_order === bill.order).flatMap((s) => s.lines);
/** The credit notes a supplier sent against a bill. */
const creditNotesOf = (f: Facts, bill: Invoice): readonly Invoice[] => invoices(f).map((i) => i.value).filter((i) => i.kind === "credit-note" && i.original_invoice === bill.id && i.status !== "void" && i.status !== "draft");
/** How many a supplier has already taken off a bill with a credit note. */
const creditedOn = (f: Facts, bill: Invoice, goods: string): number => total(creditNotesOf(f, bill).flatMap((i) => linesFor(i, goods)), (l) => l.quantity ?? 0);
type Counts = { readonly ordered: number; readonly arrived: number; readonly billed: number };
const countsOf = (f: Facts, bill: Invoice, goods: string): Counts => ({
  ordered: total((orderOf(f, bill)?.lines ?? []).filter((l) => sameGoods(l.item, goods)), (l) => l.quantity), arrived: total(deliveredFor(f, bill).filter((l) => sameGoods(l.item, goods)), (l) => l.quantity),
  billed: rounded(total(linesFor(bill, goods), (l) => l.quantity ?? 0) - creditedOn(f, bill, goods)),
});

/** Whether the prices on a bill and on its order are in one currency, without which neither is above the other. */
const isPriced = (f: Facts, bill: Invoice): boolean => orderOf(f, bill)?.currency === bill.currency;
/** The bills somebody found a problem with that are neither paid off nor cancelled. */
const heldUp = (f: Facts): readonly Invoice[] => received(f).filter((b) => b.exceptions?.length && b.status !== "settled");
const isOpen = (p: Problem): boolean => p.resolved_on === undefined;
/** What stops a problem from being checked and put to the supplier. */
const problemLacks = (f: Facts, bill: Invoice, p: Problem): readonly string[] => {
  if (!isOpen(p) || !(isAboutCount(p) || p.kind === "price")) return [];
  const goods = goodsOf(bill, p), order = orderOf(f, bill), delivered = deliveredFor(f, bill), name = `the invoice ${bill.id}`;
  if (goods === undefined || !linesFor(bill, goods).length) return [`${name} does not say which of its lines the problem is about`];
  if (!order || order.status === "cancelled" || order.status === "draft") return [order ? `the purchase order ${order.id} behind ${name} is ${order.status}` : `${name} names no purchase order that is on record`];
  if (!order.lines.some((l) => sameGoods(l.item, goods))) return [`the purchase order ${order.id} does not name ${goods}, which ${name} bills`];
  if (p.kind === "price" && order.currency !== bill.currency) return [`the purchase order ${order.id} is in ${order.currency} and ${name} is in ${bill.currency}, so their prices cannot be compared`];
  if (p.kind === "price") return linesFor(bill, goods).some((l) => l.unit_price === undefined) ? [`${name} gives no price for one of ${goods}`] : [];
  const unknown = delivered.filter((l) => !order.lines.some((o) => sameGoods(o.item, l.item)));
  return [...(linesFor(bill, goods).some((l) => l.quantity === undefined) ? [`${name} does not say how many of ${goods} it bills`] : []), ...(unknown.length && !delivered.some((l) => sameGoods(l.item, goods)) ? [`the shipment for ${order.id} counts ${unknown.map((l) => l.item).join(", ")} and not ${goods}`] : [])];
};
/** The bills to work on, and what each of the others waits for. */
export const billsHeldUp = (f: Facts): Sorted<Invoice> => sortedBy(heldUp(f), (b) => {
  const s = supplierOf(f, b.supplier), name = `the invoice ${b.id}`;
  return [
    ...(b.invoice_number ? [] : [`${name} carries no number`]), ...(!s ? [`the supplier behind ${name} is not on record`] : s.party ? [] : [`the supplier ${s.id} names nobody to speak to`]), ...(b.exceptions ?? []).flatMap((p) => problemLacks(f, b, p)),
    ...payments(f).map((p) => p.value).filter((p) => p.direction === "outgoing" && p.invoice === undefined && p.spend === undefined && p.tax_period === undefined && p.status !== "cancelled" && (p.counterparty === undefined || p.counterparty === s?.party)).map((p) => `the payment ${p.id} does not say which bill it was for`),
  ];
});

const isPutRight = (f: Facts, bill: Invoice, p: Problem): string | null => {
  const goods = goodsOf(bill, p);
  if (goods === undefined || (p.kind === "price" && !isPriced(f, bill))) return null;
  if (p.kind === "price") { const { ordered, billed } = pricesOf(f, bill, goods); return billed <= ordered ? `Billed at ${inWords(billed, bill.currency)}, and ordered at ${inWords(ordered, bill.currency)}.` : null; }
  const { ordered, arrived, billed } = countsOf(f, bill, goods);
  return isAboutCount(p) && billed <= arrived && billed <= ordered ? `Billed ${billed}, and ${arrived} arrived.` : null;
};
const pricesOf = (f: Facts, bill: Invoice, goods: string): { readonly ordered: number; readonly billed: number } => ({
  ordered: Math.max(...(orderOf(f, bill)?.lines ?? []).filter((l) => sameGoods(l.item, goods)).map((l) => l.unit_price), 0), billed: Math.max(...linesFor(bill, goods).map((l) => l.unit_price?.value ?? 0), 0),
});
/** What is wrong, in figures. A problem no count and no price shows keeps the words of whoever found it. */
const detailOf = (f: Facts, bill: Invoice, p: Problem): string | undefined => {
  const goods = goodsOf(bill, p), paid = `${rounded(amountPaid(f, bill))} ${bill.payable_amount.currency} of ${inWords(bill.payable_amount.value, bill.payable_amount.currency)} is paid.`;
  if (goods !== undefined && p.kind === "price" && isPriced(f, bill)) { const { ordered, billed } = pricesOf(f, bill, goods); return `Ordered at ${inWords(ordered, bill.currency)}, billed at ${inWords(billed, bill.currency)}. ${paid}`; }
  if (goods !== undefined && isAboutCount(p)) { const { ordered, arrived, billed } = countsOf(f, bill, goods); return `Ordered ${ordered}, arrived ${arrived}, billed ${billed}. ${paid}`; }
  return p.detail;
};
/** A bill with each open problem said as the records have it now, or settled where the order, the delivery and the bill agree. */
export const lookedInto = (f: Facts, bill: Invoice): Invoice => ({
  ...bill, exceptions: (bill.exceptions ?? []).map((p) => {
    if (!isOpen(p)) return p;
    const right = isPutRight(f, bill, p), detail = detailOf(f, bill, p);
    return right === null ? { ...p, ...(detail === undefined ? {} : { detail }) } : { ...p, resolved_on: f.today, resolution: right };
  }),
});
/** The problems nobody has decided about: not put to the supplier, and not settled either. */
const undecided = (bill: Invoice): readonly Problem[] => (bill.exceptions ?? []).filter((p) => isOpen(p) && p.told_supplier_on === undefined);
/** Whether a person has to answer for a bill: about a problem, or about a change code made to what it says. */
export const waitsForAnswer = (f: Facts, bill: Invoice): boolean => undecided(bill).length > 0 || JSON.stringify(lookedInto(f, bill).exceptions) !== JSON.stringify(bill.exceptions);
/** A yes: the supplier is told today of every problem nobody had put to it, and whoever says so sees it through. */
export const disputedBy = (f: Facts, bill: Invoice, by: string): Partial<Invoice> => {
  const now = lookedInto(f, bill), dispute = undecided(now).length > 0;
  return { exceptions: (now.exceptions ?? []).map((p) => (isOpen(p) && p.told_supplier_on === undefined ? { ...p, owner: by, told_supplier_on: f.today } : p.owner === undefined ? { ...p, owner: by } : p)), ...(dispute ? { status: "disputed" } : {}) };
};
/** A no: the business takes the bill as it is, for the reason given. A problem the supplier was told of stays as it was. */
export const acceptedBy = (f: Facts, bill: Invoice, by: string, why: string): Partial<Invoice> =>
  undecided(bill).length ? { exceptions: (bill.exceptions ?? []).map((p) => (isOpen(p) && p.told_supplier_on === undefined ? { ...p, owner: by, resolved_on: f.today, resolution: `Accepted as billed. ${why}`.trim() } : p)) } : {};
/** What a person reads before they answer for a bill. */
export const billInWords = (f: Facts, bill: Invoice): string => {
  const now = lookedInto(f, bill), was = new Map((bill.exceptions ?? []).map((p, i) => [i, p]));
  return [`Bill ${bill.invoice_number} of ${supplierOf(f, bill.supplier)?.name ?? bill.supplier}${bill.due_date ? `, due on ${bill.due_date}` : ""}.`, ...(now.exceptions ?? []).flatMap((p, i) => {
    const what = `${p.kind.replaceAll("-", " ")}${p.line ? `, ${p.line}` : ""}: `;
    return !isOpen(p) ? (was.get(i)?.resolved_on === undefined ? [`${what}settled. ${p.resolution ?? ""} A yes records that.`] : []) : [`${what}${p.detail ?? "nobody wrote down what is wrong"}${p.told_supplier_on ? ` The supplier was told on ${p.told_supplier_on}, and a yes brings the figures up to date.` : " A yes disputes the bill."}`];
  })].join("\n");
};
/** One exchange to be put on record for each problem the supplier was told of. The same problem found again later is another one. */
export const exchangesWanted = (f: Facts, bill: Invoice): readonly Want[] => (bill.exceptions ?? []).flatMap((p, i, all) => {
  if (p.told_supplier_on === undefined) return [];
  const before = all.slice(0, i).filter((q) => q.kind === p.kind && q.line === p.line).length;
  return [{
    type: Interaction, subject: withWord({ type: Invoice, id: bill.id }, [p.kind, p.line ?? "", before ? String(before + 1) : ""].join(" ")), basis: [`invoice/${bill.id}`, `supplier/${bill.supplier}`],
    about: `${supplierOf(f, bill.supplier)?.name ?? bill.supplier} was told on ${p.told_supplier_on} that its bill ${bill.invoice_number} is held up. ${p.detail ?? `The problem is ${p.kind.replaceAll("-", " ")}.`}${p.resolved_on ? ` Settled on ${p.resolved_on}. ${p.resolution ?? ""}` : ""}`,
  }];
});
/** The exchange with the supplier is asked onto the record for each problem it was told of. */
export const supplierExchanges: Asking = { from: "9.6.1.7", types: [Interaction], reads: [Invoice, Supplier], mayRead: [PurchaseOrder, Shipment, Payment], wants: (f) => billsHeldUp(f).ready.flatMap((b) => exchangesWanted(f, b)) };
export const differences = (f: Facts, bills: readonly Invoice[]): Readonly<Record<string, Readonly<Record<string, Counts>>>> | null => orUnknown(Object.fromEntries(bills.flatMap((b) => {
  const goods = [...new Set((b.exceptions ?? []).filter(isAboutCount).flatMap((p) => goodsOf(b, p) ?? []))];
  return goods.length ? [[b.id, Object.fromEntries(goods.map((g) => [g, countsOf(f, b, g)]))]] : [];
})));
export const openPastDue = (f: Facts, bills: readonly Invoice[]): readonly string[] => bills.filter((b) => b.due_date !== undefined && b.due_date < f.today && b.exceptions?.some(isOpen)).map((b) => b.id);

// 9.6.1.9: what a supplier who asks is told.

/** A supplier's question about a bill, with the bill it names. */
export type Asked = { readonly question: Interaction; readonly supplier: Supplier | undefined; readonly bill: Invoice | undefined };
/** The questions about bills nobody has written an outcome for. What a customer or a newsletter writes is not one. */
const askedOf = (f: Facts): readonly Asked[] => exchanges(f).map((x) => x.value).filter((q) => q.direction === "inbound" && !q.outcome && q.customer === undefined && q.opportunity === undefined).flatMap((question) => {
  const supplier = suppliers(f).find((s) => s.value.party !== undefined && s.value.party === question.party)?.value, named = invoices(f).map((i) => i.value).filter((i) => i.direction === "received" && i.invoice_number !== undefined && says(question.about, i.invoice_number));
  const bill = named.find((b) => b.supplier === supplier?.id) ?? named[0];
  return bill || (supplier && /\b(bills?|invoices?|pay|paid|payments?|owed?|due)\b/i.test(question.about)) ? [{ question, supplier, bill }] : [];
});
export const questionsAsked = (f: Facts): Sorted<Asked> => sortedBy(askedOf(f), ({ question: q, supplier, bill }) => [
  ...(bill ? [] : [`the interaction ${q.id} names no invoice that is on record`]), ...(!supplier || (bill && bill.supplier !== supplier.id) ? [`it is not clear that whoever asked in ${q.id} speaks for the supplier`] : []),
  ...(bill && bill.status !== "void" ? paidOn(f, bill).filter((p) => p.status === "fulfilled" && !p.end_to_end_id).map((p) => `the payment ${p.id} has no reference`) : []),
]);
const isCancelled = (bill: Invoice): boolean => bill.status === "void";
/** What the supplier's credit notes took off a bill. */
const creditOf = (f: Facts, bill: Invoice): number => total(creditNotesOf(f, bill).filter((n) => n.payable_amount.currency === bill.payable_amount.currency), (n) => Math.abs(n.payable_amount.value));
const owedOn = (f: Facts, bill: Invoice): number => rounded(bill.payable_amount.value - creditOf(f, bill) - amountPaid(f, bill));
/** What an answer has to say and may say. Nothing about money is said of a bill that was cancelled. */
const heldAnswer = (f: Facts, bill: Invoice): Held => {
  if (isCancelled(bill)) return { must: ["cancelled"] };
  const all = paidOn(f, bill), sent = all.filter((p) => p.status === "fulfilled"), owed = owedOn(f, bill), cur = bill.payable_amount.currency, back = sent.filter((p) => p.returned);
  return {
    must: [...sent.flatMap((p) => [inWords(p.amount.value, cur), ...(p.end_to_end_id ? [p.end_to_end_id] : []), ...(p.returned ? [p.returned.on] : p.value_date ? [p.value_date] : [])]), ...(back.length ? [inWords(owed, cur)] : []), ...(owed > 0 && bill.due_date ? [bill.due_date] : [])],
    may: [inWords(owed, cur), inWords(bill.payable_amount.value, cur), inWords(amountPaid(f, bill), cur), inWords(creditOf(f, bill), cur), bill.issue_date, ...sent.flatMap((p) => p.value_date ?? []), ...all.flatMap((p) => p.requested_execution_date ?? []), ...(bill.installments ?? []).flatMap((i) => [i.due_date, inWords(i.amount.value, cur)])],
  };
};
/** The answer to one question. It begins with who asked what, so whoever reads it on record sees it. The model is shown this supplier, this bill and its payments, and nobody else's. */
const answerWanted = (f: Facts, { question, supplier, bill }: Asked): readonly Want[] => {
  if (!bill) return [];
  const { must, may = [] } = heldAnswer(f, bill);
  return [{
    type: Interaction, subject: { type: Interaction, id: question.id }, basis: [`interaction/${question.id}`, `invoice/${bill.id}`],
    about: { opens: `${supplier?.name} asked: ${question.about} It was told: `, must, shows: {
      question: question.about, supplier: supplier?.name, may_also_say: may,
      bill: { invoice_number: bill.invoice_number, status: isCancelled(bill) ? "cancelled" : bill.status, ...(isCancelled(bill) ? {} : { payable_amount: bill.payable_amount, due_date: bill.due_date ?? "no due date is written, so say it is being checked", payment_terms: bill.payment_terms, installments: bill.installments, ...(creditOf(f, bill) ? { "taken off by credit notes": inWords(creditOf(f, bill), bill.payable_amount.currency) } : {}), "still owed": inWords(owedOn(f, bill), bill.payable_amount.currency), "held up by": (bill.exceptions ?? []).filter((p) => isOpen(p) && p.told_supplier_on).map((p) => p.detail ?? p.kind) }) },
      payments: paidOn(f, bill).map((p) => ({ status: p.status, amount: p.amount, value_date: p.value_date, end_to_end_id: p.end_to_end_id, returned: p.returned?.on })),
    } },
  }];
};
export const answers: Asking = { from: "9.6.1.9", types: [Interaction], reads: [Interaction, Invoice, Payment, Supplier], wants: (f) => questionsAsked(f).ready.flatMap((a) => answerWanted(f, a)) };
export const stillOwedOn = (f: Facts, all: readonly Asked[]): Readonly<Record<string, number>> | null => orUnknown(Object.fromEntries(all.flatMap(({ bill }) => (bill && !isCancelled(bill) ? [[bill.id, owedOn(f, bill)]] : []))));
