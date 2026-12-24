// it 8.1.7 "Analyze service performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_7 } from "../../pcf/p8-1-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_7, {
  title: "Analyze service performance",
  activities: {
    "8.1.7.1": activity({
      title: "Assess SLA compliance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.7.2": activity({
      title: "Triage SLA compliance issues",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.7.3": activity({
      title: "Collect feedback about IT products and services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.7.4": activity({
      title: "Synthesize and distribute IT performance information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
