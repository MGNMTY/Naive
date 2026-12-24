// capabilities 13.7.1 "Define and manage organizational performance strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_7_1 } from "../../pcf/p13-7-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_7_1, {
  title: "Define and manage organizational performance strategy",
  activities: {
    "13.7.1.1": activity({
      title: "Define enterprise measurement models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.1.2": activity({
      title: "Maintain enterprise measurement models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord],
});
