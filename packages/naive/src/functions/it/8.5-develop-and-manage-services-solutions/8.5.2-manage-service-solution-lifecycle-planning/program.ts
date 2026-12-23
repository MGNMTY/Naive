// it 8.5.2 "Manage service/solution lifecycle planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_2 } from "../../pcf/p8-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_2, {
  title: "Manage service/solution lifecycle planning",
  activities: {
    "8.5.2.1": activity({
      title: "Monitor and track emerging technology capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.2.2": activity({
      title: "Identify IT services/solutions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.2.3": activity({
      title: "Determine IT service/solution approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.2.4": activity({
      title: "Define IT solution lifecycle",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.2.5": activity({
      title: "Develop IT service/solution \"sunset\" plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
