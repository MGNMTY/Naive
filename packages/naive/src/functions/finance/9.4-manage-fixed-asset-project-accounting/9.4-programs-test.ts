// Fixed asset projects (9.4) on businesses that are not the ones its examples hold: two projects, two currencies, no
// forecast, a loss, a second run, and one odd record among good ones. Every value is made up.
//
//   node packages/naive/src/functions/finance/9.4-manage-fixed-asset-project-accounting/9.4-programs-test.ts
import { test } from "node:test";
import { deepEqual, equal, match } from "node:assert/strict";
import { asksInCode } from "../asks-for-records.ts";
import { but, each, factsOf, from, runs, without } from "../records-for-tests.ts";
import { example as invest } from "../silent-activities/examples/9.4.1.3.ts";
import { example as worth } from "../silent-activities/examples/9.4.1.4.ts";
import { example as spending } from "../silent-activities/examples/9.4.2.3.ts";
import { example as finished } from "../silent-activities/examples/9.4.2.5.ts";
import { program as approval } from "./9.4.1-perform-capital-planning-and-project-approval/program.ts";
import { approvedWithNoAmount, leftAfterApproval, projectsToOpen, withinTheLimit } from "./9.4.1-perform-capital-planning-and-project-approval/9.4.1.3-review-and-approve-capital-projects-and-fixed-asset-acquisitions/investment-questions.ts";
import { besideTheCase, projectCase, projectsToJudge } from "./9.4.1-perform-capital-planning-and-project-approval/9.4.1.4-conduct-financial-justification-for-project-approval/project-case.ts";
import { besideTheSpending, projectSpending } from "./9.4.2-perform-capital-project-accounting/9.4.2.3-monitor-and-track-capital-projects-and-budget-spending/project-spending.ts";
import { addsResults, besideTheReturns, projectReturns, projectsToMeasure } from "./9.4.2-perform-capital-project-accounting/9.4.2.5-measure-financial-returns-on-completed-capital-projects/project-results.ts";

const TODAY = "2026-03-02";
const usd = (value: number) => ({ value, currency: "USD" }), eur = (value: number) => ({ value, currency: "EUR" });
/** What the model is asked to word, by the question it is for, and what it is refused for. */
const putting = approval.activities["9.4.1.3"]?.tasks["9.4.1.3.N1"];
const questions = (f: ReturnType<typeof factsOf>) => putting?.kind === "generate" ? putting.each?.(f) ?? [] : [];

