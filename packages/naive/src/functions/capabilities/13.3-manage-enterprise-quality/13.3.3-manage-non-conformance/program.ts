// capabilities 13.3.3 "Manage non-conformance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_3_3 } from "../../pcf/p13-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_3_3, {
  title: "Manage non-conformance",
  activities: {
    "13.3.3.1": activity({
      title: "Assess potential impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.2": activity({
      title: "Determine immediate action(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.3": activity({
      title: "Identify root cause(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.4": activity({
      title: "Take corrective or preventative action",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.3.5": activity({
      title: "Close non-conformance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "record-state", type: Handoff, state: "failed" }, { kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Postmortem, Process, DecisionRecord, Handoff],
});
