// capabilities 13.1.1 "Establish and maintain process management governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_1_1 } from "../../pcf/p13-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_1_1, {
  title: "Establish and maintain process management governance",
  activities: {
    "13.1.1.1": activity({
      title: "Define and manage governance approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.1.1.1.N1": task.hole("Learn how the venture works", "intake carried from capabilities/intake; tasks not written yet"),
      },
    }),
    "13.1.1.2": activity({
      title: "Establish and maintain process tools and templates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.1.3": activity({
      title: "Assign and support process ownership",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.1.4": activity({
      title: "Perform process governance activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [Postmortem, Process, DecisionRecord, Handoff],
});
