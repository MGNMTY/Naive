// it 8.4.4 "Manage business information". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_4 } from "../../pcf/p8-4-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_4_4, {
  title: "Manage business information",
  activities: {
    "8.4.4.1": activity({
      title: "Monitor and control business information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.4.2": activity({
      title: "Maintain business information feeds and repositories",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.4.3": activity({
      title: "Perform internal usage audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.4.4": activity({
      title: "Implement and administer business information access",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
