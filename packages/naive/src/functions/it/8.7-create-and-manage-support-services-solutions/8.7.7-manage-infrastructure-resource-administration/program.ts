// it 8.7.7 "Manage infrastructure resource administration". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_7 } from "../../pcf/p8-7-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_7_7, {
  title: "Manage infrastructure resource administration",
  activities: {
    "8.7.7.1": activity({
      title: "Manage infrastructure configuration",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.7.2": activity({
      title: "Perform infrastructure component maintenance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.7.3": activity({
      title: "Install/configure/upgrade infrastructure components",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.7.4": activity({
      title: "Maintain IT asset records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.7.5": activity({
      title: "Administer IT licenses/user agreements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.7.6": activity({
      title: "Provide IT infrastructure service and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
