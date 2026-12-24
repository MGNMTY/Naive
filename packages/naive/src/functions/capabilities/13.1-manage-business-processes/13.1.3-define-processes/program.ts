// capabilities 13.1.3 "Define processes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_1_3 } from "../../pcf/p13-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_1_3, {
  title: "Define processes",
  activities: {
    "13.1.3.1": activity({
      title: "Scope processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.3.2": activity({
      title: "Analyze processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.1.3.2.1": task.hole("Identify published best practices", "not written yet"),
      },
    }),
    "13.1.3.3": activity({
      title: "Identify and denote process control points",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.3.4": activity({
      title: "Model and document processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.3.5": activity({
      title: "Publish processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
