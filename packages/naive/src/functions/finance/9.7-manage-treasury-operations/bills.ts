// What is still owed on each bill, for the two treasury activities that count it (9.7.2.5 and 9.7.5.4).
import type { Facts } from "../../../engine/program/program.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { sum } from "../figures-and-words.ts";
import { kept, type Kept } from "../records-of-a-run.ts";

/** One bill, with the money that settled it and what is left. */
export interface Bill { readonly id: string; readonly bill: Invoice; readonly currency: string; readonly paid: readonly Kept<Payment>[]; readonly owed: number }

const stands = (b: Invoice): boolean => b.status !== "draft" && b.status !== "void";
/** Money that moved for the bill and stayed: a payment the bank sent back is owed again. */
const settledBy = (b: Kept<Invoice>, payments: readonly Kept<Payment>[]): readonly Kept<Payment>[] => payments.filter(({ value: p }) =>
  p.invoice === b.id && p.status === "fulfilled" && !p.returned && p.kind !== "refund" && p.amount.currency === b.value.payable_amount.currency
  && p.direction === (b.value.direction === "issued" ? "incoming" : "outgoing"));

/** Every bill sent or received that is not a draft or void. A settled one owes nothing. A credit note lowers the bill it corrects and is no bill itself. */
export const billsOf = (f: Facts): readonly Bill[] => {
  const invoices = kept(f, Invoice).filter((b) => stands(b.value)), payments = kept(f, Payment);
  return invoices.filter(({ value: b }) => b.kind === undefined || b.kind === "invoice" || b.kind === "debit-note").map((b) => {
    const { value, currency } = b.value.payable_amount, paid = settledBy(b, payments);
    const credited = invoices.filter(({ value: c }) => c.kind === "credit-note" && c.original_invoice === b.id && c.payable_amount.currency === currency).map((c) => c.value.payable_amount.value);
    return { id: b.id, bill: b.value, currency, paid, owed: b.value.status === "settled" ? 0 : sum([value, ...credited.map((n) => -n), ...paid.map((p) => -p.value.amount.value)]) };
  });
};
/** The bills that are not settled yet. */
export const openBills = (f: Facts): readonly Bill[] => billsOf(f).filter((b) => b.bill.status !== "settled");
