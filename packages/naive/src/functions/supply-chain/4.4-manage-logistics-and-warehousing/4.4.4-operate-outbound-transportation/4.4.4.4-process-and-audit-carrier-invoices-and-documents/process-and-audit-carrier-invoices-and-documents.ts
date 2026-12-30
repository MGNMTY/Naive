import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { E4_4_4_4 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** A received invoice is asked about when an earlier one from the same supplier has the same number. Of two from one day, the one whose id sorts later is asked about. */
export const processAndAuditCarrierInvoicesAndDocumentsRule = (f: Facts): readonly Rec[] => {
  const bills = held(f, Invoice)
    .filter((i) => i.value.direction === "received" && i.value.status !== "void" && i.value.supplier && i.value.invoice_number)
    .toSorted((a, b) => a.value.issue_date.localeCompare(b.value.issue_date) || a.id.localeCompare(b.id));
  return bills.flatMap((bill, n) => {
    const first = bills.slice(0, n).find((b) => b.value.supplier === bill.value.supplier && b.value.invoice_number === bill.value.invoice_number);
    return first === undefined ? [] : [request({
      from: E4_4_4_4, wants: Invoice, subject: { type: Invoice, id: `${bill.id}-billed-twice` },
      about: `${bill.value.invoice_number} is on ${first.id} and ${bill.id}`,
      basis: [named(Invoice, first.id), named(Invoice, bill.id)],
    })];
  });
};
