// 9.1.3.4: what one test chair costs. Ten chairs take 20 planks and a fifth of all wood is lost, so 2.5 planks are bought for each.
// The workshop rent is shared by minutes of work, and one chair takes 30 of the 4000 counted.
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const MATERIALS = "The materials in one unit, waste included, at the latest price", WORK = "The cost of the work in one unit, employer taxes included", OVERHEAD = "The share of overhead in one unit, by the minutes of work it takes", PROFIT = "The profit on one unit";
const usd = (value: number) => ({ value, currency: "USD" });
const planks = (quantity: number) => [{ item: "test-plank", quantity, scrap_rate: 0.2 }];
const pay = (gross: number, hours?: number) => [{ person: "test-worker", ...(hours ? { hours } : {}), gross: usd(gross), net: usd(gross - 800), items: [{ kind: "deduction" as const, description: "Test income tax", amount: usd(800) }, { kind: "employer-tax" as const, description: "Test employer tax", amount: usd(400) }] }];
const rent = (coded: number, blank = 0) => [{ account: "test-workshop-rent", debit: usd(coded) }, ...(blank ? [{ account: "", debit: usd(blank) }] : []), { account: "test-bank", credit: usd(coded + blank) }];
const price = (value: number, product?: string) => [{ id: "chair", name: "Test chair", price: usd(value), ...(product ? { product } : {}) }];
const minutes = (entity: string, value: number): Rec => rec(MetricReading, { id: `${entity}-minutes`, metric: "test-work-minutes", entity, value, period_start: "2026-02-01", as_of: "2026-02-28", scenario: "actual" });
const business: readonly Rec[] = [
  rec(BillOfMaterials, { id: "test-chair-parts", product: "test-chair", status: "approved", revision: "B", effective_from: "2026-01-01", makes: 10, lines: planks(20), assembly_minutes: 30 }),
  rec(PurchaseOrder, { id: "test-plank-order", supplier: "test-sawmill", status: "received", currency: "USD", ordered_on: "2026-02-03", lines: [{ item: "test-plank", quantity: 200, unit_price: 8 }] }),
  rec(PayRun, { id: "test-february-pay", status: "completed", period_start: "2026-02-01", period_end: "2026-02-28", pay_date: "2026-02-28", currency: "USD", lines: pay(4400, 160) }),
  rec(LedgerAccount, { id: "test-workshop-rent", status: "active", code: "6100", name: "Test workshop rent", account_type: "expense", cost_driver: "test-work-minutes" }),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: rent(1000) }),
  minutes("test-chair", 3000), minutes("test-stool", 1000),
  rec(PriceList, { id: "test-prices", status: "approved", name: "Test price list", currency: "USD", valid_from: "2026-01-01", lines: price(80, "test-chair") }),
];
// 2.5 planks at 8 are 20. Half an hour at 4800 / 160 is 15. The rent is 0.25 a minute, so 7.5 for one chair.
const says = (m: number | null, w: number | null, o: number | null, p: number | null) => ({ leaves: [], says: { [MATERIALS]: m, [WORK]: w, [OVERHEAD]: o, [PROFIT]: p } });

export const example: Example = {
  business,
  then: says(20, 15, 7.5, 37.5),
  missing: [
    { input: BillOfMaterials, set: null }, { input: PurchaseOrder, set: null }, { input: PayRun, set: null }, { input: LedgerAccount, set: null, then: says(20, 15, null, null) },
    { input: JournalEntry, set: null, then: says(20, 15, null, null) }, { input: MetricReading, set: null }, { input: PriceList, set: null, then: says(20, 15, 7.5, null) },
  ],
  notGoodEnough: [
    { input: BillOfMaterials, set: { assembly_minutes: undefined }, when: "the list gives no minutes of work" },
    { input: PurchaseOrder, set: { lines: [{ item: "assorted wood", quantity: 200, unit_price: 8 }] }, when: "the order does not say which material it is for" },
    { input: PayRun, set: { lines: pay(4400) }, when: "the pay gives no hours" },
    { input: LedgerAccount, set: { cost_driver: undefined }, when: "nothing says what drives the cost" },
    { input: JournalEntry, set: { lines: rent(600, 400) }, when: "part of the cost is posted to a blank account", then: says(20, 15, 4.5, 40.5) },
    { input: MetricReading, set: { entity: undefined }, when: "the count does not say which product it is for" },
    { input: PriceList, set: { lines: price(80) }, when: "the price names no product", then: says(20, 15, 7.5, null) },
  ],
  changed: [
    { input: BillOfMaterials, set: { lines: planks(16) }, then: says(16, 15, 7.5, 41.5) },
    { input: PurchaseOrder, set: { lines: [{ item: "test-plank", quantity: 200, unit_price: 10 }] }, then: says(25, 15, 7.5, 32.5) },
    { input: PayRun, set: { lines: pay(6000, 160) }, then: says(20, 20, 7.5, 32.5) },
    { input: LedgerAccount, set: { account_type: "asset" }, then: says(20, 15, 0, 45) },
    { input: JournalEntry, set: { lines: rent(2000) }, then: says(20, 15, 15, 30) },
    { input: MetricReading, set: { value: 1000 }, then: says(20, 15, 15, 30) },
    { input: PriceList, set: { lines: price(90, "test-chair") }, then: says(20, 15, 7.5, 47.5) },
  ],
  takenBack: [
    { input: BillOfMaterials, set: { status: "retired" } }, { input: PurchaseOrder, set: { status: "cancelled" } }, { input: PayRun, set: { status: "cancelled" }, then: says(20, null, 7.5, null) },
    { input: LedgerAccount, set: { status: "retired" }, then: says(20, 15, 7.5, 37.5) }, { input: JournalEntry, set: { status: "void" }, then: says(20, 15, 0, 45) }, { input: MetricReading, set: null },
    { input: PriceList, set: { status: "retired" }, then: says(20, 15, 7.5, null) },
  ],
};