test("a project within the limit is not put to anybody, one in another currency is, and an answered one is opened once", () => {
  const press = from(invest, "test-press"), f = factsOf(TODAY, ...invest.business, but(press, { id: "saw", name: "Saw", budget: usd(400) }), but(press, { id: "oven", name: "Oven", budget: eur(400) }));
  deepEqual(questions(f).map((q) => q.about), ["invest-test-press", "invest-oven"]);
  deepEqual(withinTheLimit(f), ["saw is within the limit that may be spent without a decision of its own"]);
  deepEqual(leftAfterApproval(f), { "What an approval would leave of the money set aside": { "test-press": 3000 } });
  const first = runs(f, asksInCode(projectsToOpen));
  deepEqual(Object.keys(first.wrote), ["wants-project--project--test-van"]);
  deepEqual(runs(first.after, asksInCode(projectsToOpen)).wrote, {});
});
test("a project that now asks for more is put again beside its answer, and a refusal opens nothing", () => {
  const more = factsOf(TODAY, ...without(invest, "test-van"), but(from(invest, "test-van"), { budget: usd(9500) }));
  deepEqual(questions(more).map((q) => q.about), ["invest-test-press", "invest-test-van-9500"]);
  const refused = factsOf(TODAY, ...without(invest, "test-van-agreed"), but(from(invest, "test-van-agreed"), { answer: "Refuse" }));
  deepEqual([questions(refused).map((q) => q.about), runs(refused, asksInCode(projectsToOpen)).wrote], [["invest-test-press"], {}]);
});
test("an approval that does not say how much opens nothing and says so", () => {
  const vague = factsOf(TODAY, ...without(invest, "test-van-agreed"), but(from(invest, "test-van-agreed"), { answer: "Approve a smaller amount, and say how much" }));
  deepEqual(runs(vague, asksInCode(projectsToOpen)).wrote, {});
  match(approvedWithNoAmount(vague).join(), /^test-van was approved, but .* does not say how much/);
  deepEqual(approvedWithNoAmount(factsOf(TODAY, ...invest.business)), []);
});
test("reasons with no source, or that leave out a figure the records hold, are refused", () => {
  const refuse = putting?.kind === "generate" ? putting.refuse : undefined, f = factsOf(TODAY, ...invest.business);
  const says = (...reasons: readonly (readonly [string, string])[]) => refuse?.({ id: "invest-test-press", value: { id: "invest-test-press", status: "open", question: "Should the business buy it?", reasons: reasons.map(([claim, ref]) => ({ claim, kind: "for", citations: ref ? [{ ref }] : [] })) } }, f, []) ?? null;
  match(String(says(["It is a good press", ""])), /does not cite/);
  match(String(says(["It is a good press", "project/other"])), /does not cite/);
  match(String(says(["It brings in 18000 USD", "forecast/test-press-case"])), /budget\/test-budget-2026 says 15000/);
  match(String(says(["It brings in 18000 USD, and 700 USD of scrap", "forecast/test-press-case"])), /says 700, which no record says/);
  equal(says(["It brings in 18,000 USD", "forecast/test-press-case"], ["15000 USD is set aside", "budget/test-budget-2026"], ["It is over the limit of 5000 USD", "policy/test-investment-policy"]), null);
});

test("two projects are judged apart, one that loses money never pays back, and one with no forecast holds up only itself", () => {
  const press = from(worth, "test-press"), forecast = from(worth, "test-press-case");
  const f = factsOf(TODAY, ...worth.business, but(press, { id: "kiln", name: "Kiln" }), but(press, { id: "shed", name: "Shed" }), but(forecast, { id: "kiln-case", project: "kiln", lines: [{ period: "2026", measure: "income", amount: usd(3000), source: "A buyer" }, { period: "2027", measure: "cost", amount: usd(500), source: "A price" }] }));
  equal(projectsToJudge.holds(f), true);
  deepEqual(projectCase(f), {
    "What the project is worth after its costs, in today's money": { "test-press": 2000, kiln: -5400 }, "How many years it takes to pay for itself": { "test-press": 2, kiln: null },
    "Whether it beats the return the business asks for": { "test-press": true, kiln: false }, "The result if things go badly, and if they go well": { "test-press": { badly: -1000, well: 1500 }, kiln: null },
  });
  deepEqual(besideTheCase(f), ["an approved forecast for project shed"]);
});

test("spending is followed for each project, money given back counts, and an order in another currency leaves the rest unsaid", () => {
  const press = from(spending, "test-press"), paid = from(spending, "test-cost-1"), order = from(spending, "test-order");
  const back = but(paid, { id: "back", lines: [{ account: "test-bank", debit: usd(500) }, { account: "test-press-cost", credit: usd(500), project: "test-press" }] });
  const f = factsOf(TODAY, ...spending.business, back, but(press, { id: "kiln", name: "Kiln", decision: "invest-kiln", budget: usd(100), milestones: [{ id: "in", name: "In", due: "2026-02-01" }] }), but(order, { id: "kiln-order", currency: "EUR", decision: "invest-kiln" }));
  deepEqual(projectSpending(f), {
    "What the project has cost so far": { "test-press": 4500, kiln: 0 }, "What is left after spending and open orders": { "test-press": 3500, kiln: null },
    "Whether the project is late, and whether it has spent more than was planned by now": { "test-press": { late: false, over: false }, kiln: { late: true, over: false } },
  });
  const nobodys = factsOf(TODAY, ...spending.business, but(order, { id: "loose", decision: undefined }));
  equal(projectSpending(nobodys)["What is left after spending and open orders"], null);
  deepEqual(besideTheSpending(nobodys), ["what is left is not said, because loose does not say which decision it is for"]);
});

