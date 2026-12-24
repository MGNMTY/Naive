// capabilities 13.7.2 "Benchmark performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_7_2 } from "../../pcf/p13-7-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_7_2, {
  title: "Benchmark performance",
  activities: {
    "13.7.2.1": activity({
      title: "Conduct performance assessments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.2": activity({
      title: "Develop benchmarking capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.3": activity({
      title: "Conduct internal and external benchmarking",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.4": activity({
      title: "Conduct gap analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.5": activity({
      title: "Establish need for change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
