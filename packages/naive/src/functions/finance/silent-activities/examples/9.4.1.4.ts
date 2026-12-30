// 9.4.1.4: is a test press for 8000 USD worth it? It brings 7500 USD in after one year and 6250 USD after two, the business
// asks for 25 percent a year, and one risk would cost between 500 and 3000 USD. Nothing is stored.
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { type Example, rec } from "../what-an-activity-writes.ts";

const WORTH = "What the project is worth after its costs, in today's money", YEARS = "How many years it takes to pay for itself", BEATS = "Whether it beats the return the business asks for", RANGE = "The result if things go badly, and if they go well";
const usd = (value: number) => ({ value, currency: "USD" });
const line = (period: string, measure: string, amount: number, source?: string) => ({ period, measure, amount: usd(amount), ...(source ? { source } : {}) });
const asksFor = (text: string) => [{ id: "return", name: "The return a project must beat", text }];
const said = (worth: number | null, years: number | null, beats: boolean | null, badly: number | null, well: number | null) => ({ leaves: [], says: { [WORTH]: worth, [YEARS]: years, [BEATS]: beats, [RANGE]: badly === null ? null : { badly, well } } });
const noReturn = said(null, 2, null, null, null);

export const example: Example = {
  business: [
    rec(Project, { id: "test-press", name: "Test press", kind: "capital", purpose: "Press test parts in house", status: "proposed", budget: usd(8000), starts: "2026-04-01", ends: "2028-12-31", sponsor: "test-founder", benefits: [{ what: "More test parts made each day", target: 40 }] }),
    rec(Forecast, { id: "test-press-case", project: "test-press", status: "approved", kind: "sales", scenario: "base", period_start: "2027-01-01", period_end: "2028-12-31", currency: "USD", assumptions: ["The test press runs four days a week"], lines: [line("2027", "income", 8500, "Three test buyers"), line("2027", "cost", 1000, "The test maker's price for care"), line("2028", "income", 6250, "Two test buyers")] }),
    rec(Policy, { id: "test-investment-policy", status: "approved", title: "Test investment policy", topic: "budget", purpose: "Say what a project must bring back", scope: "Every project", owner: "test-founder", rules: [{ id: "case", text: "A project shows what it would bring back" }], limits: asksFor("25 percent a year"), effective_from: "2026-01-01", review_date: "2027-01-01" }),
    rec(Risk, { id: "test-late-press", title: "The test press comes late", cause: "The test maker is busy", consequence: "Test parts are bought in meanwhile", category: "operational", owner: "test-founder", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 500, high: 3000, currency: "USD", source: "Prices of three test shops" }, treatment: "reduce", status: "open", review_date: "2026-06-01", related: ["test-press"] }),
  ],
  // 7500 less a quarter is 6000 today, and 6250 less a quarter twice is 4000, which is 2000 more than the 8000 spent.
  then: said(2000, 2, true, -1000, 1500),
  missing: [{ input: Project, set: null }, { input: Forecast, set: null }, { input: Policy, set: null, then: noReturn }, { input: Risk, set: null, then: said(2000, 2, true, null, null) }],
  notGoodEnough: [
    { input: Project, set: { budget: undefined }, when: "the proposal does not say what it costs" },
    { input: Forecast, set: { lines: [line("2027", "income", 7500), line("2028", "income", 6250)] }, when: "a figure rests on nothing" },
    { input: Policy, set: { limits: asksFor("A good return") }, when: "the policy does not say how much a year" },
    { input: Risk, set: { impact: { low: 500, high: 3000, currency: "EUR", source: "Prices of three test shops" } }, when: "the risk is priced in another currency than the project", then: said(2000, 2, true, null, null) },
  ],
  changed: [
    { input: Project, set: { budget: usd(9000) }, then: said(1000, 2, true, -2000, 500) },
    { input: Forecast, set: { lines: [line("2027", "income", 7500, "Three test buyers")] }, then: said(-2000, null, false, -5000, -2500) },
    { input: Policy, set: { limits: asksFor("100 percent a year") }, then: said(-2687.5, 2, false, -5687.5, -3187.5) },
    { input: Risk, set: { impact: { low: 0, high: 1000, currency: "USD", source: "Prices of three test shops" } }, then: said(2000, 2, true, 1000, 2000) },
  ],
  takenBack: [
    { input: Project, set: { status: "cancelled" } },
    { input: Forecast, set: { status: "retired" } },
    { input: Policy, set: { status: "retired" }, then: noReturn },
    { input: Risk, set: { status: "closed" }, then: said(2000, 2, true, 2000, 2000) },
  ],
};
