// 9.1.5.2: a test lamp that sells for 50 and costs 30, so 100 must sell to pay for a launch of 2000.
// The launch is paid back in the first month by which that many are expected to have sold.
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const MUST_SELL = "How many must sell to cover the costs, and how many to reach the profit goal", BACK = "When the money spent on the launch is expected back";
const point = (amount: number, cost?: number) => [{ name: "Test lamp", amount, currency: "USD", period: "once" as const, ...(cost ? { cost } : {}) }];
const MONTHS = ["2026-04", "2026-05", "2026-06", "2026-07"];
const sold = (...quantities: readonly number[]) => quantities.map((quantity, n) => ({ period: MONTHS[n] ?? "", measure: "units", product: "test-lamp", quantity }));
const forecast = (scenario: string, ...quantities: readonly number[]): Rec => rec(Forecast, { id: `test-lamps-${scenario}`, kind: "sales", scenario, status: "approved", period_start: "2026-04-01", period_end: "2026-07-31", assumptions: ["Two test shops stock the lamp"], lines: sold(...quantities) });
const measure = (target?: number) => [{ id: "profit", statement: "Profit from the test lamp", unit: "USD", ...(target ? { target } : {}) }];
const business: readonly Rec[] = [
  rec(ValidationPricing, {
    venture: "test-business", product: "test-lamp", model: "one-time", buyer: "A test shop", points: point(50, 30),
    evidence: [{ id: "test-order", kind: "commitment", summary: "One test shop ordered ten lamps at 50", source: { path: "notes/test-order.md" }, audience: "target", collected: "2026-02-10" }],
  }),
  forecast("base", 40, 40, 50, 50), forecast("downside", 20, 20, 20, 40),
  rec(Project, { id: "test-lamp-launch", name: "Test lamp launch", purpose: "Put the test lamp on sale", sponsor: "test-founder", kind: "product", status: "active", budget: { value: 2000, currency: "USD" } }),
  rec(Goal, { id: "test-lamp-profit", kind: "product", statement: "The test lamp makes a profit this year", status: "active", due: "2026-12-31", measures: measure(1000) }),
];
const says = (to_cover_costs: number, to_reach_goal: number | null, back: string | null) => ({ leaves: [], says: { [MUST_SELL]: { to_cover_costs, to_reach_goal }, [BACK]: back } });

export const example: Example = {
  business,
  then: says(100, 150, "2026-06"),
  missing: [{ input: ValidationPricing, set: null }, { input: Forecast, set: null }, { input: Project, set: null }, { input: Goal, set: null, then: says(100, null, "2026-06") }],
  notGoodEnough: [
    { input: ValidationPricing, set: { points: point(50) }, when: "nobody says what one lamp costs" },
    { input: Forecast, set: { assumptions: [] }, when: "the forecast does not say what it rests on", then: says(100, 150, "2026-07") },
    { input: Project, set: { budget: undefined }, when: "the plan gives no amount" },
    { input: Goal, set: { measures: measure() }, when: "the goal gives no figure", then: says(100, null, "2026-06") },
  ],
  changed: [
    { input: ValidationPricing, set: { points: point(70, 30) }, then: says(50, 75, "2026-05") },
    { input: Forecast, set: { lines: sold(100, 20, 20, 20) }, then: says(100, 150, "2026-04") },
    { input: Project, set: { budget: { value: 3000, currency: "USD" } }, then: says(150, 200, "2026-07") },
    { input: Goal, set: { measures: measure(2010) }, then: says(100, 201, "2026-06") },
  ],
  takenBack: [
    { input: ValidationPricing, set: null },
    { input: Forecast, set: { status: "retired" }, then: says(100, 150, null) },
    { input: Project, set: { status: "cancelled" }, then: says(0, 50, null) },
    { input: Goal, set: { status: "dropped" }, then: says(100, null, "2026-06") },
  ],
};
