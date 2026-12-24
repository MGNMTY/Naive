// capabilities 13.6.4 "Manage content infrastructure". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_6_4 } from "../../pcf/p13-6-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_6_4, {
  title: "Manage content infrastructure",
  activities: {
    "13.6.4.1": activity({
      title: "Set up and maintain systems of record and storage locations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.4.2": activity({
      title: "Implement and execute content administration responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.4.3": activity({
      title: "Audit content compliance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.4.4": activity({
      title: "Plan content audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.4.5": activity({
      title: "Perform content audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.4.6": activity({
      title: "Track content non-compliance resolution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
