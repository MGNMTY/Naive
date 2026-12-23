// customer-service 6.5.4 "Evaluate and manage warranty performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_4 } from "../../pcf/p6-5-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

export const program = process(e6_5_4, {
  title: "Evaluate and manage warranty performance",
  activities: {
    "6.5.4.1": activity({
      title: "Measure customer satisfaction with warranty handling and resolution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.4.2": activity({
      title: "Monitor and report on warranty management metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.4.3": activity({
      title: "Identify improvement opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.4.4": activity({
      title: "Identify opportunities to eliminate warranty waste",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.4.5": activity({
      title: "Investigate fraudulent claims",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportCase],
});
