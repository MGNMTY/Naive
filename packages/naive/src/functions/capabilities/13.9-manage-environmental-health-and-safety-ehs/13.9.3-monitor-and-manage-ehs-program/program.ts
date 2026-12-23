// capabilities 13.9.3 "Monitor and manage EHS program". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_9_3 } from "../../pcf/p13-9-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_9_3, {
  title: "Monitor and manage EHS program",
  activities: {
    "13.9.3.1": activity({
      title: "Manage EHS costs and benefits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.2": activity({
      title: "Measure and report EHS performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.3": activity({
      title: "Implement emergency response program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.4": activity({
      title: "Implement pollution prevention program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.5": activity({
      title: "Train and educate functional employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.6": activity({
      title: "Provide EHS support",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
