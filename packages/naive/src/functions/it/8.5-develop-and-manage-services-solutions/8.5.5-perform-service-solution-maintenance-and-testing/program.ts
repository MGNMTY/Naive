// it 8.5.5 "Perform service/solution maintenance and testing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_5 } from "../../pcf/p8-5-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_5, {
  title: "Perform service/solution maintenance and testing",
  activities: {
    "8.5.5.1": activity({
      title: "Execute IT service/solution maintenance lifecycle",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.5.5.1.1": task.hole("Assess IT remediation", "not written yet"),
        "8.5.5.1.2": task.hole("Modify service/solution design", "not written yet"),
        "8.5.5.1.3": task.hole("Perform IT service/solution remediation", "not written yet"),
        "8.5.5.1.4": task.hole("Manage service/solution operations", "not written yet"),
        "8.5.5.1.5": task.hole("Prepare fixed/enhanced service/solution packaging", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
