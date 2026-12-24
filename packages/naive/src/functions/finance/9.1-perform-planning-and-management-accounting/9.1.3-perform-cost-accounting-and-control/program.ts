// finance 9.1.3 "Perform cost accounting and control". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_3 } from "../../pcf/p9-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

export const program = process(e9_1_3, {
  title: "Perform cost accounting and control",
  activities: {
    "9.1.3.1": activity({
      title: "Perform inventory accounting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.2": activity({
      title: "Perform profit center accounting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.3": activity({
      title: "Perform cost of sales analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.4": activity({
      title: "Perform product costing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.5": activity({
      title: "Perform variance analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.6": activity({
      title: "Report on profitability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, MoneySummary],
});
