// What 3.4.3.6 "Create budget" is to write. It is specified and not built: the element names a request for the sales
// budget line and its program raises none, so Finance is never asked for the money that selling needs.
import { create } from "../../../../../engine/program/acts.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SalesBudgetProposal, SalesForecast } from "../../../../shared/owed.ts";
import { E3_4_3_6 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const rent = { category: "test-rent", period: "2026-04", kind: "spend" as const, amount: 700, source: "The test lease" };
const stalls = (amount: number): Budget["lines"] => [rent, ...["2026-04", "2026-05", "2026-06"].map((period) => ({ category: "test-stalls-and-travel", period, kind: "spend" as const, amount, source: "The test stall agreement" }))];
/** What Finance planned for selling in the quarter asked about, which is not the amount asked for. */
const planned: Budget["lines"] = [...stalls(400), ...["2026-07", "2026-08", "2026-09"].map((period) => ({ category: "test-stalls-and-travel", period, kind: "spend" as const, amount: 450, source: "The answer to the test request" }))];
const budget: Budget = { id: "test-2026-q2", title: "Test budget, April to June 2026", currency: "USD", scenario: "base", start: "2026-04", end: "2026-06", opening_cash: { amount: 9000, as_of: "2026-04-01", source: "The test bank statement" }, lines: stalls(400) };
const placed: SalesOrder = { id: "test-order-1", status: "settled", customer: "test-cafe", issue_date: "2026-05-12", lines: [{ id: "line-1", description: "Test tables", quantity: 6 }] };
const draft: SalesOrder = { id: "test-order-2", status: "draft", customer: "test-shop", issue_date: "2026-06-10", lines: [{ id: "line-1", description: "Test tables", quantity: 2 }] };

const BUDGET = "budget/test-2026-q2", ORDER = "sales-order/test-order-1";
const asks = (about: string, basis: string[]): Request => ({ id: "wants-budget-selling-2026-q3", wants: "budget", about, from: "3.4.3.6", basis, raised: "2026-06-15", status: "requested" });
const SALES = "It is to serve sales like those in the orders named beside it.", NO_SALES = "No order of the last three months stands, so there are no sales to set it against.";
const line = (amount: number, sales: string): string => `A sales budget line for July to September 2026: USD ${amount} a month for test-stalls-and-travel, as in the budget test-2026-q2. ${sales}`;
const asked = asks(line(400, SALES), [BUDGET, ORDER]), dearer = asks(line(500, SALES), [BUDGET, ORDER]), noOrders = asks(line(400, NO_SALES), [BUDGET]);
const noBudget = asks(`A first sales budget line for July to September 2026. ${SALES} No amount is named, because no budget on record says what selling costs.`, [ORDER]);
const noSellingLine = asks(`A first sales budget line for July to September 2026. ${SALES} No amount is named, because the budget test-2026-q2 has no line for selling.`, [BUDGET, ORDER]);

export const specification: Specification = {
  activity: E3_4_3_6,
  says: "Creating the sales budget asks Finance, in a request, for the money that selling needs in the next quarter: how much a month, what it is for and the orders that show the sales it is to serve. Finance keeps the budget itself, and the proposal behind the request is worked out from the records and stored nowhere.",
  inputs: [
    input(Budget, ["id", "currency", "scenario", "start", "end", "lines"], {
      missing: { answer: "go-on", says: "Selling needs money whether or not a budget exists, so the request asks for a first line and says that no amount can be named yet." },
      notGoodEnough: { answer: "go-on", when: "the budget has no line for selling, or plans a case other than the base one", says: "The line is still needed, so it is asked for, and the request says why it names no amount." },
      changed: { answer: "start-again", says: "Other selling costs change the amount asked for, so a request nobody has answered is brought up to date. One a person has answered stays as it is, and only another amount raises a new request beside it. Once a budget holds a selling line for the quarter, nothing more is asked, whatever its amount, and a request that is still open is left for a person to close." },
      takenBack: { answer: "go-on", says: "A budget that Finance has removed is not read, and the request is raised as if there were none." },
    }),
    input(SalesOrder, ["id", "status", "issue_date"], {
      missing: { answer: "go-on", says: "A business spends on selling before its first order, so the line is asked for from the budget alone, and the request says there are no sales to set it against." },
      notGoodEnough: { answer: "go-on", when: "the order is still a draft", says: "An order nobody has placed is no sale, so it is left out, and the others still count." },
      changed: { answer: "start-again", says: "Only orders of the last three months are named, so an order that joins or leaves them changes a request nobody has answered. One a person has answered stays, and Finance is not asked again for the same amount because the orders are others." },
      takenBack: { answer: "go-on", says: "A void order is not counted as a sale, and the line is still needed." },
    }),
  ],
  notYet: [
    { input: SalesForecast, meanwhile: "The sales to expect are taken to be like those of the last three months, and the request names those orders." },
    { input: SalesBudgetProposal, meanwhile: "The amount is taken from the selling lines of the base budget in force, month by month." },
  ],
  writes: [writes(create(Request, "id", { ids: ["wants-budget-selling-"] }), Request, {
    id: { by: "code", from: [], says: "It starts with wants-budget-selling, then the quarter the money is for, which is the one after the day it is raised, so there is one for each quarter. Another for that quarter, which only another amount can raise once a person has answered the first, has the day it is raised at the end." },
    wants: { by: "code", from: [], says: "Always a budget, which Finance owns." },
    about: { by: "worker", from: ["budget.id", "budget.currency", "budget.lines[].category", "budget.lines[].period", "budget.lines[].amount"], says: "How much a month is asked for, for which quarter and what it pays for, with each amount as the budget has it, which code checks, so that the amount asked for can be read again later. Code tells the model whether any order of the last three months stands, and the words say so. What the orders come to is not written, because it is added up from the orders named beside it whenever it is read." },
    from: { by: "code", from: [], says: "This activity, 3.4.3.6." },
    basis: { by: "code", from: ["budget.id", "sales-order.id", "sales-order.status", "sales-order.issue_date"], says: "The budget the amounts were read from, and each order of the last three months that stands." },
    raised: { by: "code", from: [], says: "The day it is first raised." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person approves, rejects or withdraws it, and their answer is kept here." },
  }, { fields: ["about", "basis"], until: "a person has answered the request", after: { beside: "Only when the amount a month is another one: the same id with the day the new one is raised at the end. Other orders alone raise none, and neither does anything once a budget holds a selling line for the quarter." } })],
  closes: ["The request to Finance and the answer it got"],
  example: {
    now: "2026-06-15T09:00:00Z",
    business: [rec(Budget, budget), rec(SalesOrder, placed), rec(SalesOrder, draft)],
    leaves: [rec(Request, asked)],
    missing: [
      { input: Budget, set: null, leaves: [rec(Request, noBudget)] },
      { input: SalesOrder, set: null, leaves: [rec(Request, noOrders)] },
    ],
    notGoodEnough: [
      { input: Budget, set: { lines: [rent] }, leaves: [rec(Request, noSellingLine)] },
      { input: SalesOrder, set: { status: "draft" }, leaves: [rec(Request, noOrders)] },
    ],
    changed: [
      { input: Budget, set: { lines: stalls(500) }, leaves: [rec(Request, dearer)] },
      { input: Budget, set: { end: "2026-09", lines: planned }, leaves: [rec(Request, asked)] },
      { input: SalesOrder, set: { issue_date: "2026-01-20" }, leaves: [rec(Request, noOrders)] },
    ],
    takenBack: [
      { input: Budget, set: null, leaves: [rec(Request, noBudget)] },
      { input: SalesOrder, set: { status: "void" }, leaves: [rec(Request, noOrders)] },
    ],
    answered: [
      { record: Request, set: { status: "approved" }, then: { input: Budget, set: { lines: stalls(500) }, leaves: [rec(Request, { ...dearer, id: "wants-budget-selling-2026-q3-2026-06-15" })] } },
      { record: Request, set: { status: "approved" }, then: { input: SalesOrder, set: { issue_date: "2026-01-20" }, leaves: [] } },
      { record: Request, set: { status: "approved" }, then: { input: Budget, set: { end: "2026-09", lines: planned }, leaves: [] } },
    ],
  },
};
