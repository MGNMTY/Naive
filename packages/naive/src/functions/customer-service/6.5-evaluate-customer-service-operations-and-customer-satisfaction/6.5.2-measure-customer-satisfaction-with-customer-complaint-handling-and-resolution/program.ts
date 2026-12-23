// customer-service 6.5.2 "Measure customer satisfaction with customer- complaint handling and resolution". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_2 } from "../../pcf/p6-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

export const program = process(e6_5_2, {
  title: "Measure customer satisfaction with customer- complaint handling and resolution",
  activities: {
    "6.5.2.1": activity({
      title: "Solicit customer feedback on complaint handling and resolution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.2.2": activity({
      title: "Analyze customer complaint data and identify improvement opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.2.3": activity({
      title: "Identify common customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportCase],
});
