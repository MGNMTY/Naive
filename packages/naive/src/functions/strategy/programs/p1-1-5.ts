// strategy 1.1.5 "Conduct organization restructuring opportunities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_1_5 } from "../pcf/p1-1-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E1_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";

export const program = process(e1_1_5, {
  title: "Conduct organization restructuring opportunities",
  activities: {
    "1.1.5.1": activity({
      title: "Identify restructuring opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.5.2": activity({
      title: "Perform due-diligence",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.5.3": activity({
      title: "Analyze deal options",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.1.5.3.1": task.hole("Evaluate acquisition options", "not written yet"),
        "1.1.5.3.2": task.hole("Evaluate merger options", "not written yet"),
        "1.1.5.3.3": task.hole("Evaluate de-merger options", "not written yet"),
        "1.1.5.3.4": task.hole("Evaluate divesture options", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1] },
  writes: [DecisionRecord, Handoff],
});
