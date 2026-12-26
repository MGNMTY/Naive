// finance 9.1.2 "Perform planning/budgeting/forecasting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_2 } from "./element.ts";
import { budgetVariance } from "./9.1.2.5-perform-variance-analysis-against-forecasts-and-budgets/budget-variance.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

export const program = process(e9_1_2, {
  title: "Perform planning/budgeting/forecasting",
  activities: {
    "9.1.2.1": activity({
      title: "Develop and maintain budget policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.2.2": activity({
      title: "Prepare periodic budgets and plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.2.3": activity({
      title: "Operationalize and implement plans to achieve budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.2.4": activity({
      title: "Prepare periodic financial forecasts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.2.5": activity({
      title: "Perform variance analysis against forecasts and budgets",
      ...budgetVariance,
      tasks: {},
    }),
  },
  // A schedule and no record trigger: this process and Treasury's 9.7.2 both write the budget, and one posted entry would
  // start both with nothing to say which comes first. Within a week a correction is in the figures.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [Budget, MoneySummary],
});
