// 9.1.5.3: what a test lamp costs from first work to its end: 2000 to develop and launch, 100 lamps at 30, and 200 to end it.
// The base case gives the estimate, and the two other cases show how far it can move.
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const WHOLE = "The cost of the whole life and of each stage", SPENT = "What has already been spent, beside what is still ahead", MOVES = "How far the total moves in each other case of the forecast";
const usd = (value: number) => ({ value, currency: "USD" });
const spent = (named: number, unnamed = 0) => [{ account: "test-development", debit: usd(named), product: "test-lamp" }, ...(unnamed ? [{ account: "test-development", debit: usd(unnamed) }] : []), { account: "test-bank", credit: usd(named + unnamed) }];
const life = (quantity?: number) => [
  { period: "2026", measure: "units", product: "test-lamp", life_stage: "operation" as const, ...(quantity ? { quantity } : {}) }, { period: "2027", measure: "cost of ending it", product: "test-lamp", life_stage: "retirement" as const, amount: usd(200) },
];
const forecast = (scenario: string, quantity: number): Rec => rec(Forecast, { id: `test-lamp-life-${scenario}`, kind: "cost", scenario, status: "approved", period_start: "2026-01-01", period_end: "2027-12-31", lines: life(quantity) });
const business: readonly Rec[] = [
  rec(Product, { id: "test-lamp", name: "Test lamp", description: "A made up reading lamp", status: "building", offering: "product" }),
  rec(BillOfMaterials, { id: "test-lamp-parts", product: "test-lamp", status: "approved", unit_cost: usd(30), assembly_minutes: 20, lines: [{ item: "test-shade", quantity: 1 }] }),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: spent(500) }),
  rec(Project, { id: "test-lamp-launch", name: "Test lamp launch", purpose: "Put the test lamp on sale", sponsor: "test-founder", kind: "product", status: "active", starts: "2026-02-01", ends: "2026-04-30", budget: usd(2000) }),
  forecast("base", 100), forecast("downside", 60), forecast("upside", 150),
];
const whole = (development_and_launch: number, running: number) => ({ development_and_launch, running, retirement: 200, whole: development_and_launch + running + 200 });
const says = (w: unknown, s: unknown, m: unknown) => ({ leaves: [], says: { [WHOLE]: w, [SPENT]: s, [MOVES]: m } });
const cost = whole(2000, 3000), moves = { downside: -1200, upside: 1500 }, all = says(cost, { spent: 500, ahead: 4700 }, moves);

export const example: Example = {
  business,
  then: all,
  missing: [{ input: Product, set: null }, { input: BillOfMaterials, set: null }, { input: JournalEntry, set: null, then: says(cost, null, moves) }, { input: Project, set: null }, { input: Forecast, set: null }],
  notGoodEnough: [
    { input: Product, set: { status: undefined }, when: "nothing says what stage the product is at" },
    { input: BillOfMaterials, set: { unit_cost: undefined }, when: "the list gives no cost for one lamp" },
    { input: JournalEntry, set: { lines: spent(300, 200) }, when: "part of the spending names no product", then: says(cost, { spent: 300, ahead: 4900 }, moves) },
    { input: Project, set: { budget: undefined }, when: "the plan gives no amount" },
    { input: Forecast, set: { lines: life() }, when: "the forecast does not say how many will be made" },
  ],
  changed: [
    { input: Product, set: { status: "live" }, then: all },
    { input: BillOfMaterials, set: { unit_cost: usd(40) }, then: says(whole(2000, 4000), { spent: 500, ahead: 5700 }, { downside: -1600, upside: 2000 }) },
    { input: JournalEntry, set: { lines: spent(800) }, then: says(cost, { spent: 800, ahead: 4400 }, moves) },
    { input: Project, set: { budget: usd(2500) }, then: says(whole(2500, 3000), { spent: 500, ahead: 5200 }, moves) },
    { input: Forecast, set: { lines: life(120) }, then: says(whole(2000, 3600), { spent: 500, ahead: 5300 }, { downside: 0, upside: 0 }) },
  ],
  takenBack: [
    { input: Product, set: { status: "retired" } }, { input: BillOfMaterials, set: { status: "retired" } }, { input: JournalEntry, set: { status: "void" }, then: says(cost, { spent: 0, ahead: 5200 }, moves) },
    { input: Project, set: { status: "cancelled" }, then: says(whole(0, 3000), { spent: 500, ahead: 2700 }, moves) }, { input: Forecast, set: { status: "retired" } },
  ],
};
