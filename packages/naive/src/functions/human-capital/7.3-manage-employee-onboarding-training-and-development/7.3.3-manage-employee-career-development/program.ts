// human-capital 7.3.3 "Manage employee career development". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_3 } from "../../pcf/p7-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_3_3, {
  title: "Manage employee career development",
  activities: {
    "7.3.3.1": activity({
      title: "Define employee development guidelines",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.3.2": activity({
      title: "Develop employee career plans and career paths",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.3.3": activity({
      title: "Manage employee skill and competency development",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.3.4": activity({
      title: "Establish succession plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.3.3.4.1": task.hole("Identify critical roles", "not written yet"),
        "7.3.3.4.2": task.hole("Select potential successors", "not written yet"),
        "7.3.3.4.3": task.hole("Develop and implement individual succession plans", "not written yet"),
        "7.3.3.4.4": task.hole("Review and update succession plans", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
