// capabilities 13.4.4 "Sustain improvement". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_4_4 } from "../../pcf/p13-4-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_4_4, {
  title: "Sustain improvement",
  activities: {
    "13.4.4.1": activity({
      title: "Monitor improved process performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.4.2": activity({
      title: "Capture and reuse lessons learned from change process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.4.3": activity({
      title: "Take corrective action as necessary",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Postmortem, Process, DecisionRecord, Handoff],
});
