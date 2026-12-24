// finance 9.9.1 "Develop tax strategy and plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_9_1 } from "../../pcf/p9-9-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_9_1, {
  title: "Develop tax strategy and plan",
  activities: {
    "9.9.1.1": activity({
      title: "Develop foreign, national, state, and local tax strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.1.2": activity({
      title: "Consolidate and optimize total tax plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.1.3": activity({
      title: "Maintain tax master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});
