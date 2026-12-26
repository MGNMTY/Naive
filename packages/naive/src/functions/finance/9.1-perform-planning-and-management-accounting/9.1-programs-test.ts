// Tests what the 13 activities of 9.1 work out on businesses their worked examples do not show: two currencies, several
// products, a product nobody can cost, a bill taken back, a month with no sales, a count of nothing, and a second run.
// Every expected figure is worked out by hand from the records beside it. The worked examples themselves are run by
// packages/naive/src/checks/silent-activities-acceptance-test.ts.
//
//   node packages/naive/src/functions/finance/9.1-perform-planning-and-management-accounting/9.1-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard, Rec as Held } from "../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { validateValue } from "../../../records/validate.ts";
import { rec, type Rec } from "../silent-activities/example.ts";
import { budgetVariance } from "./9.1.2-perform-planning-budgeting-forecasting/9.1.2.5-perform-variance-analysis-against-forecasts-and-budgets/budget-variance.ts";
import { unitProfit } from "./9.1.3-perform-cost-accounting-and-control/9.1.3.2-perform-profit-center-accounting/unit-profit.ts";
import { costOfSales } from "./9.1.3-perform-cost-accounting-and-control/9.1.3.3-perform-cost-of-sales-analysis/cost-of-sales.ts";
import { productCost } from "./9.1.3-perform-cost-accounting-and-control/9.1.3.4-perform-product-costing/product-cost.ts";
import { unitCostDifference } from "./9.1.3-perform-cost-accounting-and-control/9.1.3.5-perform-variance-analysis/unit-cost-difference.ts";
import { profitabilityReport } from "./9.1.3-perform-cost-accounting-and-control/9.1.3.6-report-on-profitability/profitability-report.ts";
import { costOfOne } from "./9.1.4-perform-cost-management/9.1.4.2-measure-cost-drivers/cost-of-one.ts";
import { customerProfit } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.1-assess-customer-and-product-profitability/customer-profit.ts";
import { newProductCase } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.2-evaluate-new-products/new-product-case.ts";
import { lifeCycleCost } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.3-perform-life-cycle-costing/life-cycle-cost.ts";
import { productMix } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.4-optimize-customer-and-product-mix/product-mix.ts";
import { newCustomerResults } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.5-track-performance-of-new-customer-and-product-strategies/new-customer-results.ts";
import { workMeasures } from "./9.1.5-evaluate-and-manage-financial-performance/9.1.5.6-prepare-activity-based-performance-measures/work-measures.ts";

const TODAY = "2026-03-10";
const facts = (records: readonly Rec[], today = TODAY): Facts => {
  const places = new Map<string, Held[]>();
  for (const { record, id, value } of records) {
    const { status, stdout } = validateValue(record.schema, value);
    assert.equal(status, 0, `${record.id}/${id} is no sound ${record.id}: ${stdout}`);
    places.set(placeOf(record), [...(places.get(placeOf(record)) ?? []), { id, value }]);
  }
  return { today, records: places, met: new Set(), verdicts: new Map() };
};
interface Built { readonly entry: Guard; readonly exit: Check }
/** What an activity says about a business: each figure by the first word that tells it apart, and what it left out. */
const run = (a: Built, records: readonly Rec[]): { readonly figure: (_words: string) => unknown; readonly left: string } => {
  const f = facts(records), r = a.exit.check(f);
  assert.ok(a.entry.holds(f), `the activity waits: ${a.entry.says}`);
  assert.ok(r.ok, r.why);
  return { left: r.lowers ?? "", figure: (words) => { const line = r.why.split("\n").find((l) => l.startsWith(words) && l.includes(": ")); return line === undefined ? undefined : JSON.parse(line.slice(line.indexOf(": ") + 2)) as unknown; } };
};
const waits = (a: Built, records: readonly Rec[]): boolean => !a.entry.holds(facts(records));

