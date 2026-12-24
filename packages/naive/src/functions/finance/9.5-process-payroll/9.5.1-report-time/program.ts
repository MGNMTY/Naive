// finance 9.5.1 "Report time". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_5_1 } from "../../pcf/p9-5-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_5_1, {
  title: "Report time",
  activities: {
    "9.5.1.1": activity({
      title: "Establish policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.1.2": activity({
      title: "Collect and record employee time worked",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.1.3": activity({
      title: "Analyze and report paid and unpaid leave",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.1.4": activity({
      title: "Monitor regular, overtime, and other hours",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.1.5": activity({
      title: "Analyze and report employee utilization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
