// 9.6.1.7: ten chairs billed and eight arrived, so the bill is disputed, and the problem is settled once the rest arrive.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const DIFFERENCE = "The difference between what was ordered, what arrived and what was billed", LATE = "Bills whose problem has been open past the day payment is due";
const usd = (value: number) => ({ value, currency: "USD" });
const found = { kind: "short-or-damaged" as const, line: "Test chairs", found_on: "2026-02-20" };
const SHORT = "Ordered 10, arrived 8, billed 10. 100 USD of 500 USD is paid.";
/** The bill once a person has disputed it, and once what was wrong is settled. */
const disputed = (detail: string) => ({ status: "disputed" as const, exceptions: [{ ...found, detail, owner: "test-founder", told_supplier_on: "2026-03-02" }] });
const settled = (resolution: string) => ({ status: "disputed" as const, exceptions: [{ ...found, detail: SHORT, owner: "test-founder", told_supplier_on: "2026-03-02", resolved_on: "2026-03-02", resolution }] });
type Stands = { status: "issued" | "disputed"; exceptions: (typeof found & { detail?: string })[] };
const billed = (quantity: number) => ({ lines: [{ description: "Test chairs", quantity, unit_price: usd(50), line_amount: usd(quantity * 50) }], payable_amount: usd(quantity * 50) });
const bill = (stands: Stands, chairs = 10): Rec => rec(Invoice, {
  id: "test-bill", direction: "received", supplier: "test-chairs", order: "test-order", invoice_number: "TC-77", issue_date: "2026-02-16", due_date: "2026-02-28", currency: "USD", ...billed(chairs), ...stands,
});
const told = (detail: string, { name = "Test Chairs Company", number = "TC-77", since = "" } = {}): Rec => rec(Request, {
  id: requestIdFor(Interaction, { type: Invoice, id: "test-bill-short-or-damaged-test-chairs" }), wants: "interaction", about: `${name} was told on 2026-03-02 that its bill ${number} is held up. ${detail}${since}`, from: "9.6.1.7", basis: ["invoice/test-bill", "supplier/test-chairs"], raised: "2026-03-02", status: "requested",
});
const says = (ordered: number, arrived: number, late: string[], charged = 10) => ({ [DIFFERENCE]: { "test-bill": { "Test chairs": { ordered, arrived, billed: charged } } }, [LATE]: late });
const held = (detail: string, ordered: number, arrived: number): Result => ({ leaves: [bill(disputed(detail)), told(detail)], says: says(ordered, arrived, ["test-bill"]) });
const first = held(SHORT, 10, 8), ALL_CAME = "Billed 10, and 10 arrived.", PUT_RIGHT = "Billed 8, and 8 arrived.";
const rest = { lines: [{ item: "Test chairs", quantity: 10 }] };

export const example: Example = {
  business: [
    bill({ status: "issued", exceptions: [found] }),
    rec(PurchaseOrder, { id: "test-order", supplier: "test-chairs", lines: [{ item: "Test chairs", quantity: 10, unit_price: 50 }], currency: "USD", total: 500, status: "sent" }),
    rec(Shipment, { id: "test-delivery", status: "completed", direction: "inbound", purchase_order: "test-order", lines: [{ item: "Test chairs", quantity: 8 }], arrived_on: "2026-02-18", outcome: "short" }),
    rec(Payment, { id: "test-deposit", direction: "outgoing", kind: "payment", status: "fulfilled", invoice: "test-bill", amount: usd(100), value_date: "2026-02-05" }),
    rec(Supplier, { id: "test-chairs", name: "Test Chairs Company", party: "test-chairs-company", supplies: ["Test chairs"], status: "approved" }),
  ],
  then: first,
  missing: [Invoice, PurchaseOrder, Shipment, Payment, Supplier].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: Invoice, set: { invoice_number: undefined }, when: "the bill carries no number" },
    { input: PurchaseOrder, set: { lines: [{ item: "Goods as agreed by phone", quantity: 1, unit_price: 500 }] }, when: "the order does not name the goods billed" },
    { input: Shipment, set: { lines: [{ item: "Test boxes", quantity: 2 }] }, when: "the delivery note counts boxes and not chairs" },
    { input: Payment, set: { invoice: undefined }, when: "a payment does not say which bill it was for" },
    { input: Supplier, set: { party: undefined }, when: "nobody is named to speak to there" },
  ],
  changed: [
    { input: Invoice, set: { invoice_number: "TC-78" }, then: { leaves: [told(SHORT, { number: "TC-78" })], says: first.says } },
    // The supplier corrected the bill to the eight chairs that came.
    { input: Invoice, set: billed(8), then: { leaves: [bill(settled(PUT_RIGHT), 8), told(SHORT, { since: ` Settled on 2026-03-02. ${PUT_RIGHT}` })], says: says(10, 8, [], 8) } },
    { input: PurchaseOrder, set: { lines: [{ item: "Test chairs", quantity: 8, unit_price: 50 }], total: 400 }, then: held("Ordered 8, arrived 8, billed 10. 100 USD of 500 USD is paid.", 8, 8) },
    { input: Shipment, set: rest, then: { leaves: [bill(settled(ALL_CAME)), told(SHORT, { since: ` Settled on 2026-03-02. ${ALL_CAME}` })], says: says(10, 10, []) } },
    { input: Payment, set: { amount: usd(150) }, then: held("Ordered 10, arrived 8, billed 10. 150 USD of 500 USD is paid.", 10, 8) },
    { input: Supplier, set: { name: "Test Chairs Group" }, then: { leaves: [told(SHORT, { name: "Test Chairs Group" })], says: first.says } },
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" } },
    { input: PurchaseOrder, set: { status: "cancelled" } },
    { input: Shipment, set: { status: "cancelled" }, then: held("Ordered 10, arrived 0, billed 10. 100 USD of 500 USD is paid.", 10, 0) },
    { input: Payment, set: { returned: { on: "2026-02-25", reason: "The test bank sent it back" } }, then: held("Ordered 10, arrived 8, billed 10. 0 USD of 500 USD is paid.", 10, 8) },
    { input: Supplier, set: { status: "retired" }, then: first },
  ],
  // The bill is settled as before. The request a person approved keeps its words.
  answered: [{ record: Request, set: { status: "approved" }, input: Shipment, change: rest, leaves: [bill(settled(ALL_CAME))] }],
};
