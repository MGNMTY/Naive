// marketing-and-sales 3.4.3 "Establish overall sales budgets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// 3.4.3.6 is written, to the specification beside its element (`what-it-writes.ts`). Finance owns the budget, so the
// activity writes a request and never a budget line, and what the orders come to is added up when it is read.

import { e3_4_3 } from "./element.ts";
import { calculateProductMarketShareRule } from "./3.4.3.1-calculate-product-market-share/serviceable-market-known.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { always, drafted, nothingWrong } from "../what-the-words-rest-on.ts";
import { LINE, NO_AMOUNT, NO_ORDER, basisOf, draftProblem, lineInputs, nextRequest, owed, quarterIsPlanned, requestsSoFar } from "./3.4.3.6-create-budget/sales-budget-line.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askForLine: {
    id: "askForLine",
    text: `Selling needs money in the quarter to come, and Finance keeps the budget. Write about: what is asked of Finance, in plain sentences. Read the spending of the budget and find the categories that pay for selling, such as sales people, stalls, travel to customers, sales tools or commission. Leave out what the business would pay with nothing to sell, such as rent. If there are such categories, begin with "A sales budget line for" and the quarter as given, and then for each one its amounts a month, each written as the currency code, a space and the number, with the category as the budget spells it and the id of the budget. Name every amount in a_month and no other sum. Leave out a category whose planned_for_the_quarter is true. If the quarter holds every selling category already, answer with an empty array. If there is no budget, or it has no category for selling, or its scenario is not base, begin with "A first sales budget line for" and the quarter, and say "${NO_AMOUNT}, because" and which of the three it is, naming the budget by its id when there is one. When orders_stand is true, say that the line is to serve sales like those in the orders named beside the request. When it is false, say "${NO_ORDER}, so there are no sales to set it against." Never say what the orders come to, because that is added up from them when it is read. When must_name_an_amount is true and no category is for selling, answer with an empty array.`,
  },
} as const;

export const program = process(e3_4_3, {
  title: "Establish overall sales budgets",
  activities: {
    "3.4.3.1": activity({
      title: "Calculate product market share",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(calculateProductMarketShareRule)],
      tasks: {},
    }),
    "3.4.3.2": activity({
      title: "Calculate product revenue",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.3": activity({
      title: "Determine variable costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.4": activity({
      title: "Determine overhead and fixed costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.5": activity({
      title: "Calculate net profit",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.3.6": activity({
      title: "Create budget",
      entry: always,
      exit: nothingWrong("Finance is asked for the selling money of the next quarter, by the budget and the orders as they are, or a budget plans that quarter", [Budget, SalesOrder, Request], (f) => {
        const now = owed(f);
        return now === "raise" ? (quarterIsPlanned(f) ? [] : ["Finance was not asked for the selling money of the next quarter"]) : now === "redraw" ? [`${requestsSoFar(f).at(-1)?.id} does not say what the budget and the orders say now`] : [];
      }),
      tasks: {
        "3.4.3.6.N1": task.worker.generate({
          title: "Ask Finance for the sales budget line", act: create(Request, "id", { ids: [LINE] }), reads: [], mayRead: [Budget, SalesOrder, Request], fills: ["id", "about"], prompt: prompts.askForLine,
          each: (f) => { const now = owed(f), id = nextRequest(f); return id !== null && (now === "raise" || now === "raise-if-named") ? [{ about: id, inputs: { ...lineInputs(f), must_name_an_amount: now === "raise-if-named" }, fixed: { wants: Budget.id, from: "3.4.3.6", basis: basisOf(f), raised: f.today, status: "requested" } }] : []; },
          refuse: (r, f) => draftProblem(drafted(Request, r).about, f, owed(f) === "raise-if-named"),
        }),
        "3.4.3.6.N2": task.worker.generate({
          title: "Bring a request nobody has answered up to date", act: modify(Request, ["about", "basis"], { ids: [LINE] }), reads: [Request], mayRead: [Budget, SalesOrder], fills: ["id", "about"], prompt: prompts.askForLine,
          each: (f) => { const now = owed(f), last = requestsSoFar(f).at(-1); return last && (now === "redraw" || now === "read-again") ? [{ about: last.id, inputs: lineInputs(f), fixed: { basis: basisOf(f) } }] : []; },
          refuse: (r, f) => draftProblem(drafted(Request, r).about, f, false),
          // The budget was read again and still has no line for selling: the request stands word for word.
          finish: (r, f) => { const last = requestsSoFar(f).at(-1); return last && owed(f) === "read-again" && drafted(Request, r).about.includes(NO_AMOUNT) ? { ...r, value: last } : r; },
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});
