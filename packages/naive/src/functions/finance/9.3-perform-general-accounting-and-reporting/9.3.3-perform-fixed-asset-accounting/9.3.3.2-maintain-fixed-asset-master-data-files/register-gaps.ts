// 9.3.3.2: where the asset register differs from the bills, the orders and the leases. Each asset that is not right, and
// each bill or lease with no entry, is asked about in a request of its own, so one that is answered never holds up another.
import type { Facts } from "../../../../../engine/program/program.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { requestOf, type Guarded, type Want } from "../../../asks-for-records.ts";
import { amountInWords, listed, rounded, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";

type Asset = Kept<FixedAsset>;
type Bill = Kept<Invoice>;
type Order = Kept<PurchaseOrder>;
type BillLine = Invoice["lines"][number];

const known = (f: Facts): readonly Asset[] => kept(f, FixedAsset);
/** An asset that has left keeps its entry, and nothing about it is asked any more. */
const held = (f: Facts): readonly Asset[] => known(f).filter((a) => a.value.status !== "disposed");
const bills = (f: Facts): readonly Bill[] => kept(f, Invoice).filter((b) => b.value.direction === "received" && (b.value.kind ?? "invoice") === "invoice" && b.value.status !== "void" && b.value.status !== "draft");

/** The bill an asset came from: one that names it, or the only one for the spend its entry names. */
const billOf = (f: Facts, a: Asset): Bill | undefined => {
  const same = bills(f).filter((b) => a.value.spend !== undefined && b.value.spend === a.value.spend), naming = (bs: readonly Bill[]) => bs.find((b) => b.value.lines.some((l) => l.description === a.value.name));
  return naming(same) ?? (same.length === 1 ? same[0] : naming(bills(f).filter((b) => b.value.spend === undefined)));
};
/** The line that is the asset: the one that names it, or the only one there is. */
const lineOf = (b: Bill, name: string): BillLine | undefined => b.value.lines.find((l) => l.description === name) ?? (b.value.lines.length === 1 ? b.value.lines[0] : undefined);
/** What one of the things on a line cost. */
const costOf = (l: BillLine) => ({ value: l.unit_price?.value ?? rounded(l.line_amount.value / (l.quantity ?? 1)), currency: l.line_amount.currency });
/** The order a bill names, or without a bill any order, as long as one of its lines names the thing. */
const orderOf = (f: Facts, name: string, bill?: Bill): Order | undefined => kept(f, PurchaseOrder).find((o) => (bill?.value.order === undefined || bill.value.order === o.id) && o.value.lines.some((l) => l.item === name));

const correct = (f: Facts, a: Asset): Want | null => {
  const { name, cost, currency, ownership } = a.value, bill = billOf(f, a), line = bill && lineOf(bill, name), order = orderOf(f, name, bill), ordered = order?.value.lines.find((l) => l.item === name);
  const who = `${name} (${a.id})`, onRegister = `${amountInWords({ value: cost, currency })} on the register`, namesakes = known(f).filter((x) => x.value.name === name), says: string[] = [];
  const billed = line && costOf(line);
  if (bill && billed && billed.currency === currency && billed.value !== cost) says.push(`${who} cost ${amountInWords(billed)} on ${bill.id} and ${onRegister}.`);
  if (!bill && ownership === "owned") says.push(order && ordered ? `${who} cost ${amountInWords({ value: ordered.unit_price, currency: order.value.currency })} on ${order.id} and ${onRegister}, and no bill proves it.` : `${who} cost ${onRegister}, and no bill or order proves it.`);
  if (!a.value.useful_life_months && (ownership === "owned" || ownership === "contributed")) says.push(`${who} has no useful life.`);
  if (order?.value.status === "cancelled") says.push(`${order.id} was cancelled, so check that ${name} came.`);
  // Fewer on the register than came is said once, beside the first of them.
  else if (order && ordered && (order.value.status === "received" || order.value.status === "closed") && ordered.quantity > namesakes.length && namesakes[0]?.id === a.id) says.push(`${order.id} is for ${ordered.quantity} of ${name} and the register has ${namesakes.length}.`);
  return says.length ? { type: FixedAsset, subject: { type: FixedAsset, id: a.id }, basis: [a.id, ...(bill ? [bill.id] : []), ...(order ? [order.id] : [])], about: says.join(" ") } : null;
};

/** The accounts the bills of registered assets are booked to. A bill booked to another account bought something else. */
const assetAccounts = (f: Facts): ReadonlySet<string> => new Set(known(f).flatMap((a) => { const bill = billOf(f, a), line = bill && lineOf(bill, a.value.name); return line?.account ? [line.account] : []; }));
/** The lines of a bill that may be an asset: booked as one, or not booked yet and ordered first, as a subscription is not. */
const mayBeAssets = (f: Facts, b: Bill): readonly BillLine[] => { const accounts = assetAccounts(f); return b.value.lines.filter((l) => l.account === undefined ? b.value.order !== undefined : accounts.has(l.account)); };
const withoutEntry = (f: Facts): readonly Bill[] => { const matched = new Set(known(f).map((a) => billOf(f, a)?.id)); return bills(f).filter((b) => !matched.has(b.id) && mayBeAssets(f, b).length > 0); };
const enterBill = (f: Facts, b: Bill): Want => {
  const lines = mayBeAssets(f, b), order = orderOf(f, lines[0]?.description ?? "", b);
  return { type: FixedAsset, subject: { type: Invoice, id: b.id }, basis: [b.id, ...(order ? [order.id] : [])], about: `${b.id} is for ${listed(lines.map((l) => `${l.description} at ${amountInWords(l.line_amount)}`))} and the register has no entry for ${lines.length > 1 ? "them" : "it"}.` };
};

/** A lease of equipment or a vehicle brings an asset in once it is signed. A lease of a room does not. */
const leases = (f: Facts): readonly Kept<Lease>[] => kept(f, Lease).filter((l) => (l.value.kind === "equipment" || l.value.kind === "vehicle") && l.value.status !== "proposed");
const notEntered = (f: Facts): readonly Kept<Lease>[] => leases(f).filter((l) => !known(f).some((a) => a.value.lease === l.id));
const enterLease = (l: Kept<Lease>): Want => ({
  type: FixedAsset, subject: { type: Lease, id: l.id }, basis: [l.id],
  about: l.value.status === "ended" ? `${l.id} has ended, so say whether its ${l.value.kind} went back or was bought.` : `${l.id} holds ${l.value.kind === "equipment" ? "equipment" : "a vehicle"} ${l.value.end ? `until ${l.value.end}` : "with no end date"} and the register has no entry for it.`,
});

const missingForRegister = (f: Facts): readonly string[] => [
  ...held(f).flatMap((a) => { const bill = billOf(f, a); return bill && !lineOf(bill, a.value.name) ? [`which line of invoice ${bill.id} is ${a.value.name}`] : []; }),
  ...leases(f).filter((l) => !l.value.document).map((l) => `the signed document of lease ${l.id}`),
];
const wants = (f: Facts): readonly Want[] => [...held(f).flatMap((a) => correct(f, a) ?? []), ...withoutEntry(f).map((b) => enterBill(f, b)), ...notEntered(f).map(enterLease)];
const ready = goodEnough({ says: "the leases are listed and signed, and each bill says which line is the asset", needs: [Lease], weighs: [FixedAsset, Invoice], lacking: missingForRegister });
export const correctionsWanted: Guarded = {
  from: "9.3.3.2", types: [FixedAsset], reads: [Lease], mayRead: [FixedAsset, Invoice, PurchaseOrder], ready, wants,
  // The difference is gone, or the asset has left.
  over: (r, f) => ready.holds(f) && !wants(f).some((w) => requestOf(w) === r.id),
};
export const registerGaps = (f: Facts): Figures => ({
  "Assets billed or leased but not on the register, and entries nothing proves": {
    notOnRegister: [...withoutEntry(f), ...notEntered(f).filter((l) => l.value.status !== "ended")].map((r) => r.id),
    notProven: held(f).filter((a) => a.value.ownership === "owned" && !billOf(f, a)).map((a) => a.id),
  },
});
