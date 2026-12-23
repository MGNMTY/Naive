// it 8.1.6 "Manage IT customer relationships". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_6 } from "../../pcf/p8-1-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_6, {
  title: "Manage IT customer relationships",
  activities: {
    "8.1.6.1": activity({
      title: "Establish relationship management mechanisms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.6.2": activity({
      title: "Understand IT customer strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.6.3": activity({
      title: "Understand IT customer environment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.6.4": activity({
      title: "Communicate IT capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.6.5": activity({
      title: "Manage IT requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
