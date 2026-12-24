// finance 9.1.5 "Evaluate and manage financial performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_5 } from "../../pcf/p9-1-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_1_5, {
  title: "Evaluate and manage financial performance",
  activities: {
    "9.1.5.1": activity({
      title: "Assess customer and product profitability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.2": activity({
      title: "Evaluate new products",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.3": activity({
      title: "Perform life cycle costing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.4": activity({
      title: "Optimize customer and product mix",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.5": activity({
      title: "Track performance of new-customer and product strategies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.6": activity({
      title: "Prepare activity-based performance measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.5.7": activity({
      title: "Manage continuous cost improvement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
