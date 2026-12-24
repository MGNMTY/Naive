// it 8.3.4 "Plan and manage IT continuity". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_4 } from "../../pcf/p8-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_4, {
  title: "Plan and manage IT continuity",
  activities: {
    "8.3.4.1": activity({
      title: "Evaluate IT continuity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.4.2": activity({
      title: "Identify IT continuity gaps",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.4.3": activity({
      title: "Manage IT business continuity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
