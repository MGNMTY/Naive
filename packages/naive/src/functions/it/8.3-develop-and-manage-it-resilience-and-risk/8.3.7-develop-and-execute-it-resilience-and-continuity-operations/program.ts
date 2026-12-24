// it 8.3.7 "Develop and execute IT resilience and continuity operations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_7 } from "../../pcf/p8-3-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_7, {
  title: "Develop and execute IT resilience and continuity operations",
  activities: {
    "8.3.7.1": activity({
      title: "Conduct IT resilience improvement projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.2": activity({
      title: "Develop, document, and maintain IT business continuity planning",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.3": activity({
      title: "Implement and enforce change control procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.4": activity({
      title: "Execute recurring IT service provider business continuity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.5": activity({
      title: "Provide IT resilience training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.7.6": activity({
      title: "Execute recurring IT business operations continuity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
