// 9.1.3.5: a chair planned at 40 cost 45 in January and 50 in February. Four planks go into one, and each cost 12 where 10 was planned.
// The planned price of a plank follows from the plan only because the chair is made of one material.
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const UNIT = "The planned and the actual cost of one unit", PRICES = "The part of the difference on one unit that comes from prices, for a product made of one material";
const OVER = "Which products are off by more than the limit on one unit", MOVED = "How the difference has moved over recent periods";
const usd = (value: number) => ({ value, currency: "USD" });
const batch = (id: string, day: string, produced: number): Rec => rec(ProductionOrder, { id, product: "test-chair", bill_of_materials: "test-chair-parts", quantity: produced, produced, scrapped: 2, status: "completed", finished_at: `${day}T16:00:00Z`, run_by: "test-worker" });
const cost = (value: number, named = true) => [{ account: "test-chairs-made", debit: usd(value), ...(named ? { product: "test-chair" } : {}) }, { account: "test-bank", credit: usd(value) }];
const posted = (id: string, period: string, value: number): Rec => rec(JournalEntry, { id, status: "issued", entry_date: `${period}-28`, period, lines: cost(value) });
const bill = (price?: number) => [{ description: "test-plank", quantity: 400, ...(price ? { unit_price: usd(price) } : {}), line_amount: usd((price ?? 12) * 400) }];
const limit = (value?: number) => [{ id: "unit-difference", name: "Largest difference on one unit that needs no reason", ...(value ? { amount: usd(value) } : { text: "Anything large" }) }];
const business: readonly Rec[] = [
  rec(BillOfMaterials, { id: "test-chair-parts", status: "approved", product: "test-chair", revision: "A", makes: 1, unit_cost: usd(40), assembly_minutes: 30, lines: [{ item: "test-plank", quantity: 4 }] }),
  batch("test-batch-1", "2026-01-20", 80), batch("test-batch-2", "2026-02-20", 100), posted("test-january", "2026-01", 3600), posted("test-february", "2026-02", 5000),
  rec(Invoice, { id: "test-plank-bill", direction: "received", status: "issued", supplier: "test-sawmill", issue_date: "2026-02-05", currency: "USD", lines: bill(12), payable_amount: usd(4800) }),
  rec(Policy, {
    id: "test-cost-policy", status: "approved", title: "Test cost policy", topic: "budget", purpose: "Say which differences matter", scope: "Every product", owner: "test-founder",
    rules: [{ id: "look", text: "Look into a large difference" }], limits: limit(5), effective_from: "2026-01-01", review_date: "2027-01-01",
  }),
];
const chair = <T>(v: T) => ({ "test-chair": v }), moved = (january: number, february: number) => chair({ "2026-01": january, "2026-02": february });
const says = (u: unknown, p: unknown, o: unknown, m: unknown) => ({ leaves: [], says: { [UNIT]: u, [PRICES]: p, [OVER]: o, [MOVED]: m } });
const unit = chair({ planned: 40, actual: 50 }), all = says(unit, chair(8), ["test-chair"], moved(5, 10)), noPrices = says(unit, null, ["test-chair"], moved(5, 10)), noLimit = says(unit, chair(8), null, moved(5, 10));

export const example: Example = {
  business,
  then: all,
  missing: [{ input: BillOfMaterials, set: null }, { input: ProductionOrder, set: null }, { input: JournalEntry, set: null }, { input: Invoice, set: null, then: noPrices }, { input: Policy, set: null, then: noLimit }],
  notGoodEnough: [
    { input: BillOfMaterials, set: { unit_cost: undefined }, when: "the plan gives no cost" },
    { input: ProductionOrder, set: { produced: undefined }, when: "nobody counted the good units" },
    { input: JournalEntry, set: { lines: cost(5000, false) }, when: "the cost names no product" },
    { input: Invoice, set: { lines: bill() }, when: "the bill gives no price for one plank", then: noPrices },
    { input: Policy, set: { limits: limit() }, when: "the limit gives no amount" },
  ],
  changed: [
    { input: BillOfMaterials, set: { unit_cost: usd(44) }, then: says(chair({ planned: 44, actual: 50 }), chair(4), ["test-chair"], moved(1, 6)) },
    { input: ProductionOrder, set: { produced: 50 }, then: says(chair({ planned: 40, actual: 100 }), chair(16), ["test-chair"], moved(32, 60)) },
    { input: JournalEntry, set: { lines: cost(4400) }, then: says(chair({ planned: 40, actual: 44 }), chair(8), [], moved(15, 4)) },
    { input: Invoice, set: { lines: bill(11) }, then: says(unit, chair(4), ["test-chair"], moved(5, 10)) },
    { input: Policy, set: { limits: limit(20) }, then: says(unit, chair(8), [], moved(5, 10)) },
  ],
  takenBack: [
    { input: BillOfMaterials, set: { status: "retired" }, then: all },
    { input: ProductionOrder, set: { status: "cancelled" }, then: says({}, {}, [], {}) },
    { input: JournalEntry, set: { status: "void" }, then: says({}, chair(8), [], {}) },
    { input: Invoice, set: { status: "void" }, then: noPrices },
    { input: Policy, set: { status: "retired" }, then: noLimit },
  ],
};
