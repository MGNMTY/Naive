// finance 9.5.3 "Manage and process payroll taxes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_5_3 } from "../../pcf/p9-5-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_5_3, {
  title: "Manage and process payroll taxes",
  activities: {
    "9.5.3.1": activity({
      title: "Develop tax plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.3.2": activity({
      title: "Manage tax plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.3.3": activity({
      title: "Calculate and pay applicable payroll taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.3.4": activity({
      title: "Produce and distribute employee annual tax statements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.3.5": activity({
      title: "File regulatory payroll tax forms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});
