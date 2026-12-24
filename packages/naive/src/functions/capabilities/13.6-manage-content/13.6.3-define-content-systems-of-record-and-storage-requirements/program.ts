// capabilities 13.6.3 "Define content systems of record and storage requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_3 } from "../../pcf/p13-6-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_6_3, {
  title: "Define content systems of record and storage requirements",
  activities: {
    "13.6.3.1": activity({
      title: "Define content access controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.3.2": activity({
      title: "Develop content audit and retention requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord],
});
