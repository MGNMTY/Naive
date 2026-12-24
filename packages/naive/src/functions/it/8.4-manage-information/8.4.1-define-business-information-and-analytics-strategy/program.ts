// it 8.4.1 "Define business information and analytics strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_1 } from "../../pcf/p8-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_4_1, {
  title: "Define business information and analytics strategy",
  activities: {
    "8.4.1.1": activity({
      title: "Establish data, information, and analytic objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.1.2": activity({
      title: "Establish data, information, and analytic governance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.1.3": activity({
      title: "Access IT data/analytic capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
