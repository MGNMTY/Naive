// capabilities 13.10.2 "Manage sustainability capability". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_10_2 } from "../../pcf/p13-10-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_10_2, {
  title: "Manage sustainability capability",
  activities: {
    "13.10.2.1": activity({
      title: "Provide sustainability training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.2.2": activity({
      title: "Provide sustainability support",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.2.3": activity({
      title: "Perform sustainability reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.10.2.3.1": task.hole("Measure sustainability performance", "not written yet"),
        "13.10.2.3.2": task.hole("Prepare sustainability statements", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
