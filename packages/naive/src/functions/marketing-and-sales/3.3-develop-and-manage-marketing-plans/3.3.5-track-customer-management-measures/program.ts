// marketing-and-sales 3.3.5 "Track customer management measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_5 } from "../../pcf/p3-3-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_3_5, {
  title: "Track customer management measures",
  activities: {
    "3.3.5.1": activity({
      title: "Determine customer lifetime value",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.5.2": activity({
      title: "Analyze customer revenue trend",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.5.3": activity({
      title: "Analyze customer attrition and retention rates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.5.4": activity({
      title: "Analyze customer metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.5.5": activity({
      title: "Revise customer strategies, objectives, and plans based on metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord],
});
