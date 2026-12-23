// capabilities 13.1.4 "Manage process performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_1_4 } from "../../pcf/p13-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_1_4, {
  title: "Manage process performance",
  activities: {
    "13.1.4.1": activity({
      title: "Provide process training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.4.2": activity({
      title: "Support process execution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.4.3": activity({
      title: "Measure and report process performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.1.4.3.1": task.hole("Identify additional metrics as required", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
