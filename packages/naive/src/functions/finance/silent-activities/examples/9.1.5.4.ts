// 9.1.5.4: with 48 hours to work, making stools first earns more than chairs first, so the owner of the products is asked.
// The hours left after the first product go to the other. The request is named by the product to put first, and today's units are sales over price.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SHARE = "Each product's and each customer's share of sales today", HOUR = "What each product earns after materials for one hour of the time that runs short";
const OPTIONS = "What making each product first, up to what is forecast, would change profit by";
const usd = (value: number) => ({ value, currency: "USD" });
const sold = (chairs: number, stoolsBig: number, stoolsSmall: number, named = true) => [
  { account: "test-sales", credit: usd(chairs), customer: "test-big", ...(named ? { product: "test-chair" } : {}) }, ...(stoolsBig ? [{ account: "test-sales", credit: usd(stoolsBig), customer: "test-big", ...(named ? { product: "test-stool" } : {}) }] : []),
  { account: "test-sales", credit: usd(stoolsSmall), customer: "test-small", ...(named ? { product: "test-stool" } : {}) }, { account: "test-bank", debit: usd(chairs + stoolsBig + stoolsSmall) },
];
const demand = (chairs: number, stools: number) => [{ period: "2026-03", measure: "units", product: "test-chair", quantity: chairs }, { period: "2026-03", measure: "units", product: "test-stool", quantity: stools }];
const forecast = (scenario: string, chairs: number, stools: number): Rec => rec(Forecast, { id: `test-demand-${scenario}`, kind: "demand", scenario, status: "approved", period_start: "2026-03-01", period_end: "2026-03-31", lines: demand(chairs, stools) });
const parts = (product: string, assembly_minutes: number, cost: number): Rec => rec(BillOfMaterials, { id: `${product}-parts`, product, status: "approved", assembly_minutes, unit_cost: usd(cost), lines: [{ item: "test-plank", quantity: 2 }] });
const shifts = (days: number) => Array.from({ length: days }, (_, n) => ({ id: `day-${n + 1}`, person: "test-worker", starts: `2026-03-0${n + 2}T08:00:00Z`, ends: `2026-03-0${n + 2}T16:00:00Z` }));
const prices = (chair: number, stool: number, named = true) => [{ id: "chair", name: "Test chair", price: usd(chair), ...(named ? { product: "test-chair" } : {}) }, { id: "stool", name: "Test stool", price: usd(stool), ...(named ? { product: "test-stool" } : {}) }];
const business: readonly Rec[] = [
  rec(Product, { id: "test-chair", name: "Test chair", description: "A made up chair", status: "live", offering: "product" }), rec(Product, { id: "test-stool", name: "Test stool", description: "A made up stool", status: "live", offering: "product" }),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: sold(3000, 1000, 1000) }),
  forecast("base", 40, 80), forecast("downside", 30, 60), parts("test-chair", 60, 40), parts("test-stool", 15, 20),
  rec(ShiftSchedule, { id: "test-march-shifts", name: "Test shifts for March", status: "approved", starts: "2026-03-01", ends: "2026-03-31", shifts: shifts(6) }),
  rec(PriceList, { id: "test-prices", status: "approved", name: "Test price list", currency: "USD", lines: prices(100, 50) }),
];
const shares = { products: { "test-chair": 0.6, "test-stool": 0.4 }, customers: { "test-big": 0.8, "test-small": 0.2 } }, hour = { "test-chair": 60, "test-stool": 120 };
const both = (chair: number, stool: number) => ({ "test-chair": chair, "test-stool": stool });
/** The request, in the words code puts together from the names and the figures. */
const ask = (first: string, other: string, firstHour: number, otherHour: number, gain: number, status: "requested" | "withdrawn" = "requested"): Rec => rec(Request, {
  id: requestIdFor(Product, { type: Product, id: `${first.toLowerCase().replace(" ", "-")}-first` }), wants: "product", from: "9.1.5.4", status, raised: "2026-03-02", basis: ["product/test-chair", "product/test-stool"],
  about: `Make ${first} before ${other}. An hour of work earns ${firstHour} USD on ${first} and ${otherHour} USD on ${other}. Making ${first} first, up to what is forecast, would raise profit by ${gain} USD.`,
});
const stools = (gain: number, stoolHour = 120): Rec => ask("Test stool", "Test chair", stoolHour, 60, gain);
const says = (leaves: readonly Rec[], s: unknown, h: unknown, o: unknown) => ({ leaves, says: { [SHARE]: s, [HOUR]: h, [OPTIONS]: o } });
const larger = { lines: demand(40, 100) };

// Today earns 30 chairs at 60 and 40 stools at 30, which is 3000. Stools first is 80 stools in 20 hours and 28 chairs, which is 4080.
export const example: Example = {
  business,
  then: says([stools(1080)], shares, hour, both(360, 1080)),
  missing: [{ input: Product, set: null }, { input: JournalEntry, set: null }, { input: Forecast, set: null }, { input: BillOfMaterials, set: null }, { input: ShiftSchedule, set: null }, { input: PriceList, set: null }],
  notGoodEnough: [
    { input: Product, set: { status: undefined }, when: "nothing says whether it is still sold" },
    { input: JournalEntry, set: { lines: sold(3000, 1000, 1000, false) }, when: "the sales name no product" },
    { input: Forecast, set: { period_end: "2026-01-31" }, when: "the forecast ran out a month ago", then: says([stools(600)], shares, hour, both(600, 600)) },
    { input: BillOfMaterials, set: { assembly_minutes: undefined }, when: "nothing says how long one takes" },
    { input: ShiftSchedule, set: { shifts: undefined }, when: "the schedule gives no hours", then: says([], shares, null, null) },
    { input: PriceList, set: { lines: prices(100, 50, false) }, when: "the prices name no product" },
  ],
  changed: [
    { input: Product, set: { offered_to: ["test-schools"] }, then: says([stools(1080)], shares, hour, both(360, 1080)) },
    { input: JournalEntry, set: { lines: sold(1000, 0, 3000) }, then: says([stools(1680)], { products: both(0.25, 0.75), customers: { "test-big": 0.25, "test-small": 0.75 } }, hour, both(960, 1680)) },
    { input: Forecast, set: larger, then: says([stools(1380)], shares, hour, both(360, 1380)) },
    // At half an hour each a chair earns the most for an hour, so the request for stools is withdrawn and one for chairs is raised.
    { input: BillOfMaterials, set: { assembly_minutes: 30, unit_cost: usd(20) }, then: says([ask("Test chair", "Test stool", 160, 60, 1280), ask("Test stool", "Test chair", 120, 60, 1080, "withdrawn")], shares, both(160, 60), both(1280, 80)) },
    { input: ShiftSchedule, set: { shifts: shifts(5) }, then: says([stools(600)], shares, hour, both(-600, 600)) },
    { input: PriceList, set: { lines: prices(100, 100) }, then: says([stools(4680, 320)], shares, both(60, 320), both(1560, 4680)) },
  ],
  takenBack: [
    { input: Product, set: { status: "retired" }, then: says([], shares, {}, {}) },
    { input: JournalEntry, set: { status: "void" } },
    { input: Forecast, set: { status: "retired" }, then: says([], shares, hour, both(0, 0)) },
    { input: BillOfMaterials, set: { status: "retired" } }, { input: ShiftSchedule, set: { status: "retired" } }, { input: PriceList, set: { status: "retired" } },
  ],
  // An approved request stands. The larger forecast is weighed again next month.
  answered: [{ record: Request, set: { status: "approved" }, input: Forecast, change: larger, leaves: [] }],
};
