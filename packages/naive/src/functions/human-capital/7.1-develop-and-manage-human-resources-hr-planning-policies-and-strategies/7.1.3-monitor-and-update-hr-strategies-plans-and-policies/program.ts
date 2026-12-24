// human-capital 7.1.3 "Monitor and update HR strategies, plans, and policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_3 } from "../../pcf/p7-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_1_3, {
  title: "Monitor and update HR strategies, plans, and policies",
  activities: {
    "7.1.3.1": activity({
      title: "Measure realization of HR objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.3.2": activity({
      title: "Measure contribution of HR to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.3.3": activity({
      title: "Communicate HR plans and provide updates to stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.3.4": activity({
      title: "Review and revise HR plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "quarterly" }, { kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});
