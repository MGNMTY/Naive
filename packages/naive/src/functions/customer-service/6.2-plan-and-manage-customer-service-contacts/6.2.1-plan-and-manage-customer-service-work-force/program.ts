// customer-service 6.2.1 "Plan and manage customer service work force". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_1 } from "../../pcf/p6-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e6_2_1, {
  title: "Plan and manage customer service work force",
  activities: {
    "6.2.1.1": activity({
      title: "Forecast volume of customer service contacts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.1.2": activity({
      title: "Schedule customer service workforce",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.1.3": activity({
      title: "Track work force utilization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.1.4": activity({
      title: "Monitor and evaluate quality of customer interactions with customer service representatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord],
});
