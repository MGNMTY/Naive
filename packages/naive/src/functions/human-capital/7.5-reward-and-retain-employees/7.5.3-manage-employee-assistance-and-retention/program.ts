// human-capital 7.5.3 "Manage employee assistance and retention". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_3 } from "../../pcf/p7-5-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_5_3, {
  title: "Manage employee assistance and retention",
  activities: {
    "7.5.3.1": activity({
      title: "Deliver programs to support work/life balance for employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.5.3.1.1": task.hole("Manage flexible working", "not written yet"),
        "7.5.3.1.2": task.hole("Manage transportation programs and services", "not written yet"),
      },
    }),
    "7.5.3.2": activity({
      title: "Develop employee and family support systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
