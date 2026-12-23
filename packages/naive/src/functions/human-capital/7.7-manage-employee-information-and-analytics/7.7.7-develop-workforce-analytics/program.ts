// human-capital 7.7.7 "Develop workforce analytics". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_7 } from "../../pcf/p7-7-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_7_7, {
  title: "Develop workforce analytics",
  activities: {
    "7.7.7.1": activity({
      title: "Determine stakeholder requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.2": activity({
      title: "Identify research questions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.3": activity({
      title: "Select workforce analysis methodology",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.4": activity({
      title: "Identify workforce data sources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.7.5": activity({
      title: "Gather workforce data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
