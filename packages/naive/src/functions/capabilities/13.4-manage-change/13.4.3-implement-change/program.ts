// capabilities 13.4.3 "Implement change". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_4_3 } from "../../pcf/p13-4-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_4_3, {
  title: "Implement change",
  activities: {
    "13.4.3.1": activity({
      title: "Create commitment for improvement/change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.3.2": activity({
      title: "Reengineer business processes and systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.3.3": activity({
      title: "Support transition to new roles or exit strategies for incumbents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.3.4": activity({
      title: "Monitor change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.3.5": activity({
      title: "Report on change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
