// capabilities 13.2.2 "Manage programs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_2_2 } from "../../pcf/p13-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_2_2, {
  title: "Manage programs",
  activities: {
    "13.2.2.1": activity({
      title: "Establish program structure and approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.2": activity({
      title: "Manage program stakeholders and partners",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.3": activity({
      title: "Manage program execution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.4": activity({
      title: "Review and report program performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
