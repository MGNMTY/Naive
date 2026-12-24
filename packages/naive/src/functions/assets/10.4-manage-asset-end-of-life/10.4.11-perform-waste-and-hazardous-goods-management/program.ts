// assets 10.4.11 "Perform waste and hazardous goods management". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_11 } from "../../pcf/p10-4-11.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e10_4_11, {
  title: "Perform waste and hazardous goods management",
  activities: {
    "10.4.11.1": activity({
      title: "Maintain material safety data sheets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.2": activity({
      title: "Maintain awareness of and communicate regulatory requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.3": activity({
      title: "Maintain hazardous material handling and disposal",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.4": activity({
      title: "Manage compliance audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.5": activity({
      title: "Recognize need to disposition hazardous materials/waste",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.6": activity({
      title: "Determine disposition and associated processing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.7": activity({
      title: "Manage disposition, disposal, reprocessing activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.8": activity({
      title: "Manage documentation and reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [DecisionRecord],
});
