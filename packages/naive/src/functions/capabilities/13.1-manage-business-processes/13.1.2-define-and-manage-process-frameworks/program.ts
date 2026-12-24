// capabilities 13.1.2 "Define and manage process frameworks". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_1_2 } from "../../pcf/p13-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_1_2, {
  title: "Define and manage process frameworks",
  activities: {
    "13.1.2.1": activity({
      title: "Establish and maintain process framework",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.2.2": activity({
      title: "Identify cross-functional processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord],
});
