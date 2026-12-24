// it 8.1.3 "Plan and communicate IT services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_3 } from "../../pcf/p8-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_3, {
  title: "Plan and communicate IT services",
  activities: {
    "8.1.3.1": activity({
      title: "Manage IT customer expectations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.2": activity({
      title: "Define future IT services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.3": activity({
      title: "Determine IT performance indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.4": activity({
      title: "Create IT marketing messages",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.3.5": activity({
      title: "Create IT service marketing plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