const usd = (value: number) => ({ value, currency: "USD" }), eur = (value: number) => ({ value, currency: "EUR" });
type Line = NonNullable<JournalEntry["lines"]>[number];
let entries = 0;
const posted = (lines: readonly Line[], month = "2026-02", status: "issued" | "draft" | "void" = "issued"): Rec => rec(JournalEntry, { id: `test-entry-${entries += 1}`, status, entry_date: `${month}-28`, period: month, lines: lines.length > 1 ? [...lines] : lines.flatMap((l) => [l, { account: "test-bank", ...(l.debit ? { credit: l.debit } : { debit: l.credit ?? usd(0) }) }]) });
const account = (id: string, account_type: LedgerAccount["account_type"], more: Partial<LedgerAccount> = {}): Rec => rec(LedgerAccount, { id, status: "active", code: id.toUpperCase(), name: id, account_type, ...more });
const bill = (id: string, direction: "issued" | "received", month: string, amount: number, more: Partial<Invoice> = {}, line: Partial<Invoice["lines"][number]> = {}): Rec =>
  rec(Invoice, { id, direction, status: "issued", issue_date: `${month}-15`, currency: "USD", lines: [{ description: "Test goods", line_amount: usd(amount), ...line }], payable_amount: usd(amount), ...more });
