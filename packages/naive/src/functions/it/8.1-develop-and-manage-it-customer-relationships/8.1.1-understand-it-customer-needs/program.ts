// it 8.1.1 "Understand IT customer needs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_1 } from "../../pcf/p8-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_1, {
  title: "Understand IT customer needs",
  activities: {
    "8.1.1.1": activity({
      title: "Understand IT customer communities",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.1.1.1.N1": task.hole("Learn the venture's systems and access", "intake carried from it/intake; tasks not written yet"),
      },
    }),
    "8.1.1.2": activity({
      title: "Assess IT customer operational capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, Connection],
});
