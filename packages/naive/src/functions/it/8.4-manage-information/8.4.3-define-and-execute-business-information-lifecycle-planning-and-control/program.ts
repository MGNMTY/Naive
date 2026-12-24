// it 8.4.3 "Define and execute business information lifecycle planning and control". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_3 } from "../../pcf/p8-4-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_4_3, {
  title: "Define and execute business information lifecycle planning and control",
  activities: {
    "8.4.3.1": activity({
      title: "Define and maintain enterprise information policies, standards, and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.3.2": activity({
      title: "Implement and execute data administration responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