test("a result is written once, one a person recorded is left alone, and a project that earned nothing says so", () => {
  const first = runs(factsOf(TODAY, ...finished.business), addsResults);
  deepEqual(Object.keys(first.wrote), ["invest-test-press"]);
  deepEqual(runs(first.after, addsResults).wrote, {});
  const decided = from(finished, "invest-test-press"), outcomes = [decided.value["outcomes"]].flat().map((o) => ({ ...Object(o), actual: "Seen by hand", result: "met", recorded_by: "test-founder", recorded_at: "2026-02-28T00:00:00Z" }));
  deepEqual(runs(factsOf(TODAY, ...without(finished, "invest-test-press"), but(decided, { outcomes })), addsResults).wrote, {});
  const quiet = factsOf(TODAY, ...without(finished, "test-income-1", "test-income-2", "test-reading"));
  deepEqual(projectReturns(quiet)["What it has earned since, against what was forecast"], { "test-press": { earned: 0, expected: 2800 } });
  match(JSON.stringify(each(runs(quiet, addsResults).wrote, "outcomes")), /"actual":"0 USD","result":"missed"/);
});
test("an approval 9.4.1.3 did not raise is left as it is, and what its project brought back is still said", () => {
  const project = from(finished, "test-press"), decided = from(finished, "invest-test-press"), rest = without(finished, "test-press", "invest-test-press");
  const other = factsOf(TODAY, ...rest, but(project, { decision: "board-test-press" }), but(decided, { id: "board-test-press" }));
  deepEqual(runs(other, addsResults).wrote, {});
  deepEqual(projectReturns(other), projectReturns(factsOf(TODAY, ...finished.business)));
  const both = factsOf(TODAY, ...finished.business, but(project, { id: "kiln", decision: "board-kiln" }), but(decided, { id: "board-kiln" }));
  deepEqual(Object.keys(runs(both, addsResults).wrote), ["invest-test-press"]);
});

test("costs in another currency than the budget leave a project's figures unsaid, and nothing else's", () => {
  const press = from(spending, "test-press"), abroad = but(from(spending, "test-cost-1"), { id: "abroad", lines: [{ account: "test-press-cost", debit: eur(500), project: "kiln" }, { account: "test-bank", credit: eur(500) }] });
  const f = factsOf(TODAY, ...spending.business, abroad, but(press, { id: "kiln", name: "Kiln", decision: "invest-kiln" }));
  deepEqual(projectSpending(f)["What the project has cost so far"], { "test-press": 5000, kiln: null });
  deepEqual(besideTheSpending(f), ["what kiln has cost is not said, because some of it is booked in EUR and its budget is in USD"]);
});
test("a finished project is given no result in money while its day or its currency is not known", () => {
  const press = from(finished, "test-press"), rest = without(finished, "test-press"), money = (f: ReturnType<typeof factsOf>) => JSON.stringify(each(runs(f, addsResults).wrote, "outcomes")).includes(" USD\",\"result\"");
  const undated = factsOf(TODAY, ...rest, but(press, { ends: undefined, milestones: undefined }));
  equal(money(factsOf(TODAY, ...finished.business)), true);
  equal(money(undated), false);
  equal(projectsToMeasure.holds(undated), false);
  match(String(besideTheReturns(undated)), /the day project test-press was finished/);
  const mixed = factsOf(TODAY, ...finished.business, but(from(finished, "test-income-1"), { id: "abroad", lines: [{ account: "test-bank", debit: eur(9) }, { account: "test-sales", credit: eur(9), project: "test-press" }] }));
  equal(money(mixed), false);
  match(String(projectsToMeasure.lacks?.(mixed)), /in the currency of its budget/);
});
