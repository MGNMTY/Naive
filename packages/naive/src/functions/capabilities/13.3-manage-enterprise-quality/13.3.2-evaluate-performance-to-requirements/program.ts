// capabilities 13.3.2 "Evaluate performance to requirements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_3_2 } from "../../pcf/p13-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_3_2, {
  title: "Evaluate performance to requirements",
  activities: {
    "13.3.2.1": activity({
      title: "Test against quality plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.3.2.1.1": task.hole("Conduct test and collect data", "not written yet"),
        "13.3.2.1.2": task.hole("Record result(s)", "not written yet"),
        "13.3.2.1.3": task.hole("Determine disposition of result(s)", "not written yet"),
      },
    }),
    "13.3.2.2": activity({
      title: "Assess results of tests",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.3.2.2.1": task.hole("Assess sample significance", "not written yet"),
        "13.3.2.2.2": task.hole("Summarize result(s)", "not written yet"),
        "13.3.2.2.3": task.hole("Recommend actions", "not written yet"),
        "13.3.2.2.4": task.hole("Decide next steps", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
