// finance 9.1.2 "Perform planning/budgeting/forecasting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_2 } from "../../pcf/p9-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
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
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget, MoneySummary],
});
