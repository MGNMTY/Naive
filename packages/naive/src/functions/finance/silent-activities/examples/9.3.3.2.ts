// 9.3.3.2: a bench is on the register for 1000 and was billed at 1200, and a leased van is not on it at all.
// Each is asked for in a request of its own, named after the thing it is about, so an answer to one never holds up the other.
import type { RecordHandle } from "../../../../records/record-type.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const GAPS = "Assets billed or leased but not on the register, and entries nothing proves";
const usd = (value: number) => ({ value, currency: "USD" });
const bench = rec(FixedAsset, {
  id: "test-bench", name: "Test bench", category: "furniture", holds_data: false, custodian: "test-founder", location: "Test workshop", acquired: "2026-02-03",
  cost: 1000, currency: "USD", ownership: "owned", useful_life_months: 60, spend: "test-bench-spend", status: "in-use",
});
const line = (description: string, amount: number) => ({ description, line_amount: usd(amount) });
const bill = rec(Invoice, {
  id: "test-bill", direction: "received", status: "issued", issue_date: "2026-02-03", currency: "USD", supplier: "test-joiner", order: "test-order", spend: "test-bench-spend",
  lines: [line("Test bench", 1200)], payable_amount: usd(1200),
});
const ordered = (quantity: number, unit_price: number) => ({ lines: [{ item: "Test bench", quantity, unit_price }] });
const order = rec(PurchaseOrder, { id: "test-order", supplier: "test-joiner", ...ordered(1, 1200), currency: "USD", status: "received" });
const lease = rec(Lease, {
  id: "test-van-lease", kind: "vehicle", counterparty: "Test Van Hire", start: "2026-01-01", end: "2027-12-31", rent: { amount: 300, currency: "USD", cadence: "monthly" },
  auto_renews: false, notice_days: 30, personal_guarantee: false, document: "test-van-lease.pdf", status: "active",
});
const ask = (type: RecordHandle, id: string, about: string[], basis: string[]): Rec => rec(Request, { id: requestIdFor(FixedAsset, { type, id }), wants: "fixed-asset", about: about.join(" "), from: "9.3.3.2", basis, raised: "2026-03-02", status: "requested" });
const COST = "Test bench (test-bench) cost 1200 USD on test-bill and 1000 USD on the register.", VAN = "test-van-lease holds a vehicle until 2027-12-31 and the register has no entry for it.";
const UNPROVEN = "Test bench (test-bench) cost 1200 USD on test-order and 1000 USD on the register, and no bill proves it.";
const all = ["test-bench", "test-bill", "test-order"], noOrder = ["test-bench", "test-bill"], noBill = ["test-bench", "test-order"];
/** What is asked about the bench, and about the van. */
const fix = (about: string[], basis = all): Rec => ask(FixedAsset, "test-bench", about, basis);
const van = (about = VAN): Rec => ask(Lease, "test-van-lease", [about], ["test-van-lease"]);
const says = { [GAPS]: { notOnRegister: ["test-van-lease"], notProven: [] } }, unproven = { [GAPS]: { notOnRegister: ["test-van-lease"], notProven: ["test-bench"] } };

export const example: Example = {
  business: [bench, bill, order, lease],
  then: { leaves: [fix([COST]), van()], says },
  missing: [
    { input: FixedAsset, set: null, then: { leaves: [ask(Invoice, "test-bill", ["test-bill is for Test bench at 1200 USD and the register has no entry for it."], ["test-bill", "test-order"]), van()], says: { [GAPS]: { notOnRegister: ["test-bill", "test-van-lease"], notProven: [] } } } },
    { input: Invoice, set: null, then: { leaves: [fix([UNPROVEN], noBill), van()], says: unproven } },
    { input: PurchaseOrder, set: null, then: { leaves: [fix([COST], noOrder), van()], says } },
    { input: Lease, set: null },
  ],
  notGoodEnough: [
    { input: FixedAsset, set: { useful_life_months: undefined }, when: "the entry does not say how long the asset should last", then: { leaves: [fix([COST, "Test bench (test-bench) has no useful life."]), van()], says } },
    { input: Invoice, set: { lines: [line("Test workshop goods", 800), line("Test workshop delivery", 400)] }, when: "one bill covers several things and names no asset" },
    { input: PurchaseOrder, set: { lines: [{ item: "Goods for the test workshop", quantity: 1, unit_price: 1200 }] }, when: "the order does not name the asset", then: { leaves: [fix([COST], noOrder), van()], says } },
    { input: Lease, set: { document: undefined }, when: "nobody holds the signed lease that names the asset" },
  ],
  changed: [
    { input: FixedAsset, set: { cost: 1200 }, then: { leaves: [{ ...fix([COST]), value: { ...fix([COST]).value, status: "withdrawn" } }], says } },
    { input: Invoice, set: { lines: [line("Test bench", 1100)] }, then: { leaves: [fix(["Test bench (test-bench) cost 1100 USD on test-bill and 1000 USD on the register."])], says } },
    { input: PurchaseOrder, set: ordered(2, 1200), then: { leaves: [fix([COST, "test-order is for 2 of Test bench and the register has 1."])], says } },
    { input: Lease, set: { end: "2028-06-30" }, then: { leaves: [van("test-van-lease holds a vehicle until 2028-06-30 and the register has no entry for it.")], says } },
  ],
  takenBack: [
    { input: FixedAsset, set: { status: "disposed", disposal: { date: "2026-02-25", method: "sold", wiped: null } }, then: { leaves: [van()], says } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [fix([UNPROVEN], noBill), van()], says: unproven } },
    { input: PurchaseOrder, set: { status: "cancelled" }, then: { leaves: [fix([COST, "test-order was cancelled, so check that Test bench came."]), van()], says } },
    { input: Lease, set: { status: "ended" }, then: { leaves: [fix([COST]), van("test-van-lease has ended, so say whether its vehicle went back or was bought.")], says: { [GAPS]: { notOnRegister: [], notProven: [] } } } },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: FixedAsset, change: { cost: 1200 }, leaves: [] }],
};
