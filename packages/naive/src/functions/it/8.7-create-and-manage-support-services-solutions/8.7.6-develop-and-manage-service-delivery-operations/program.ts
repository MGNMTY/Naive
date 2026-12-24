// it 8.7.6 "Develop and manage service delivery operations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_6 } from "../../pcf/p8-7-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_7_6, {
  title: "Develop and manage service delivery operations",
  activities: {
    "8.7.6.1": activity({
      title: "Operate and monitor online systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.2": activity({
      title: "Run and monitor batch job schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.3": activity({
      title: "Manage service delivery workloads",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.4": activity({
      title: "Manage infrastructure performance and capacity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.5": activity({
      title: "Respond to unplanned operational issues",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.6": activity({
      title: "Produce and distribute output media",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.7": activity({
      title: "Monitor IT infrastructure security",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.6.8": activity({
      title: "Manage IT infrastructure/data recovery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
