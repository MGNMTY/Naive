// finance 9.2.5 "Manage and process adjustments/deductions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_2_5 } from "../../pcf/p9-2-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_2_5, {
  title: "Manage and process adjustments/deductions",
  activities: {
    "9.2.5.1": activity({
      title: "Establish policies/procedures for adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.2": activity({
      title: "Analyze adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.3": activity({
      title: "Correspond/Negotiate with customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.4": activity({
      title: "Discuss resolution with internal parties",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.5": activity({
      title: "Prepare chargeback invoices",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.6": activity({
      title: "Process related entries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});
