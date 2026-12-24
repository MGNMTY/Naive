// it 8.7.3 "Plan and manage service delivery control". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_3 } from "../../pcf/p8-7-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_7_3, {
  title: "Plan and manage service delivery control",
  activities: {
    "8.7.3.1": activity({
      title: "Plan operational activities for IT service delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.7.3.1.1": task.hole("Schedule service delivery resources", "not written yet"),
        "8.7.3.1.2": task.hole("Maintain/optimize batch job schedule", "not written yet"),
        "8.7.3.1.3": task.hole("Schedule change/release windows", "not written yet"),
        "8.7.3.1.4": task.hole("Schedule/optimize backup and archive activities", "not written yet"),
        "8.7.3.1.5": task.hole("Balance operational workloads across available infrastructure components", "not written yet"),
        "8.7.3.1.6": task.hole("Determine specific problem support procedures", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
