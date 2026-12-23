// capabilities 13.9.2 "Develop EHS program". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_9_2 } from "../../pcf/p13-9-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_9_2, {
  title: "Develop EHS program",
  activities: {
    "13.9.2.1": activity({
      title: "Identify regulatory and stakeholder requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.2.2": activity({
      title: "Assess future risks and opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.2.3": activity({
      title: "Create EHS policy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.2.4": activity({
      title: "Record and manage EHS events",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Postmortem, Process, DecisionRecord, Handoff],
});
