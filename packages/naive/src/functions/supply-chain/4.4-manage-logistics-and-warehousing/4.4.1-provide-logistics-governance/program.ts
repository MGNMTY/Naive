// supply-chain 4.4.1 "Provide logistics governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_1 } from "../../pcf/p4-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_4_1, {
  title: "Provide logistics governance",
  activities: {
    "4.4.1.1": activity({
      title: "Translate customer service requirements into logistics requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.2": activity({
      title: "Design logistics network",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.3": activity({
      title: "Communicate outsourcing needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.4": activity({
      title: "Develop and maintain delivery service policy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.5": activity({
      title: "Optimize transportation schedules and costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.6": activity({
      title: "Define key performance measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.7": activity({
      title: "Define reverse logistics strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
