// it 8.5.4 "Execute IT service/solution creation and testing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_4 } from "../../pcf/p8-5-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_4, {
  title: "Execute IT service/solution creation and testing",
  activities: {
    "8.5.4.1": activity({
      title: "Execute IT service/solution development lifecycle",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.5.4.1.1": task.hole("Assess and validate IT service/solution requirements", "not written yet"),
        "8.5.4.1.2": task.hole("Create service/solution design", "not written yet"),
        "8.5.4.1.3": task.hole("Build and test IT service/solution components", "not written yet"),
        "8.5.4.1.4": task.hole("Integrate IT components and services", "not written yet"),
        "8.5.4.1.5": task.hole("Execute IT service/solution validation", "not written yet"),
        "8.5.4.1.6": task.hole("Bundle service/solution deployment packaging", "not written yet"),
        "8.5.4.1.7": task.hole("Manage service/solution process exceptions", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
