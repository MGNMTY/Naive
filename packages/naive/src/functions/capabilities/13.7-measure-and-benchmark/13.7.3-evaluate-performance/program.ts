// capabilities 13.7.3 "Evaluate performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_7_3 } from "../../pcf/p13-7-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_7_3, {
  title: "Evaluate performance",
  activities: {
    "13.7.3.1": activity({
      title: "Establish performance indicators (measures)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.2": activity({
      title: "Establish monitoring frequency",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.3": activity({
      title: "Collect performance data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.4": activity({
      title: "Calculate performance measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.5": activity({
      title: "Identify performance trends",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.6": activity({
      title: "Analyze performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.7": activity({
      title: "Prepare performance reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.3.8": activity({
      title: "Develop performance improvement plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
