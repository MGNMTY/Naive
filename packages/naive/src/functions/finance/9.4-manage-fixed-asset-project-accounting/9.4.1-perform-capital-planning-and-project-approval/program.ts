// finance 9.4.1 "Perform capital planning and project approval". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_4_1 } from "../../pcf/p9-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_4_1, {
  title: "Perform capital planning and project approval",
  activities: {
    "9.4.1.1": activity({
      title: "Develop capital investment policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.1.2": activity({
      title: "Develop and approve capital expenditure plans and budgets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.1.3": activity({
      title: "Review and approve capital projects and fixed-asset acquisitions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.1.4": activity({
      title: "Conduct financial justification for project approval",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});
