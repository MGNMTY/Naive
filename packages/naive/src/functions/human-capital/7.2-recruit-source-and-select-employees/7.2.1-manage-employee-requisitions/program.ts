// human-capital 7.2.1 "Manage employee requisitions". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_1 } from "../../pcf/p7-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

export const program = process(e7_2_1, {
  title: "Manage employee requisitions",
  activities: {
    "7.2.1.1": activity({
      title: "Align staffing plan to work force plan and business unit strategies/resource needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.2": activity({
      title: "Open job requisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.3": activity({
      title: "Approve job requisition",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.4": activity({
      title: "Post job requisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.5": activity({
      title: "Modify job requisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.6": activity({
      title: "Notify hiring manager",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.1.7": activity({
      title: "Manage requisition dates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1], records: [TeamPlan] },
  writes: [DecisionRecord],
});
