// What 3.4.3.6 "Create budget" is to write. It is specified and not built: the element names a request for the sales
// budget line and its program raises none, so Finance is never asked for the money that selling needs.
import { create } from "../../../../../engine/program/acts.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SalesBudgetProposal, SalesForecast } from "../../../../shared/owed.ts";
import { E3_4_3_6 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const spend = (period: string, amount: number) => ({ category: "test-stalls-and-travel", period, kind: "spend" as const, amount, source: "The test stall agreement" });
const budget: Budget = { id: "test-2026-q2", title: "Test budget, April to June 2026", currency: "USD", scenario: "base", start: "2026-04", end: "2026-06", opening_cash: { amount: 9000, as_of: "2026-04-01", source: "The test bank statement" }, lines: [spend("2026-04", 400), spend("2026-05", 400), spend("2026-06", 400)] };
const order: SalesOrder = { id: "test-order-1", status: "settled", customer: "test-cafe", issue_date: "2026-05-12", lines: [{ id: "line-1", description: "Test tables", quantity: 6 }], total: { value: 6000, currency: "USD" } };
const asks = (about: string, basis: string[]): Request => ({ id: "sales-budget-line-test-2026-q3", wants: "budget", about, from: "3.4.3.6", basis, status: "requested" });
const both = ["budget/test-2026-q2", "sales-order/test-order-1"];
const asked = asks("A sales budget line of USD 1,200 for July to September 2026: USD 400 a month for stalls and travel, the same as April to June. It is to serve sales of about USD 6,000, which is what the orders of April to June came to.", both);
const noBudget = asks("A first sales budget line for July to September 2026, to serve sales of about USD 6,000, which is what the orders of April to June came to. No amount is named, because no budget says yet what selling costs.", ["sales-order/test-order-1"]);
const noOrders = asks("A sales budget line of USD 1,200 for July to September 2026: USD 400 a month for stalls and travel, the same as April to June. No order counts yet, so the amount is not set against sales.", ["budget/test-2026-q2"]);
const noSellingLine = asks("A first sales budget line for July to September 2026, to serve sales of about USD 6,000, which is what the orders of April to June came to. No amount is named, because the budget of April to June has no line for selling.", both);
const dearer = asks("A sales budget line of USD 1,500 for July to September 2026: USD 500 a month for stalls and travel, the same as April to June. It is to serve sales of about USD 6,000, which is what the orders of April to June came to.", both);

export const specification: Specification = {
  activity: E3_4_3_6,
  says: "Creating the sales budget asks Finance, in a request, for the money that selling needs in the next period, what it is for and the sales it is to serve; Finance keeps the budget itself, and the proposal behind the request is worked out from the records and stored nowhere.",
  inputs: [
    input(Budget, ["id", "currency", "scenario", "start", "end", "lines"], {
      missing: { answer: "go-on", says: "Selling needs money whether or not a budget exists, so the request asks for a first line and says that no amount can be named yet." },
      notGoodEnough: { answer: "go-on", when: "the budget has no line for selling, or plans a case other than the base one", says: "The line is still needed, so it is asked for, and the request says what the amount could not be read from." },
      changed: { answer: "start-again", says: "Other selling costs change the amount asked for, so a request nobody has answered is brought up to date. One a person has approved or rejected stays as it is, and a new request waits beside it." },
      takenBack: { answer: "go-on", says: "A budget Finance has dropped is not read, and the request is raised as if there were none." },
    }),
    input(SalesOrder, ["id", "status", "issue_date", "total"], {
      missing: { answer: "go-on", says: "A business spends on selling before its first order, so the line is asked for from the budget alone, and the request says there are no sales to set it against." },
      notGoodEnough: { answer: "go-on", when: "the order is a draft or has no total", says: "An order that is not placed or has no amount is left out of the expected sales, and the others still count." },
      changed: { answer: "start-again", says: "Other sales change what the money is to serve, so a request nobody has answered is brought up to date. One a person has answered stays, and a new request waits beside it." },
      takenBack: { answer: "go-on", says: "A void order is not counted as a sale, and the line is still needed." },
    }),
  ],
  notYet: [
    { input: SalesForecast, meanwhile: "The sales to expect are taken to be those of the last period, added up from the sales orders." },
    { input: SalesBudgetProposal, meanwhile: "The amount is taken from the selling lines of the last budget, month by month." },
  ],
  writes: [writes(create(Request, "id", { ids: ["sales-budget-line"] }), Request, {
    wants: { by: "code", from: [], says: "Always a budget, which Finance owns." },
    about: { by: "worker", from: ["budget.lines[].category", "budget.lines[].period", "budget.lines[].amount", "budget.currency", "budget.end", "sales-order.issue_date", "sales-order.total.value"], says: "How much is asked for, for which months, what it pays for and the sales it is to serve. Code works out every amount, and the worker words the request around them." },
    from: { by: "code", from: [], says: "This activity, 3.4.3.6." },
    basis: { by: "code", from: ["budget.id", "sales-order.id"], says: "The budget and the orders the amounts were read from." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person approves, rejects or withdraws it." },
  })],
  closes: ["The request to Finance and the answer it got"],
  example: {
    business: [rec(Budget, budget), rec(SalesOrder, order)],
    leaves: [rec(Request, asked)],
    missing: [
      { input: Budget, set: null, leaves: [rec(Request, noBudget)] },
      { input: SalesOrder, set: null, leaves: [rec(Request, noOrders)] },
    ],
    notGoodEnough: [{ input: Budget, set: { lines: [{ category: "test-rent", period: "2026-04", kind: "spend", amount: 700, source: "The test lease" }] }, leaves: [rec(Request, noSellingLine)] }],
    changed: [{ input: Budget, set: { lines: [spend("2026-04", 500), spend("2026-05", 500), spend("2026-06", 500)] }, leaves: [rec(Request, dearer)] }],
    takenBack: [{ input: SalesOrder, set: { status: "void" }, leaves: [rec(Request, noOrders)] }],
  },
};