const parts = (product: string, more: Partial<BillOfMaterials> = {}): Rec => rec(BillOfMaterials, { id: `${product}-parts`, product, status: "approved", lines: [{ item: "test-wood", quantity: 2 }], ...more });
const product = (id: string, name: string, status: Product["status"] = "live"): Rec => rec(Product, { id, name, description: "A made up product", offering: "product", ...(status ? { status } : {}) });
const project = (id: string, name: string, budget: number | null, status: Project["status"] = "active"): Rec => rec(Project, { id, name, purpose: "Put a product on sale", sponsor: "test-founder", kind: "product", ...(status ? { status } : {}), ...(budget === null ? {} : { budget: usd(budget) }) });
const pay = (gross: number, hours: number): Rec => rec(PayRun, { id: "test-pay-run", status: "completed", period_start: "2026-02-01", period_end: "2026-02-28", pay_date: "2026-02-28", currency: "USD", lines: [{ person: "test-worker", hours, gross: usd(gross), net: usd(gross) }] });
const reading = (metric: string, month: string, value: number, more: Partial<MetricReading> = {}): Rec => rec(MetricReading, { id: `${metric}-${month}-${more.entity ?? "all"}`, metric, value, period_start: `${month}-01`, as_of: `${month}-28`, ...more });
const sheet = (entriesOf: Timesheet["entries"]): Rec => rec(Timesheet, { id: "test-sheet", person: "test-worker", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", entries: entriesOf });

const source = "test plan";
test("9.1.2.5 adds several entries, keeps a draft and another currency out, and says no share of a plan of nothing", () => {
  const { figure, left } = run(budgetVariance, [
    rec(Budget, { id: "test-plan", title: "Test plan", opening_cash: { amount: 0, as_of: "2026-01-01", source }, scenario: "base", start: "2026-01", end: "2026-12", currency: "EUR", lines: [
      { category: "rent", period: "2026-02", kind: "spend", amount: 1000, account: "test-rent", source }, { category: "sales", period: "2026-02", kind: "revenue", amount: 5000, account: "test-sales", source }, { category: "gifts", period: "2026-02", kind: "spend", amount: 0, account: "test-gifts", source }] }),
    posted([{ account: "test-rent", debit: eur(500) }]), posted([{ account: "test-rent", debit: eur(700) }, { account: "test-gifts", debit: eur(30) }]), posted([{ account: "test-rent", debit: eur(9999) }], "2026-02", "draft"),
    posted([{ account: "test-sales", credit: eur(4000) }, { account: "test-sales", credit: usd(900) }]),
    rec(Policy, { id: "test-policy", title: "Test budget policy", purpose: "Say which differences matter", scope: "Every budget line", owner: "test-founder", topic: "budget", status: "approved", effective_from: "2026-01-01", review_date: "2026-12-01", rules: [{ id: "explain", text: "Explain every difference over the limit" }], limits: [{ id: "budget-difference", name: "One budget line", text: "20%" }] }),
  ]);
  assert.deepEqual(figure("The difference on each line"), { "2026-02 test-rent": { difference: 200, share: 0.2, good: false }, "2026-02 test-sales": { difference: -1000, share: -0.2, good: false }, "2026-02 test-gifts": { difference: 30, share: null, good: false } });
  assert.deepEqual(figure("Which differences"), ["2026-02 test-gifts"], "a difference of exactly the limit is not over it");
  assert.equal(figure("Where the year"), undefined);
  assert.match(left, /USD is left out/);
});

test("9.1.3.2 keeps two currencies apart and says no share of no sales", () => {
  const unit = (id: string): Rec => rec(OrgUnit, { id, name: id, status: "active", head: { person: "test-founder" } });
  const { figure } = run(unitProfit, [unit("test-north"), unit("test-south"), account("test-sales", "income"), account("test-costs", "expense"),
    posted([{ account: "test-sales", credit: eur(1000), org_unit: "test-north" }, { account: "test-costs", debit: eur(400), org_unit: "test-north" }, { account: "test-costs", debit: usd(700), org_unit: "test-south" }])]);
  const none = { sales: 0, direct_costs: 0, profit: 0, share: null };
  assert.deepEqual(figure("Sales, direct costs"), { EUR: { "test-north": { sales: 1000, direct_costs: 400, profit: 600, share: 0.6 }, "test-south": none }, USD: { "test-north": none, "test-south": { sales: 0, direct_costs: 700, profit: -700, share: null } } });
  assert.deepEqual(figure("How the units"), { EUR: { units: 600, head_office: 0, no_unit: 0, business: 600 }, USD: { units: -700, head_office: 0, no_unit: 0, business: -700 } });
});

test("9.1.3.3 covers a service that holds no stock, and says which cost names no reporting line", () => {
  const { figure, left } = run(costOfSales, [account("test-sales", "income", { taxonomy_element: "us-gaap:Revenues" }), account("test-pay", "expense", { taxonomy_element: "us-gaap:CostDirectLabor" }), account("test-odd", "expense"),
    posted([{ account: "test-sales", credit: usd(3000), product: "test-lesson" }, { account: "test-pay", debit: usd(800), product: "test-lesson" }, { account: "test-odd", debit: usd(50) }])]);
  assert.deepEqual(figure("Stock at the start"), { start: 0, end: 0 });
  assert.deepEqual(figure("Total cost of sales"), { business: { cost: 800, left: 2200 }, products: { "test-lesson": { cost: 800, left: 2200 } }, no_product: 0 });
  assert.match(left, /test-odd names no reporting line/);
});

test("9.1.3.4 costs the product it can by name, and says what the other lacks", () => {
  const business = [parts("test-chair", { assembly_minutes: 30, makes: 2 }), parts("test-desk", { assembly_minutes: 60, lines: [{ item: "test-glass", quantity: 1 }] }), pay(1600, 80),
    rec(PurchaseOrder, { id: "test-order", supplier: "test-sawmill", status: "received", ordered_on: "2026-02-03", currency: "USD", lines: [{ item: "test-wood", quantity: 10, unit_price: 5 }] }),
    account("test-rent", "expense", { cost_driver: "test-minutes" }), posted([{ account: "test-rent", debit: usd(600) }]), reading("test-minutes", "2026-02", 1200, { entity: "test-chair" }),
    rec(PriceList, { id: "test-prices", name: "Test prices", status: "approved", currency: "USD", lines: [{ id: "chair", name: "Test chair", product: "test-chair", price: usd(40) }] })];
  const { figure, left } = run(productCost, business);
  // Two chairs come out of two planks at 5. Half an hour costs 10, and 30 minutes carry 0.5 each.
  assert.deepEqual(figure("The materials in one unit"), { "test-chair": 5 });
  assert.deepEqual(figure("The cost of the work"), { "test-chair": 10 });
  assert.deepEqual(figure("The profit on one unit"), { "test-chair": 10 });
  assert.match(left, /test-glass, which test-desk is made of/);
});

test("9.1.3.5 holds a batch to the plan it was built to, and leaves a product out that no cost names", () => {
  const batch = (id: string, of: string, produced: number, plan: string): Rec => rec(ProductionOrder, { id, product: of, status: "completed", quantity: produced, produced, bill_of_materials: plan, finished_at: "2026-02-20T10:00:00Z" });
  const { figure, left } = run(unitCostDifference, [parts("test-chair", { unit_cost: usd(20) }), parts("test-chair", { id: "test-chair-old", status: "retired", unit_cost: usd(10) }), parts("test-desk", { unit_cost: usd(90) }),
    batch("test-batch-1", "test-chair", 30, "test-chair-old"), batch("test-batch-2", "test-chair", 10, "test-chair-parts"), batch("test-batch-3", "test-desk", 5, "test-desk-parts"),
    posted([{ account: "test-making", debit: usd(560), product: "test-chair" }, { account: "test-bank", credit: usd(560) }])]);
  // 30 at 10 and 10 at 20 were planned to cost 500, so 12.5 each, and 560 over 40 is 14.
  assert.deepEqual(figure("The planned and the actual"), { "test-chair": { planned: 12.5, actual: 14 } });
  assert.deepEqual(figure("How the difference"), { "test-chair": { "2026-02": 1.5 } });
  assert.match(left, /test-desk was made in 2026-02 and no cost names it/);
});

test("9.1.3.6 takes a credit note off the sales, and says when no statement checks the total", () => {
  const { figure, left } = run(profitabilityReport, [account("test-sales", "income"), account("test-rent", "expense", { cost_driver: "sales" }),
    bill("test-bill", "issued", "2026-02", 1000, { customer: "test-buyer" }, { product: "test-chair" }), bill("test-credit", "issued", "2026-02", 200, { customer: "test-buyer", kind: "credit-note" }, { product: "test-chair" }), bill("test-before", "issued", "2026-01", 500, { customer: "test-buyer" }, { product: "test-chair" }),
    posted([{ account: "test-sales", credit: usd(800), product: "test-chair" }, { account: "test-rent", debit: usd(300) }]),
    rec(FinancialStatement, { id: "test-january", kind: "profit-or-loss", status: "approved", period_start: "2026-01-01", period_end: "2026-01-31", currency: "USD", figures: [{ line: "Profit", amount: usd(100) }] })]);
  assert.deepEqual(figure("Sales of each product"), { "test-chair": { sales: 800, change: 300 } });
  assert.deepEqual(figure("Profit on each product"), { products: { "test-chair": { profit: 500, share: 0.625 } }, units: {} });
  assert.equal(figure("Whether the parts"), undefined);
  assert.match(left, /no approved statement of last month's profit/);
});

test("9.1.4.2 gives no cost of one when nothing happened, and waits when only a plan was counted", () => {
  const business = [account("test-delivery", "expense", { cost_driver: "test-trips" }), account("test-support", "expense", { cost_driver: "test-calls" }), posted([{ account: "test-delivery", debit: usd(90) }, { account: "test-support", debit: usd(60) }])];
  const { figure, left } = run(costOfOne, [...business, reading("test-trips", "2026-02", 0), reading("test-calls", "2026-02", 10, { entity: "test-shop" }), reading("test-calls", "2026-02", 20, { entity: "test-web" })]);
  assert.deepEqual(figure("The cost gathered"), { "test-delivery": 90, "test-support": 60 });
  assert.deepEqual(figure("What one unit of its driver"), { "test-support": 2 });
  assert.match(left, /test-trips did not happen/);
  assert.ok(waits(costOfOne, [...business, reading("test-trips", "2026-02", 5, { scenario: "budget" })]));
});

test("9.1.5.1 shares a fixed cost with nobody in a month with no sales, and leaves holiday out of the hours", () => {
  const { figure, left } = run(customerProfit, [account("test-sales", "income"), account("test-care", "expense", { cost_behaviour: "variable" }), account("test-rent", "expense", { cost_behaviour: "fixed" }),
    posted([{ account: "test-care", debit: usd(70), customer: "test-buyer" }, { account: "test-rent", debit: usd(500) }]),
    sheet([{ id: "one", date: "2026-02-03", hours: 2, customer: "test-buyer", billable: true }, { id: "two", date: "2026-02-04", hours: 8, pay_code: "holiday" }, { id: "three", date: "2026-01-30", hours: 5, customer: "test-buyer" }])]);
  assert.deepEqual(figure("What each customer"), { customers: { "test-buyer": -70 }, products: {}, not_named: 0 });
  assert.deepEqual(figure("The fixed cost"), { customers: { "test-buyer": { fixed: 0, left: -70, loss: "real" } }, products: {} });
  assert.deepEqual(figure("The time spent"), { "test-buyer": { billed: 2, not_billed: 0 } });
  assert.match(left, /shared with nobody/);
});

test("9.1.5.2 gives each new product its own launch, goal and forecast, and says when one never pays", () => {
  const price = (id: string, amount: number, cost: number): Rec => ({ ...rec(ValidationPricing, { venture: "test-business", product: id, model: "one-time", buyer: "A test shop", points: [{ name: "Test price", amount, cost, currency: "USD" }], evidence: [{ id: "test-order", kind: "commitment", summary: "A test shop ordered", source: { path: "notes/test.md" }, audience: "target", collected: "2026-02-10" }] }), id });
  const { figure, left } = run(newProductCase, [price("test-lamp", 50, 30), price("test-rug", 20, 25), project("test-one", "Launch of the test lamp", 900), project("test-two", "Launch of the test rug", 400),
    rec(Goal, { id: "test-rug-goal", kind: "product", statement: "The test rug makes a profit", status: "active", measures: [{ id: "profit", statement: "Profit", target: 100, unit: "USD" }] }),
    rec(Goal, { id: "test-lamp-goal", kind: "product", statement: "The test lamp makes a profit", status: "active", measures: [{ id: "profit", statement: "Profit", target: "350", unit: "USD" }] }),
    rec(Forecast, { id: "test-sales", kind: "sales", scenario: "base", status: "approved", period_start: "2026-04-01", period_end: "2026-05-31", assumptions: ["Two shops"], lines: [{ period: "2026-05", measure: "units", product: "test-lamp", quantity: 20 }, { period: "2026-04", measure: "units", product: "test-lamp", quantity: 20 }] })]);
  // 900 over 20 is 45 lamps, and 1250 over 20 is 62.5, so 63. Only 40 are forecast.
  assert.deepEqual(figure("How many must sell"), { "test-lamp": { to_cover_costs: 45, to_reach_goal: 63 } });
  assert.equal(figure("When the money"), undefined);
  assert.match(left, /base case of the forecast does not pay back the launch of test-lamp/);
  assert.match(left, /test-rug sells for no more than it costs/);
});

test("9.1.5.3 follows two products apart, and counts nothing for a project that was called off", () => {
  const life = (id: string, scenario: string, quantity: number, end: number): Rec => rec(Forecast, { id: `${id}-${scenario}`, kind: "cost", scenario, status: "approved", period_start: "2026-01-01", period_end: "2027-12-31", lines: [{ period: "2026", measure: "units", product: id, life_stage: "operation", quantity }, { period: "2027", measure: "ending it", product: id, life_stage: "retirement", amount: usd(end) }] });
  const { figure } = run(lifeCycleCost, [product("test-lamp", "Reading lamp", "building"), product("test-rug", "Wool rug"), product("test-old", "Old chair", "retired"), parts("test-lamp", { unit_cost: usd(3) }), parts("test-rug", { unit_cost: usd(10) }),
    project("test-one", "Launch the reading lamp", 100), project("test-two", "Second try at the reading lamp", 999, "cancelled"), project("test-three", "Launch the wool rug", 50), life("test-lamp", "base", 10, 5), life("test-lamp", "upside", 20, 5), life("test-rug", "base", 2, 0),
    account("test-sales", "income"), posted([{ account: "test-making", debit: usd(200), product: "test-lamp" }, { account: "test-sales", credit: usd(500), product: "test-lamp" }])]);
  assert.deepEqual(figure("The cost of the whole life"), { "test-lamp": { development_and_launch: 100, running: 30, retirement: 5, whole: 135 }, "test-rug": { development_and_launch: 50, running: 20, retirement: 0, whole: 70 } });
  assert.deepEqual(figure("What has already been spent"), { "test-lamp": { spent: 200, ahead: 0 }, "test-rug": { spent: 0, ahead: 70 } }, "what a lamp earned is no cost of it");
  assert.deepEqual(figure("How far the total moves"), { "test-lamp": { upside: 30 }, "test-rug": {} });
});

const priced = (rows: Readonly<Record<string, number>>): Rec => rec(PriceList, { id: "test-prices", name: "Test prices", status: "approved", currency: "USD", lines: Object.entries(rows).map(([id, price]) => ({ id, name: id, product: id, price: usd(price) })) });
/** Ten hours of work and three products of an hour each. A stool earns 5, a chair 20 and a desk 30, or what the prices make of it. */
const workshop = (prices: Readonly<Record<string, number>>, ...asked: readonly Rec[]): readonly Rec[] => [
  product("test-chair", "Test chair"), product("test-desk", "Test desk"), product("test-stool", "Test stool"), ...["test-chair", "test-desk", "test-stool"].map((id) => parts(id, { assembly_minutes: 60, unit_cost: usd(10) })), priced(prices),
  posted([{ account: "test-sales", credit: usd(prices["test-stool"] ?? 0), customer: "test-buyer", product: "test-stool" }]),
  rec(Forecast, { id: "test-demand", kind: "demand", scenario: "base", status: "approved", period_start: "2026-03-01", period_end: "2026-03-31", lines: ["test-chair", "test-desk", "test-stool"].map((id) => ({ period: "2026-03", measure: "units", product: id, quantity: 6 })) }),
  rec(ShiftSchedule, { id: "test-shifts", name: "Test shifts", status: "approved", starts: "2026-03-01", ends: "2026-03-31", shifts: [{ id: "one", starts: "2026-03-11T08:00:00Z", ends: "2026-03-11T18:00:00Z" }] }), ...asked];
const usual = { "test-chair": 30, "test-desk": 40, "test-stool": 15 };
const tasks = productMix.tasks;
const written = (id: "9.1.5.4.N1" | "9.1.5.4.N2", records: readonly Rec[]): readonly Request[] => {
  const t = tasks[id], out = t.kind === "compute" ? t.compute(facts(records)) : [];
  return Array.isArray(out) ? out.map((w: { readonly value: unknown }) => w.value as Request) : [];
};
const asRec = (r: Request, more: Partial<Request> = {}): Rec => rec(Request, { ...r, ...more });

test("9.1.5.4 asks once for the best of three products, and says every one in the request", () => {
  const [asked, ...more] = written("9.1.5.4.N1", workshop(usual));
  assert.equal(more.length, 0);
  // Desks first is 6 desks and 4 chairs, which earn 260. One stool earned 5 last month.
  assert.equal(asked?.about, "Make Test desk before Test chair and Test stool. An hour of work earns 30 USD on Test desk, 20 USD on Test chair and 5 USD on Test stool. Making Test desk first, up to what is forecast, would raise profit by 255 USD.");
  assert.equal(asked.id, "wants-product-test-desk-first");
  assert.deepEqual(asked.basis, ["product/test-chair", "product/test-desk", "product/test-stool"]);
  const again = workshop(usual, asRec(asked));
  assert.deepEqual([written("9.1.5.4.N1", again), written("9.1.5.4.N2", again)], [[], []], "a second run writes nothing");
  assert.deepEqual(run(productMix, again).figure("What making each"), { "test-chair": 235, "test-desk": 255, "test-stool": 145 });
});

test("9.1.5.4 brings an open request up to date, turns it round, and leaves an answered one as it stands", () => {
  const [asked] = written("9.1.5.4.N1", workshop(usual));
  assert.ok(asked);
  const dearer = { ...usual, "test-desk": 50 }, chairs = { ...usual, "test-chair": 90 };
  assert.match(written("9.1.5.4.N2", workshop(dearer, asRec(asked)))[0]?.about ?? "", /earns 40 USD on Test desk/);
  assert.deepEqual(written("9.1.5.4.N2", workshop(chairs, asRec(asked))).map((r) => [r.id, r.status, r.about === asked.about]), [["wants-product-test-desk-first", "withdrawn", true]]);
  assert.deepEqual(written("9.1.5.4.N1", workshop(chairs, asRec(asked))).map((r) => r.id), ["wants-product-test-chair-first"]);
  for (const status of ["approved", "rejected"] as const) assert.deepEqual([written("9.1.5.4.N1", workshop(dearer, asRec(asked, { status }))), written("9.1.5.4.N2", workshop(dearer, asRec(asked, { status })))], [[], []]);
  assert.deepEqual(written("9.1.5.4.N1", workshop(usual, asRec(asked, { status: "withdrawn" }))).map((r) => r.id), ["wants-product-test-desk-first-2"], "a wish that comes back is asked again");
  const elsewhere = asRec({ ...asked, id: "wants-product-other", from: "2.1.1.1" });
  assert.deepEqual(written("9.1.5.4.N2", workshop(chairs, elsewhere)), [], "a request another activity raised is not its to change");
});

test("9.1.5.4 asks for nothing while a product on sale cannot be weighed, and leaves the open request alone", () => {
  const [asked] = written("9.1.5.4.N1", workshop(usual));
  assert.ok(asked);
  const unpriced = [...workshop(usual, asRec(asked)).filter((r) => r.record.id !== PriceList.id), priced({ "test-chair": 30, "test-desk": 40 })];
  assert.deepEqual([written("9.1.5.4.N1", unpriced), written("9.1.5.4.N2", unpriced)], [[], []]);
  assert.match(run(productMix, unpriced).left, /test-stool could not be weighed/);
});

test("9.1.5.5 counts a customer of years ago as no new one, and reads a goal for all sales against all sales", () => {
  const goal = (id: string, statement: string): Rec => rec(Goal, { id, kind: "function", statement, status: "active", measures: [{ id: "sales", statement: "Sales", target: 1000, unit: "USD" }] });
  const { figure, left } = run(newCustomerResults, [goal("test-new", "New customers buy"), goal("test-all", "The business sells more"),
    bill("test-old-1", "issued", "2024-05", 700, { customer: "test-old" }), bill("test-old-2", "issued", "2026-02", 800, { customer: "test-old" }), bill("test-new-1", "issued", "2025-12", 300, { customer: "test-fresh" }), bill("test-new-2", "issued", "2026-02", 100, { customer: "test-fresh" }),
    posted([{ account: "test-care", debit: usd(40), customer: "test-old" }, { account: "test-care", debit: usd(25), customer: "test-fresh" }]),
    rec(Opportunity, { id: "test-deal", title: "Test deal", pipeline_stage: "lost", source: "inbound", created: "2026-01-10T10:00:00Z" }),
    rec(SpendRegister, { id: "test-advert", vendor: "Test paper", purpose: "Test advert", amount: 50, currency: "USD", cadence: "monthly", account: "test-card", function: "marketing-and-sales", status: "active", campaign: "test-spring", last_charged: "2026-02-03" })]);
  assert.deepEqual(figure("Sales from each group"), { "2025-12": { sales: { "2025-12": 300, "2026-01": 0, "2026-02": 100 }, stayed: 0, grew: 0, left: 0 } });
  assert.deepEqual(figure("What it cost to win"), { win: 50, serve: 25, left: 325 });
  assert.deepEqual(figure("How far each plan"), { "test-new": -600, "test-all": 200 });
  assert.deepEqual(figure("How often each reason"), { unknown: 1 });
  assert.match(left, /test-advert is charged again and again/);
});

test("9.1.5.6 reads a target that should fall, and keeps hours nobody sorted on a line of their own", () => {
  const metric = (id: string, kind: Metric["kind"], direction: "up" | "down", target: number): Rec => rec(Metric, { id, status: "active", name: id, entity: "test-repairs", information_need: "How repairs go", kind, attribute: id, unit: "pieces", target: { value: target, direction } });
  const { figure, left } = run(workMeasures, [metric("test-done", "base", "up", 10), metric("test-late", "indicator", "down", 3), pay(900, 30), reading("test-done", "2026-02", 5), reading("test-late", "2026-02", 1),
    sheet([{ id: "one", date: "2026-02-03", hours: 10, task: "test-repairs" }, { id: "two", date: "2026-02-04", hours: 2 }])]);
  assert.deepEqual(figure("What each kind"), { "not sorted": 60, "test-repairs": 300 });
  assert.deepEqual(figure("The cost of one piece"), { "test-repairs": { cost: 60, per_hour: 0.5 } });
  assert.deepEqual(figure("How each compares"), { "test-done": { value: 5, target: -5, met: false, earlier: null }, "test-late": { value: 1, target: 2, met: true, earlier: null } });
  assert.match(left, /do not say what work they were for/);
});
